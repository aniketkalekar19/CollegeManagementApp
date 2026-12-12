const bcrypt = require("bcryptjs");
const { randomUUID } = require("crypto");
const { databaseRequest } = require("../config/supabase");

async function createAccount({ name, email, password, role = "student", course, semester, createdBy }) {
  const normalizedEmail = email.toLowerCase().trim();
  const [user] = await databaseRequest("users", {
    method: "POST",
    query: "select=id,name,email,role,created_at",
    body: {
      id: randomUUID(), name: name.trim(), email: normalizedEmail,
      password_hash: await bcrypt.hash(password, 12), role
    }
  });

  try {
    const existingStudents = await databaseRequest("students", {
      query: `email=eq.${encodeURIComponent(normalizedEmail)}&select=id&limit=1`
    });
    const studentData = {
      name: name.trim(), email: normalizedEmail,
      course: course.trim(), semester: Number(semester)
    };
    if (existingStudents.length) {
      await databaseRequest("students", {
        method: "PATCH",
        query: `id=eq.${encodeURIComponent(existingStudents[0].id)}`,
        body: studentData
      });
    } else {
      await databaseRequest("students", {
        method: "POST",
        body: { id: randomUUID(), ...studentData, created_by: createdBy || user.id }
      });
    }
    return user;
  } catch (error) {
    try {
      await databaseRequest("users", { method: "DELETE", query: `id=eq.${encodeURIComponent(user.id)}` });
    } catch (rollbackError) {
      console.error(`Account rollback failed for ${user.email}: ${rollbackError.message}`);
    }
    throw error;
  }
}

module.exports = { createAccount };
