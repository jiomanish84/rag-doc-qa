const express = require("express");
const router = express.Router();
const verifyFirebaseToken = require("../middleware/auth");
const User = require("../models/User");

/**
 * POST /api/users/sync
 * Called by frontend after login/signup.
 * Creates the user in MongoDB if they don't exist yet.
 */
router.post("/sync", verifyFirebaseToken, async (req, res) => {
  try {
    const { uid, email, name } = req.user;

    let user = await User.findOne({ firebaseUid: uid });

    if (!user) {
      user = await User.create({
        firebaseUid: uid,
        email,
        name: name || "",
      });
    }

    res.status(200).json({ user });
  } catch (error) {
    console.error("Error syncing user:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /api/users/me
 * Returns the logged-in user's profile.
 */
router.get("/me", verifyFirebaseToken, async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ user });
  } catch (error) {
    console.error("Error fetching user:", error.message);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
