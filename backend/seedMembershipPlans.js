
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const MembershipPlan = require("./models/MembershipPlan");

const plans = [
  {
    name: "BASIC",
    slug: "basic",
    subtitle: "START YOUR JOURNEY",
    description: "Everything you need to start building a stronger you.",
    price: 3000,
    currency: "PKR",
    durationDays: 30,
    sortOrder: 1,
    isPopular: false,
    features: [
      { name: "Full gym floor access", included: true },
      { name: "Standard gym equipment", included: true },
      { name: "Locker access", included: true },
      { name: "General fitness guidance", included: true },
      { name: "Group fitness classes", included: false },
      { name: "Personal training", included: false },
      { name: "Personalized workout plan", included: false },
    ],
  },
  {
    name: "PRO",
    slug: "pro",
    subtitle: "LEVEL UP YOUR TRAINING",
    description: "More guidance, more opportunities, more progress.",
    price: 5000,
    currency: "PKR",
    durationDays: 30,
    sortOrder: 2,
    isPopular: true,
    features: [
      { name: "Full gym floor access", included: true },
      { name: "Standard gym equipment", included: true },
      { name: "Locker access", included: true },
      { name: "Group fitness classes", included: true },
      { name: "Workout planning", included: true },
      { name: "Progress tracking", included: true },
      { name: "Personal training sessions", included: false },
    ],
  },
  {
    name: "ELITE",
    slug: "elite",
    subtitle: "THE COMPLETE EXPERIENCE",
    description: "A premium experience with individual fitness guidance.",
    price: 8000,
    currency: "PKR",
    durationDays: 30,
    sortOrder: 3,
    isPopular: false,
    features: [
      { name: "Full gym floor access", included: true },
      { name: "Standard gym equipment", included: true },
      { name: "Locker access", included: true },
      { name: "Group fitness classes", included: true },
      { name: "Workout planning", included: true },
      { name: "Progress tracking", included: true },
      { name: "Personal training sessions", included: true },
      { name: "Personalized workout plan", included: true },
      { name: "Priority support", included: true },
    ],
  },
];

const seedPlans = async () => {
  try {
    await connectDB();

    for (const plan of plans) {
      await MembershipPlan.findOneAndUpdate(
        { slug: plan.slug },
        plan,
        { upsert: true, new: true, runValidators: true }
      );
    }

    console.log("Membership plans seeded successfully!");

    const savedPlans = await MembershipPlan.find().sort({ sortOrder: 1 });
    console.log(savedPlans.map((plan) => ({
      name: plan.name,
      price: plan.price,
    })));

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedPlans();
