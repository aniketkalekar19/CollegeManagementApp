const router = require("express").Router();
const authenticate = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const { listUsers, createUser, deleteUser } = require("../controllers/userController");

router.use(authenticate, allowRoles("admin"));
router.route("/").get(listUsers).post(createUser);
router.delete("/:id", deleteUser);

module.exports = router;
