const express = require("express");
const router = express.Router();
const verifyFirebaseToken = require("../middleware/auth");

/**
 * GET /api/documents
 * Placeholder - will return the logged-in user's uploaded documents.
 * Implemented in Phase 2 (Document Pipeline).
 */
router.get("/", verifyFirebaseToken, async (req, res) => {
  res.status(200).json({
    message: "Documents endpoint working. Upload logic coming in Phase 2.",
    documents: [],
  });
});

module.exports = router;
