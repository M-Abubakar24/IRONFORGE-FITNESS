
const express = require("express");

const {
  requestSubscription,
  getMySubscriptions,
  getAllSubscriptions,
  reviewSubscription,
} = require("../controllers/subscriptionController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Member routes
router.post(
  "/request",
  protect,
  authorizeRoles("member"),
  requestSubscription
);

router.get(
  "/my",
  protect,
  authorizeRoles("member"),
  getMySubscriptions
);

// Admin routes
router.get(
  "/admin/all",
  protect,
  authorizeRoles("admin"),
  getAllSubscriptions
);

router.patch(
  "/admin/:id/review",
  protect,
  authorizeRoles("admin"),
  reviewSubscription
);

module.exports = router;
