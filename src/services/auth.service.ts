import UserModel from "../models/User.js";
import argon2 from "argon2";
import { getUserByEmail, createUser } from "./user.service.js";



export class AuthService {
  async login(email: string, name: string, password: string) {}
}
