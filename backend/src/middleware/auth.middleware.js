const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "super_secret_tungsten_key";

exports.protect = async (req, res, next) => {
  try {
    const url = req.originalUrl || req.url;
    console.log(`\n🔒 [Auth Middleware] Checking: ${url}`);
    let token;
    if (req.cookies && req.cookies.authToken) {
      token = req.cookies.authToken;
    } else if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      console.log(`❌ [Auth Failed] No token for ${url}`);
      return res.status(401).json({ message: "Not authorized. No token found." });
    }
    const decoded = await new Promise((resolve, reject) => {
      jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) reject(err);
        else resolve(decoded);
      });
    });
    req.user = decoded;
    console.log(`✅ [Auth Success] User: ${decoded.uid} | Path: ${url}`);
    
    next();

  } catch (error) {
    console.error(`❌ [Auth Error] Invalid Token for ${req.originalUrl}:`, error.message);
    return res.status(401).json({ message: "Invalid Token" });
  }
};