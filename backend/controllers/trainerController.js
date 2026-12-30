
const Trainer = require("../models/Trainer");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// @desc   Add a new trainer
// @route  POST /api/trainers/admin
// @access Admin
const createTrainer = async (req, res) => {
  let createdUser = null;

  try {
    const {
      name,
      email,
      password,
      phone,
      specialization,
      experience,
      bio,
      profileImage,
    } = req.body;

    if (
      !name ||
      !email ||
      !password ||
      !specialization ||
      experience === undefined
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Name, email, password, specialization and experience are required.",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Temporary password must contain at least 8 characters.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const existingTrainer = await Trainer.findOne({
      email: normalizedEmail,
    });

    if (existingTrainer) {
      return res.status(409).json({
        success: false,
        message: "A trainer with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    createdUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone || "",
      role: "trainer",
      profileImage: profileImage || "",
      isActive: true,
    });

    const trainer = await Trainer.create({
      userId: createdUser._id,
      name: name.trim(),
      email: normalizedEmail,
      phone: phone || "",
      specialization,
      experience,
      bio: bio || "",
      profileImage: profileImage || "",
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "Trainer and login account created successfully.",
      trainer,
      account: {
        email: createdUser.email,
        role: createdUser.role,
      },
    });
  } catch (error) {
    // Roll back the User if Trainer creation fails.
    if (createdUser) {
      await User.findByIdAndDelete(createdUser._id);
    }

    console.error("Create trainer error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create trainer account.",
    });
  }
};

// @desc   Get all trainers
// @route  GET /api/trainers
// @access Public
const getAllTrainers = async (req, res) => {
  try {
    const trainers = await Trainer.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: trainers.length,
      trainers,
    });
  } catch (error) {
    console.error("Get trainers error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch trainers.",
    });
  }
};

// @desc   Get one trainer
// @route  GET /api/trainers/admin/:id
// @access Admin
const getTrainerById = async (req, res) => {
  try {
    const trainer = await Trainer.findById(req.params.id);

    if (!trainer) {
      return res.status(404).json({
        success: false,
        message: "Trainer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      trainer,
    });
  } catch (error) {
    console.error("Get trainer details error:", error);

    return res.status(400).json({
      success: false,
      message: "Invalid trainer ID or request.",
    });
  }
};

// @desc   Update trainer
// @route  PATCH /api/trainers/admin/:id
// @access Admin
const updateTrainer = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "email",
      "phone",
      "specialization",
      "experience",
      "bio",
      "profileImage",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.email) {
      updates.email = updates.email.toLowerCase().trim();

      const duplicate = await Trainer.findOne({
        email: updates.email,
        _id: { $ne: req.params.id },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Another trainer already uses this email.",
        });
      }
    }

    const trainer = await Trainer.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!trainer) {
      return res.status(404).json({
        success: false,
        message: "Trainer not found.",
      });
    }
if (trainer.userId) {
  await User.findByIdAndUpdate(trainer.userId, {
    name: trainer.name,
    email: trainer.email,
    phone: trainer.phone,
    profileImage: trainer.profileImage,
  });
}
    return res.status(200).json({
      success: true,
      message: "Trainer updated successfully.",
      trainer,
    });
  } catch (error) {
    console.error("Update trainer error:", error);

    return res.status(400).json({
      success: false,
      message: "Unable to update trainer.",
    });
  }
};

// @desc   Activate or deactivate trainer
// @route  PATCH /api/trainers/admin/:id/status
// @access Admin
const updateTrainerStatus = async (req, res) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false.",
      });
    }

    const trainer = await Trainer.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true, runValidators: true }
    );

    if (!trainer) {
      return res.status(404).json({
        success: false,
        message: "Trainer not found.",
      });
    }
if (trainer.userId) {
  await User.findByIdAndUpdate(trainer.userId, {
    isActive: trainer.isActive,
  });
}
    return res.status(200).json({
      success: true,
      message: `Trainer ${isActive ? "activated" : "deactivated"} successfully.`,
      trainer,
    });
  } catch (error) {
    console.error("Update trainer status error:", error);

    return res.status(400).json({
      success: false,
      message: "Unable to update trainer status.",
    });
  }
};

const getPublicTrainers = async (req, res) => {
  try {
    const trainers = await Trainer.find({ isActive: true }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: trainers.length,
      trainers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch public trainers.",
    });
  }
};

const getMyTrainerProfile = async (req, res) => {
  try {
    const trainer = await Trainer.findOne({
      userId: req.user._id,
    });

    if (!trainer) {
      return res.status(404).json({
        success: false,
        message: "Trainer profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      trainer,
    });
  } catch (error) {
    console.error("Get trainer profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch trainer profile.",
    });
  }
};

const getMyAssignedMembers = async (req, res) => {
  try {
    // Find the trainer profile linked to the logged-in account
    const trainer = await Trainer.findOne({
      userId: req.user._id,
    });

    if (!trainer) {
      return res.status(404).json({
        success: false,
        message: "Trainer profile not found.",
      });
    }

    // Find only members assigned to this trainer
    const members = await User.find({
      role: "member",
      assignedTrainer: trainer._id,
    })
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: members.length,
      members,
    });
  } catch (error) {
    console.error("Get assigned members error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch assigned members.",
    });
  }
};


module.exports = {
  createTrainer,
  getAllTrainers,
  getTrainerById,
  updateTrainer,
  updateTrainerStatus,
  getPublicTrainers,
  getMyTrainerProfile,
  getMyAssignedMembers,
};
