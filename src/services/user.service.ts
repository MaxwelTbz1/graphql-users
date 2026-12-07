import UserModel from "../models/User.js";

export const getUsers = async () => {
  return UserModel.find();
};

export const getUserById = async (id: string) => {
  return UserModel.findById(id);
};

export const getUsersByName = async (name: string) => {
  return UserModel.find({
    name: { $regex: name, $options: "i" },
  });
};

export const getUserByEmail = async (email: string) => {
  return UserModel.findOne({ email }).select("+passwordHash");
};

export const createUser = async (data: {
  name: string;
  email: string;
  age?: number;
  passwordHash: string;
}) => {
  return UserModel.create(data);
};
