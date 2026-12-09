
const mongoose = require("mongoose");
const Subscription = require("../models/Subscription");
const MembershipPlan = require("../models/MembershipPlan");

// MEMBER: Request a membership
const requestSubscription = async (req, res) => {
  try {
    const { planId, paymentMethod } = req.body;

    if (!mongoose.isValidObjectId(planId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid membership plan.",
      });
    }

    if (!["cash", "bank_transfer"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Select cash or bank transfer as your payment method.",
      });
    }

    const plan = await MembershipPlan.findOne({
      _id: planId,
      isActive: true,
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Membership plan not found or unavailable.",
      });
    }

    // Check whether the member already has a pending or active membership
    const existingSubscription = await Subscription.findOne({
      user: req.user._id,
      status: { $in: ["pending", "active"] },
    });

    if (existingSubscription) {
      return res.status(409).json({
        success: false,
        message:
          "You already have a pending request or active membership.",
      });
    }

    const subscription = await Subscription.create({
      user: req.user._id,
      plan: plan._id,
      planName: plan.name,
      price: plan.price,
      durationDays: plan.durationDays,
      paymentMethod,
    });

    return res.status(201).json({
      success: true,
      message: "Membership request submitted successfully.",
      subscription,
    });
  } catch (error) {
    // Handles a duplicate request created at nearly the same time
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "You already have a pending request or active membership.",
      });
    }

    console.error("Request subscription error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to submit membership request.",
    });
  }
};

// MEMBER: View their own subscriptions
const getMySubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find({
      user: req.user._id,
    })
      .populate("plan", "name slug")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: subscriptions.length,
      subscriptions,
    });
  } catch (error) {
    console.error("Get my subscriptions error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your memberships.",
    });
  }
};

// ADMIN: View all subscription requests
const getAllSubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find()
      .populate("user", "name email phone")
      .populate("plan", "name slug")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: subscriptions.length,
      subscriptions,
    });
  } catch (error) {
    console.error("Get all subscriptions error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve subscription requests.",
    });
  }
};

// ADMIN: Approve or reject a membership request
const reviewSubscription = async (req, res) => {
  try {
    const { action, paymentVerified } = req.body;

    if (!["approve", "reject"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be approve or reject.",
      });
    }

    if (action === "approve" && paymentVerified !== true) {
      return res.status(400).json({
        success: false,
        message: "Verify the payment before approving membership.",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription ID.",
      });
    }

    const subscription = await Subscription.findById(req.params.id);

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: "Subscription request not found.",
      });
    }

    if (subscription.status !== "pending") {
      return res.status(409).json({
        success: false,
        message: "This request has already been reviewed.",
      });
    }

    if (action === "approve") {
      const existingActive = await Subscription.findOne({
        user: subscription.user,
        status: "active",
        _id: { $ne: subscription._id },
      });

      if (existingActive) {
        return res.status(409).json({
          success: false,
          message: "This member already has an active membership.",
        });
      }

      const startsAt = new Date();
      const expiresAt = new Date(startsAt);

      expiresAt.setDate(
        expiresAt.getDate() + subscription.durationDays
      );

      subscription.status = "active";
      subscription.paymentStatus = "paid";
      subscription.startsAt = startsAt;
      subscription.expiresAt = expiresAt;
    } else {
      subscription.status = "rejected";
    }

    subscription.reviewedBy = req.user._id;
    subscription.reviewedAt = new Date();

    await subscription.save();

    return res.status(200).json({
      success: true,
      message:
        action === "approve"
          ? "Membership approved and activated successfully."
          : "Membership request rejected successfully.",
      subscription,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This member already has a pending or active membership.",
      });
    }

    console.error("Review subscription error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to review membership request.",
    });
  }
};

module.exports = {
  requestSubscription,
  getMySubscriptions,
  getAllSubscriptions,
  reviewSubscription,
};
