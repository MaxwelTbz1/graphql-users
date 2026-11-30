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
