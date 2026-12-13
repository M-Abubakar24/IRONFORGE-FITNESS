
const User = require("../models/User");
const Subscription = require("../models/Subscription");

// GET ALL REGISTERED MEMBERS
const getAllMembers = async (req, res) => {
  try {
    const members = await User.find({ role: "member" })
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: members.length,
      members,
    });
  } catch (error) {
    console.error("Get members error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch members.",
    });
  }
};

// GET MEMBER DETAILS AND SUBSCRIPTION HISTORY
const getMemberById = async (req, res) => {
  try {
    const member = await User.findOne({
      _id: req.params.id,
      role: "member",
    })
      .select("-password")
      .lean();

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    const subscriptions = await Subscription.find({
      user: member._id,
    })
      .populate("plan", "name slug")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      member,
      subscriptions,
    });
  } catch (error) {
    console.error("Get member error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch member details.",
    });
  }
};

// ACTIVATE OR DEACTIVATE MEMBER
const updateMemberStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    const member = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        role: "member",
      },
      { isActive },
      { new: true, runValidators: true }
    ).select("-password");

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "Member not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Member ${isActive ? "activated" : "deactivated"} successfully.`,
      member,
    });
  } catch (error) {
    console.error("Update member status error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update member status.",
    });
  }
};

module.exports = {
  getAllMembers,
  getMemberById,
  updateMemberStatus,
};
