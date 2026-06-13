const initFirebase = require("../config/firebase");

const admin = initFirebase();

/**
 * Verifies the Firebase ID token sent in the Authorization header
 * as "Bearer <token>". On success, attaches the decoded token
 * (uid, email, etc.) to req.user.
 */
const verifyFirebaseToken = async (req, res, next) => {
  const authHeader = req.headers.authorization || "";

  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const idToken = authHeader.split(" ")[1];

  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    req.user = decodedToken; // contains uid, email, etc.
    next();
  } catch (error) {
    console.error("Token verification failed:", error.message);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = verifyFirebaseToken;
