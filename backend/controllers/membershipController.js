
const MembershipPlan = require("../models/MembershipPlan");

const createSlug = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

// Public: Get all active membership plans
const getMembershipPlans = async (req, res) => {
  try {
    const plans = await MembershipPlan.find({ isActive: true })
      .sort({ sortOrder: 1, price: 1 });

    return res.status(200).json({
      success: true,
      count: plans.length,
      plans,
    });
  } catch (error) {
    console.error("Get membership plans error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve membership plans.",
    });
  }
};

// Admin: Get all plans, including inactive ones
const getAllMembershipPlans = async (req, res) => {
  try {
    const plans = await MembershipPlan.find().sort({ sortOrder: 1 });

    return res.status(200).json({
      success: true,
      count: plans.length,
      plans,
    });
  } catch (error) {
    console.error("Get all plans error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve plans.",
    });
  }
};

// Admin: Create a plan
const createMembershipPlan = async (req, res) => {
  try {
    const {
      name,
      subtitle,
      description,
      price,
      durationDays,
      features,
      isPopular,
      sortOrder,
    } = req.body;

    if (
      !name ||
      !description ||
      price === undefined ||
      !Array.isArray(features)
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, description, price, and features are required.",
      });
    }

    if (!Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number.",
      });
    }

    const slug = createSlug(name);

    const existingPlan = await MembershipPlan.findOne({
      $or: [{ name }, { slug }],
    });

    if (existingPlan) {
      return res.status(409).json({
        success: false,
        message: "A membership plan with this name already exists.",
      });
    }

    const plan = await MembershipPlan.create({
      name,
      slug,
      subtitle,
      description,
      price: Number(price),
      durationDays: durationDays ?? 30,
      features,
      isPopular: Boolean(isPopular),
      sortOrder: Number(sortOrder) || 0,
    });

    return res.status(201).json({
      success: true,
      message: "Membership plan created successfully.",
      plan,
    });
  } catch (error) {
    console.error("Create membership plan error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create membership plan.",
    });
  }
};

// Admin: Update a plan
const updateMembershipPlan = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "subtitle",
      "description",
      "price",
      "durationDays",
      "features",
      "isPopular",
      "isActive",
      "sortOrder",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.name) {
      updates.slug = createSlug(updates.name);
    }

    if (
      updates.price !== undefined &&
      (!Number.isFinite(Number(updates.price)) || Number(updates.price) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number.",
      });
    }

    if (updates.price !== undefined) {
      updates.price = Number(updates.price);
    }

    const plan = await MembershipPlan.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Membership plan not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Membership plan updated successfully.",
      plan,
    });
  } catch (error) {
    console.error("Update membership plan error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update membership plan.",
    });
  }
};

// Admin: Deactivate a plan instead of permanently deleting it
const deactivateMembershipPlan = async (req, res) => {
  try {
    const plan = await MembershipPlan.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Membership plan not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Membership plan deactivated successfully.",
      plan,
    });
  } catch (error) {
    console.error("Deactivate plan error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to deactivate membership plan.",
    });
  }
};

module.exports = {
  getMembershipPlans,
  getAllMembershipPlans,
  createMembershipPlan,
  updateMembershipPlan,
  deactivateMembershipPlan,
};
