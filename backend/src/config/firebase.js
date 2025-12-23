const admin = require("firebase-admin");
// const serviceAccount = require("./serviceAccountKey.json");

const path = require("path");
const fs = require("fs");
let serviceAccountPath = "/etc/secrets/serviceAccountKey.json";

// const serviceAccount = require("./etc/secrets/serviceAccountKey.json");

// Fallback for local dev
if (!fs.existsSync(serviceAccountPath)) {
  serviceAccountPath = path.join(__dirname, "../serviceAccountKey.json");
}

const serviceAccount = require(serviceAccountPath);

if (serviceAccount.private_key) {
  serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");
}

try {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: serviceAccount.project_id,
  });
  console.log(" Firebase Admin Initialized");
} catch (error) {
  //   console.error(" Firebase Admin Initialization Error:", error.message);

  process.exit(1);
}

const db = admin.firestore();
const auth = admin.auth();

module.exports = { db, auth, admin };
