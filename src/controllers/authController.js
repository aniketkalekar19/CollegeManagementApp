const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { databaseRequest } = require("../config/supabase");
const { createAccount } = require("../services/accountService");

function createToken(user) {
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "1d" });
}

async function register(req, res, next) {
  try {
    const { name, email, password, course, semester } = req.body;
    if (typeof name !== "string" || !name.trim() || name.trim().length > 80 || typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email) || typeof password !== "string" || password.length < 8 || typeof course !== "string" || !course.trim() || course.trim().length > 100 || !Number.isInteger(Number(semester)) || Number(semester) < 1 || Number(semester) > 12) {
      return res.status(400).json({ error: "Provide a name, valid email, password of at least 8 characters, course, and semester from 1 to 12" });
    }
    const user = await createAccount({ name, email, password, role: "student", course, semester });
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
