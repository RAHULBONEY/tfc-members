const { db } = require("../config/firebase");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "super_secret_tungsten_key";

// helper
const findMemberByPhone = async (phone) => {
  const searchFormats = [
    phone,
    phone.replace(/^\+91/, ""),
    phone.replace(/^\+/, ""),
  ];

  return db.collection("members").where("phone", "in", searchFormats).get();
};

// 🔐 GET ME (Authorization Header)
exports.getMe = async (req, res) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ success: false, message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const userDoc = await db.collection("members").doc(decoded.uid).get();
    if (!userDoc.exists) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const userData = userDoc.data();

    return res.status(200).json({
      success: true,
      user: {
        id: userDoc.id,
        role: decoded.role,
        branch: userData.branch || decoded.branch,
        name: userData.name || "Member",
        phone: userData.phone || "",
        email: userData.email || "",
      },
    });
  } catch (err) {
    return res.status(401).json({ success: false, message: "Invalid token" });
  }
};

// 📲 SEND OTP
exports.sendOtp = async (req, res) => {
  try {
    const { phone } = req.body;

    const snapshot = await findMemberByPhone(String(phone));
    if (snapshot.empty) {
      return res.status(404).json({
        success: false,
        message: "Mobile number not registered",
      });
    }

    return res.json({
      success: true,
      message: "OTP sent successfully",
      otp: 123456, // dev only
    });
  } catch {
    return res.status(500).json({ message: "Internal Server Error" });
  }
};

// ✅ VERIFY OTP & LOGIN (RETURN TOKEN)
exports.verifyOtp = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (Number(otp) !== 123456) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

    const snapshot = await findMemberByPhone(String(phone));
    if (snapshot.empty) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    const userDoc = snapshot.docs[0];
    const userData = userDoc.data();

    const token = jwt.sign(
      {
        uid: userDoc.id,
        role: userData.role || "member",
        branch: userData.branch,
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: userDoc.id,
        name: userData.name || "",
        phone: userData.phone || "",
        branch: userData.branch || "",
      },
    });
  } catch {
    return res.status(500).json({ message: "Verification failed" });
  }
};

// 🚪 LOGOUT (FRONTEND ONLY)
exports.logout = (_, res) => {
  res.json({ success: true });
};
