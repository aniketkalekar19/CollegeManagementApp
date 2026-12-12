const { randomUUID } = require("crypto");
const { databaseRequest } = require("../config/supabase");

async function listStudents(req, res, next) {
  try {
    if (req.user.role === "admin") {
      const [students, users] = await Promise.all([
        databaseRequest("students", { query: "select=*&order=created_at.desc" }),
        databaseRequest("users", { query: "select=id,name,email,role,created_at&order=created_at.desc" })
      ]);
      const usersByEmail = new Map(users.map((user) => [user.email.toLowerCase(), user]));
      const linkedEmails = new Set();
      const directoryRows = students.map((student) => {
        const user = usersByEmail.get(student.email.toLowerCase());
        if (!user) return student;
        linkedEmails.add(user.email.toLowerCase());
        return { ...student, account_id: user.id, account_role: user.role };
      });
      for (const user of users) {
        if (linkedEmails.has(user.email.toLowerCase())) continue;
        directoryRows.push({
          id: `account:${user.id}`, account_id: user.id, account_role: user.role,
          name: user.name, email: user.email, course: null, semester: null,
          created_at: user.created_at, directory_only: true
        });
      }
      directoryRows.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
      return res.json({ students: directoryRows });
    }

    const students = await databaseRequest("students", { query: `select=*&order=created_at.desc&email=eq.${encodeURIComponent(req.user.email)}` });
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
