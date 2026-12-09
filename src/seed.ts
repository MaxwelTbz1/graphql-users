import connectDB from "./config/database.js";
import UserModel from "./models/User.js";
import argon2 from "argon2";

const seedUser = async () => {
  try {
    await connectDB();

    const passwordHash = await argon2.hash("Admin@123456");

    const existingAdmin = await UserModel.findOne({
      email: "admin@example.com",
    });

    if (existingAdmin) {
      console.log("Ce compte ADMIN existe déjà.");
      process.exit(0);
    }

    const user = await UserModel.create({
      name: "Admin",
      email: "admin@example.com",
      passwordHash,
      role: "ADMIN",
    });

    console.log("Utilisateur créé :", user);

    process.exit(0);
  } catch (error) {
    console.error("Erreur :", error);
    process.exit(1);
  }
};

seedUser();
