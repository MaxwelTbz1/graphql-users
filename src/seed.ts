import connectDB from "./config/database.js";
import UserModel from "./models/User.js";

const seedUser = async () => {
  try {
    await connectDB();

    const user = await UserModel.create({
      name: "Régis",
      email: "regis@example.com",
      age: 25,
      role: "USER",
    });

    console.log("Utilisateur créé :", user);

    process.exit(0);
  } catch (error) {
    console.error("Erreur :", error);
    process.exit(1);
  }
};

seedUser();
