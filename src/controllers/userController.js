const { databaseRequest } = require("../config/supabase");
const { createAccount } = require("../services/accountService");

async function listUsers(_req, res, next) {
  try {
    const users = await databaseRequest("users", { query: "select=id,name,email,role,created_at&order=created_at.desc" });
    res.json({ users });
  } catch (error) { next(error); }
}

async function createUser(req, res, next) {
  try {
    const { name, email, password, role = "student", course, semester } = req.body;
    if (typeof name !== "string" || !name.trim() || name.trim().length > 80 || typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email) || typeof password !== "string" || password.length < 8 || !["student", "admin"].includes(role) || typeof course !== "string" || !course.trim() || course.trim().length > 100 || !Number.isInteger(Number(semester)) || Number(semester) < 1 || Number(semester) > 12) {
      return res.status(400).json({ error: "Provide a name, valid email, password of at least 8 characters, valid role, course, and semester from 1 to 12" });
    }
    const user = await createAccount({ name, email, password, role, course, semester, createdBy: req.user.id });
    res.status(201).json({ user });
  } catch (error) { next(error); }
}

async function deleteUser(req, res, next) {
  try {
    const targetId = req.params.id;
    if (targetId === req.user.id) return res.status(400).json({ error: "You cannot delete your own signed-in account" });

    const [target] = await databaseRequest("users", { query: `id=eq.${encodeURIComponent(targetId)}&select=id,email,role&limit=1` });
    if (!target) return res.status(404).json({ error: "User not found" });

    if (target.role === "admin") {
      const admins = await databaseRequest("users", { query: "role=eq.admin&select=id&limit=2" });
      if (admins.length <= 1) return res.status(409).json({ error: "You cannot delete the last admin account" });
    }

    const linkedStudents = await databaseRequest("students", {
      query: `email=eq.${encodeURIComponent(target.email || "")}&select=id,name,email,course,semester,created_by,created_at,updated_at&limit=1`
    });
    const createdRecords = await databaseRequest("students", {
      query: `created_by=eq.${encodeURIComponent(targetId)}&email=neq.${encodeURIComponent(target.email || "")}&select=id&limit=1`
    });
    if (createdRecords.length) {
      return res.status(409).json({ error: "This account created other student records. Reassign or remove those records first." });
    }

    let directoryRowDeleted = false;
    try {
      // The account and directory row are linked by email. Remove the directory
      // row first so accounts created during self-registration can be deleted
      // despite the created_by foreign key. Restore it if the account delete fails.
      if (linkedStudents.length) {
        await databaseRequest("students", { method: "DELETE", query: `id=eq.${encodeURIComponent(linkedStudents[0].id)}` });
        directoryRowDeleted = true;
      }
      const [deleted] = await databaseRequest("users", { method: "DELETE", query: `id=eq.${encodeURIComponent(targetId)}&select=id` });
      if (!deleted) {
        if (directoryRowDeleted) await databaseRequest("students", { method: "POST", body: linkedStudents[0] });
        return res.status(404).json({ error: "User not found" });
      }
      res.json({ message: "User deleted" });
    } catch (error) {
      if (directoryRowDeleted) {
        try { await databaseRequest("students", { method: "POST", body: linkedStudents[0] }); }
        catch (restoreError) { console.error(`Could not restore directory row after account deletion failed: ${restoreError.message}`); }
      }
      if (error.code === "23503") return res.status(409).json({ error: "This account is linked to student records it created. Reassign or remove those records first." });
      throw error;
    }
  } catch (error) { next(error); }
}

module.exports = { listUsers, createUser, deleteUser };
