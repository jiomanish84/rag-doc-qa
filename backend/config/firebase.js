const admin = require("firebase-admin");
const path = require("path");

const initFirebase = () => {
  if (admin.apps.length === 0) {
    const serviceAccountPath = path.resolve(
      process.env.FIREBASE_SERVICE_ACCOUNT_PATH ||
        "./config/firebase-service-account.json"
    );

    const serviceAccount = require(serviceAccountPath);

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });

    console.log("Firebase Admin initialized");
  }
  return admin;
};

module.exports = initFirebase;
