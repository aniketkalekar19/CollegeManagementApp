const { randomUUID } = require("crypto");
const { databaseRequest } = require("../config/supabase");

async function listStudents(req, res, next) {
  try {
    const ownerFilter = req.user.role === "admin" ? "" : `&email=eq.${encodeURIComponent(req.user.email)}`;
    const students = await databaseRequest("students", { query: `select=*&order=created_at.desc${ownerFilter}` });
    res.json({ students });
  } catch (error) { next(error); }
}

async function getStudent(req, res, next) {
  try {
    const [student] = await databaseRequest("students", { query: `select=*&id=eq.${encodeURIComponent(req.params.id)}&limit=1` });
    if (!student) return res.status(404).json({ error: "Student not found" });
    if (req.user.role !== "admin" && student.email !== req.user.email) return res.status(403).json({ error: "You can only view your own student record" });
    res.json({ student });
  } catch (error) { next(error); }
}

async function createStudent(req, res, next) {
  try {
    const [student] = await databaseRequest("students", { method: "POST", body: { id: randomUUID(), ...req.body, email: req.body.email.toLowerCase().trim(), created_by: req.user.id } });
    res.status(201).json({ student });
  } catch (error) { next(error); }
}

async function updateStudent(req, res, next) {
  try {
    const [student] = await databaseRequest("students", { method: "PATCH", query: `id=eq.${encodeURIComponent(req.params.id)}`, body: { ...req.body, email: req.body.email.toLowerCase().trim() } });
    if (!student) return res.status(404).json({ error: "Student not found" });
    res.json({ student });
  } catch (error) { next(error); }
}

async function deleteStudent(req, res, next) {
  try {
    const [student] = await databaseRequest("students", { method: "DELETE", query: `id=eq.${encodeURIComponent(req.params.id)}&select=id` });
    if (!student) return res.status(404).json({ error: "Student not found" });
    res.json({ message: "Student deleted successfully" });
  } catch (error) { next(error); }
}

module.exports = { listStudents, getStudent, createStudent, updateStudent, deleteStudent };
