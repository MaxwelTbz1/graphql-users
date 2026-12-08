import UserModel from "../models/User.js";
import argon2 from "argon2";
import { getUserByEmail, createUser } from "./user.service.js";
import { generateToken } from "../utils/token.js";

export const register = async (data: {
  name: string;
  email: string;
  age?: number;
  password: string;
}) => {
  // 1. Vérifier si l'email existe déjà
  const existingUser = await getUserByEmail(data.email);
  if (existingUser) {
    throw new Error("Email already exists");
  }

  // 2. Hasher le mot de passe
  const passwordHash = await argon2.hash(data.password);

  // 3. Créer l'utilisateur
  const user = await createUser({
    name: data.name,
    email: data.email,
    ...(data.age !== undefined && { age: data.age }),
    passwordHash,
  });

  const token = await generateToken(user.id);

  // 4. Retourner les informations de l'utilisateur
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      age: user.age,
    },
  };
};

export const login = async (data: { email: string; password: string }) => {
  // Recevoir l'email et le mot de passe.
  const { email, password } = data;
  if (!email || !password) {
    throw new Error("Email and password are required");
  }

  // Rechercher l'utilisateur avec getUserByEmail().
  const user = await getUserByEmail(email);
  if (!user) {
    throw new Error("Invalid email or password");
  }

  // Vérifier le mot de passe avec argon2.verify().
  const isPasswordValid = await argon2.verify(user.passwordHash, password);
  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  // Générer un JWT avec generateToken().
  const token = await generateToken(user.id);

  // Retourner le token et les informations publiques de l'utilisateur.
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      age: user.age,
    },
  };
};
