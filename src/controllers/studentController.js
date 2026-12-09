const Student = require("../models/Student");

async function listStudents(req, res, next) {
  try {
    const filter = req.user.role === "admin" ? {} : { email: req.user.email };
    const students = await Student.find(filter).sort({ createdAt: -1 });
    res.json({ students });
  } catch (error) { next(error); }
}

async function getStudent(req, res, next) {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ error: "Student not found" });
    if (req.user.role !== "admin" && student.email !== req.user.email) return res.status(403).json({ error: "You can only view your own student record" });
    res.json({ student });
  } catch (error) { next(error); }
}

async function createStudent(req, res, next) {
  try {
    const student = await Student.create({ ...req.body, createdBy: req.user.id });
    res.status(201).json({ student });
  } catch (error) { next(error); }
}

async function updateStudent(req, res, next) {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!student) return res.status(404).json({ error: "Student not found" });
    res.json({ student });
  } catch (error) { next(error); }
}

async function deleteStudent(req, res, next) {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ error: "Student not found" });
    res.json({ message: "Student deleted successfully" });
  } catch (error) { next(error); }
}

module.exports = { listStudents, getStudent, createStudent, updateStudent, deleteStudent };
