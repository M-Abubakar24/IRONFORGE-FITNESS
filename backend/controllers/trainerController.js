
const Trainer = require("../models/Trainer");

// @desc   Add a new trainer
// @route  POST /api/trainers/admin
// @access Admin
const createTrainer = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      specialization,
      experience,
      bio,
      profileImage,
    } = req.body;

    if (!name || !email || !specialization || experience === undefined) {
      return res.status(400).json({
        success: false,
        message: "Name, email, specialization and experience are required.",
      });
    }

    const existingTrainer = await Trainer.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingTrainer) {
      return res.status(409).json({
        success: false,
        message: "A trainer with this email already exists.",
      });
    }

    const trainer = await Trainer.create({
      name,
      email,
      phone,
      specialization,
      experience,
      bio,
      profileImage,
    });

    return res.status(201).json({
      success: true,
      message: "Trainer created successfully.",
      trainer,
    });
  } catch (error) {
    console.error("Create trainer error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create trainer.",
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
module.exports = {
  createTrainer,
  getAllTrainers,
  getTrainerById,
  updateTrainer,
  updateTrainerStatus,
  getPublicTrainers,
};
