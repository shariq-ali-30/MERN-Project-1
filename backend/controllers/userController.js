import User from "../models/user.js";

// Get all users
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find();
    res.status(200).json({ status: "success", data: users });
  } catch (error) {
    next(error);
  }
};

// Get single user
const getSingleUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
      throw new Error("User not found")
    }

    res.status(200).json({success: true, user})
  } catch (error) {
    next(error);
  }
};

// Update user
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndUpdate(id, req.body, { new: true });
    
    if (!user) {
      throw new Error("User not found")
    }
    
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// Delete user
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id);
    
    if (!user) {
      throw new Error("User not found")
    }
    
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// Get profile
const getProfile = async (req, res, next) => {
  try {
    const id = req.user.id;
    const user = await User.findById(id);
    
    if (!user) {
      throw new Error("User not found")
    }
    
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// Update profile
const updateProfile = async (req, res, next) => {
  try {
    const id = req.user.id;
    const user = await User.findByIdAndUpdate(id, req.body, { new: true });
    
    if (!user) {
      throw new Error("User not found")
    }
    
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

export { getAllUsers, getSingleUser, updateUser, deleteUser, getProfile, updateProfile };
