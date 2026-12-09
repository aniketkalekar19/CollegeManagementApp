function validateStudent(req, _res, next) {
  const { name, email, course, semester } = req.body;
  const errors = [];
  if (typeof name !== "string" || !name.trim()) errors.push("name is required");
  if (typeof email !== "string" || !/^\S+@\S+\.\S+$/.test(email)) errors.push("a valid email is required");
  if (typeof course !== "string" || !course.trim()) errors.push("course is required");
  if (!Number.isInteger(Number(semester)) || Number(semester) < 1 || Number(semester) > 12) errors.push("semester must be between 1 and 12");
  if (errors.length) return next(Object.assign(new Error("Invalid student data"), { statusCode: 400, details: errors }));
  req.body.semester = Number(semester);
  next();
}

module.exports = { validateStudent };
