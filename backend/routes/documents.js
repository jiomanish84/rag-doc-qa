const express = require("express");
const router = express.Router();
const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");
const verifyFirebaseToken = require("../middleware/auth");
const Document = require("../models/Document");

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || "http://localhost:8000";

// Store file in memory (buffer) — no disk, no S3
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => {
    const allowed = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Only PDF, DOCX and TXT files are allowed"));
  },
});

const MIME_TO_EXT = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "text/plain": "txt",
};

/**
 * GET /api/documents
 * Get all documents for logged-in user
 */
router.get("/", verifyFirebaseToken, async (req, res) => {
  try {
    const documents = await Document.find({ userId: req.user.uid }).sort({ createdAt: -1 });
    res.status(200).json({ documents });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /api/documents/:id
 * Get single document
 */
router.get("/:id", verifyFirebaseToken, async (req, res) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, userId: req.user.uid });
    if (!doc) return res.status(404).json({ message: "Document not found" });
    res.status(200).json({ document: doc });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * POST /api/documents/upload
 * Receive file → save metadata to MongoDB → forward to Python AI service → file deleted from memory
 */
router.post("/upload", verifyFirebaseToken, upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file provided" });

  const fileType = MIME_TO_EXT[req.file.mimetype];

  try {
    // Save document metadata immediately so user sees it in the list
    const document = await Document.create({
      userId: req.user.uid,
      name: req.file.originalname.replace(/\.[^.]+$/, ""),
      originalName: req.file.originalname,
      fileType,
      fileSize: req.file.size,
      status: "processing",
    });

    // Forward file buffer to Python AI service asynchronously
    // Don't await — respond to user immediately, processing happens in background
    const form = new FormData();
    form.append("file", req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });
    form.append("documentId", document._id.toString());
    form.append("fileType", fileType);

    axios.post(`${AI_SERVICE_URL}/process-document`, form, {
      headers: form.getHeaders(),
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
    }).catch((err) => {
      console.error("AI service error:", err.message);
      Document.findByIdAndUpdate(document._id, {
        status: "failed",
        errorMessage: "AI service unreachable",
      }).exec();
    });

    // File buffer is now garbage-collected — never touched disk or S3
    res.status(201).json({ document });

  } catch (error) {
    console.error("Upload error:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * DELETE /api/documents/:id
 * Delete document metadata from MongoDB + clean up ChromaDB via AI service
 */
router.delete("/:id", verifyFirebaseToken, async (req, res) => {
  try {
    const doc = await Document.findOne({ _id: req.params.id, userId: req.user.uid });
    if (!doc) return res.status(404).json({ message: "Document not found" });

    await Document.findByIdAndDelete(req.params.id);

    // Tell AI service to clean up ChromaDB vectors for this doc
    axios.delete(`${AI_SERVICE_URL}/document/${req.params.id}`).catch(() => { });

    res.status(200).json({ message: "Document deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * PATCH /api/documents/:id/status
 * Called by Python AI service to update processing status
 */
router.patch("/:id/status", async (req, res) => {
  try {
    const { status, chunkCount, errorMessage } = req.body;
    const doc = await Document.findByIdAndUpdate(
      req.params.id,
      { status, chunkCount: chunkCount || 0, errorMessage: errorMessage || null },
      { new: true }
    );
    if (!doc) return res.status(404).json({ message: "Document not found" });
    res.status(200).json({ document: doc });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
