
const express = require("express");

const {
  getMembershipPlans,
  getAllMembershipPlans,
  createMembershipPlan,
  updateMembershipPlan,
  deactivateMembershipPlan,
} = require("../controllers/membershipController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public route
router.get("/", getMembershipPlans);

// Admin-only routes
router.get(
  "/admin/all",
  protect,
  authorizeRoles("admin"),
  getAllMembershipPlans
);

router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  createMembershipPlan
);

router.patch(
  "/:id",
  protect,
  authorizeRoles("admin"),
  updateMembershipPlan
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deactivateMembershipPlan
);

module.exports = router;
