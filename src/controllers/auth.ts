import AuthModal from "../models/auth";
import { IAuth } from "../types/IAuth";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { ILogin } from "../types/ILogin";

export const signin = async (payload: IAuth) => {
  const { email, password } = payload;

  const user = await AuthModal.findOne({ email });

  if (!user) {
    throw new Error("User not found");
  }

  const isMatch = await bcrypt.compare(password, user?.password);

  if (!isMatch) {
    throw new Error("Invalid Credentials");
  }

  const token = jwt.sign({ id: user?._id }, process.env.JWT_TOKEN_SECRET as string);

  const loggedInUser = await AuthModal.findById(user?._id).select("-password");

  return {
    message: "Logged in successfully",
    token,
    user: loggedInUser,
  };
};

export const signup = async (payload: IAuth) => {
  const { email, password, mentorEmail, mentorFullName, spaceId, spreadId, fullName, mentorId, admin } = payload;
  const user = await AuthModal.findOne({ email });
  if (user) {
    throw new Error("User already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await AuthModal.create({
    email,
    password: hashedPassword,
    fullName,
    internshipDetails: {
      mentor: mentorId,
      spaceId: spaceId,
      spreadId: spreadId,
    },
    admin: admin,
  });

  if (!newUser) {
    throw new Error("Failed to create new user");
  }

  const createdUser = await AuthModal.findById(newUser._id).select("-password");

  return {
    message: "User created successfully",
    user: createdUser,
  };
};

export const getCurrentUser = async (payload: ILogin) => {
  const user = await AuthModal.findById(payload).select("-password").populate("internshipDetails.mentor", "fullName email");

  return {
    message: "User fetch successfully",
    user,
  };
};

export const updateUserDetails = async (payload: { userId: string; updates: Partial<IAuth> }) => {
  const { userId, updates } = payload;

  if (!updates || Object.keys(updates).length === 0) {
    throw new Error("No updates provided");
  }

  try {
    const updateQuery: any = { $set: {} };

    function flattenObject(obj: any, prefix = "") {
      for (const key in obj) {
        if (typeof obj[key] === "object" && obj[key] !== null && !Array.isArray(obj[key])) {
          flattenObject(obj[key], `${prefix}${key}.`);
        } else {
          updateQuery.$set[`${prefix}${key}`] = obj[key];
        }
      }
    }

    flattenObject(updates);

    const updatedUser = await AuthModal.findByIdAndUpdate(userId, updateQuery, { new: true, runValidators: true });

    if (!updatedUser) {
      throw new Error("User not found or update failed");
    }

    return {
      message: "User updated successfully",
      user: updatedUser,
    };
  } catch (error) {
    console.error("Update Error:", error);
    throw new Error("Failed to update user");
  }
};

export const updateAllUsersDetails = async (payload: { userId: string; updates: Partial<IAuth> }) => {
  const { userId, updates } = payload;

  const updateQuery: any = { $set: {} };
  for (const key in updates) {
    updateQuery.$set[key] = updates[key];
  }

  const user = await AuthModal.findByIdAndUpdate(userId, updateQuery, { new: true });
  if (!user) {
    throw new Error("User not found");
  }

  return {
    message: "User updated successfully",
    user,
  };
};

export const getAllUsers = async (payload: { page?: number; limit?: number; pagination?: boolean }) => {
  const { page = 1, limit = 10, pagination = true } = payload;

  let users;
  let totalUsers = await AuthModal.countDocuments();

  if (pagination) {
    const skip = (page - 1) * limit;
    users = await AuthModal.find().select("-password").skip(skip).limit(limit);
  } else {
    users = await AuthModal.find().select("-password");
  }

  return {
    message: "Users fetched successfully",
    users,
    total: totalUsers,
    page: pagination ? page : null,
    totalPages: pagination ? Math.ceil(totalUsers / limit) : null,
  };
};

export const changeCurrentPassword = async (payload: { userId: string; oldPassword: string; newPassword: string }) => {
  const { userId, oldPassword, newPassword } = payload;
  const user = await AuthModal.findById(userId);
  
  if (!user) {
    throw new Error("User not found");
  }

  const isMatch = await bcrypt.compare(oldPassword, user.password);
  if (!isMatch) {
    throw new Error("Old password is incorrect");
  }
  
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  user.password = hashedPassword;
  await user.save();
  return {
    message: "User Password Changed Successfully",
  };

}