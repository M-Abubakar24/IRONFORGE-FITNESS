
const express = require("express");

const {
  getAllMembers,
  getMemberById,
  updateMemberStatus,
  assignTrainerToMember,
} = require("../controllers/userController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

// All routes require admin authentication
router.use(protect, authorizeRoles("admin"));

router.get("/admin/all", getAllMembers);
router.get("/admin/:id", getMemberById);
router.patch("/admin/:id/status", updateMemberStatus);
router.patch(
  "/admin/:id/assign-trainer",
  assignTrainerToMember
);

module.exports = router;
