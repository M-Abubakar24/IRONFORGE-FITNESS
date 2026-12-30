
const express = require("express");
const router = express.Router();

const {
  createTrainer,
  getAllTrainers,
  getTrainerById,
  updateTrainer,
  updateTrainerStatus,
  getPublicTrainers,
  getMyTrainerProfile,
  getMyAssignedMembers,
} = require("../controllers/trainerController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Public route: Get all trainers
router.get("/", getAllTrainers);
router.get("/public", getPublicTrainers);
router.get(
  "/me",
  protect,
  authorizeRoles("trainer"),
  getMyTrainerProfile
);
// Admin-only routes
router.post(
  "/admin",
  protect,
  authorizeRoles("admin"),
  createTrainer
);

router.get(
  "/admin/:id",
  protect,
  authorizeRoles("admin"),
  getTrainerById
);

router.patch(
  "/admin/:id",
  protect,
  authorizeRoles("admin"),
  updateTrainer
);

router.patch(
  "/admin/:id/status",
  protect,
  authorizeRoles("admin"),
  updateTrainerStatus
);
router.get(
  "/my-members",
  protect,
  authorizeRoles("trainer"),
  getMyAssignedMembers
);
module.exports = router;
