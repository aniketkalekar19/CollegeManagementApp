const jwt = require("jsonwebtoken");
const { databaseRequest } = require("../config/supabase");

async function authenticate(req, _res, next) {
  try {
    const [scheme, token] = (req.headers.authorization || "").split(" ");
    if (scheme !== "Bearer" || !token) {
      return next(Object.assign(new Error("Authentication required"), { statusCode: 401 }));
    }
    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return next(Object.assign(new Error("Invalid or expired token"), { statusCode: 401 }));
    }
    const [user] = await databaseRequest("users", { query: `id=eq.${encodeURIComponent(payload.sub)}&select=id,name,email,role&limit=1` });
    if (!user) return next(Object.assign(new Error("User no longer exists"), { statusCode: 401 }));
    req.user = user;
    return next();
  } catch (error) {
    next(error);
  }
}

module.exports = authenticate;
