const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { randomUUID } = require("crypto");
const { databaseRequest } = require("../config/supabase");

function createToken(user) {
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "1d" });
}

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (typeof name !== "string" || !name.trim() || typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email) || typeof password !== "string" || password.length < 8) {
      return res.status(400).json({ error: "Provide a name, valid email, and password of at least 8 characters" });
    }
    const [user] = await databaseRequest("users", { method: "POST", body: {
      id: randomUUID(), name: name.trim(), email: email.toLowerCase().trim(),
      password_hash: await bcrypt.hash(password, 12), role: "student"
    } });
    res.status(201).json({ token: createToken(user), user });
  } catch (error) { next(error); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (typeof email !== "string" || typeof password !== "string") return res.status(400).json({ error: "Email and password are required" });
    const [user] = await databaseRequest("users", { query: `email=eq.${encodeURIComponent(email.toLowerCase().trim())}&select=id,name,email,role,password_hash&limit=1` });
    if (!user || !(await bcrypt.compare(password, user.password_hash))) return res.status(401).json({ error: "Email or password is incorrect" });
    const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role };
    res.json({ token: createToken(safeUser), user: safeUser });
  } catch (error) { next(error); }
}

function profile(req, res) {
  res.json({ user: { id: req.user.id, name: req.user.name, email: req.user.email, role: req.user.role } });
}

module.exports = { register, login, profile };
