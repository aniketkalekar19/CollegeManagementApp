const router = require("express").Router();
const authenticate = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const { validateStudent } = require("../middleware/validate");
const { listStudents, getStudent, createStudent, updateStudent, deleteStudent } = require("../controllers/studentController");

router.use(authenticate);
router.route("/").get(listStudents).post(allowRoles("admin"), validateStudent, createStudent);
router.route("/:id").get(getStudent).put(allowRoles("admin"), validateStudent, updateStudent).delete(allowRoles("admin"), deleteStudent);

module.exports = router;
