import User from "../models/user.js";
import { getPagination, normalizeEmail, escapeRegex } from "../utils/domain.js";
import httpError from "../utils/httpError.js";

const publicFields = "-password -emailOtp -emailOtpExpires -resetPasswordToken -resetPasswordExpiry -tokenVersion";

const getAllUsers = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (req.query.role && ["user", "staff", "admin"].includes(req.query.role)) filter.role = req.query.role;
    if (req.query.q) {
      const q = escapeRegex(String(req.query.q).trim());
      filter.$or = [{ username: new RegExp(q, "i") }, { email: new RegExp(q, "i") }];
    }
    const [users, total] = await Promise.all([
      User.find(filter).select(publicFields).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);
    res.status(200).json({ success: true, users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

const getSingleUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select(publicFields);
    if (!user) throw httpError(404, "User not found");
    res.status(200).json({ success: true, user });
  } catch (error) { next(error); }
};

const updateUser = async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.username !== undefined) updates.username = String(req.body.username).trim();
    if (req.body.phone !== undefined) updates.phone = String(req.body.phone).trim();
    if (req.body.isActive !== undefined) {
      if (typeof req.body.isActive !== "boolean") throw httpError(400, "isActive must be a boolean");
      updates.isActive = req.body.isActive;
    }
    if (req.body.email !== undefined) {
      updates.email = normalizeEmail(String(req.body.email));
      updates.emailVerified = false;
    }
    const user = await User.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true, runValidators: true }).select(publicFields);
    if (!user) throw httpError(404, "User not found");
    res.status(200).json({ success: true, user });
  } catch (error) { next(error); }
};

const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!["user", "staff", "admin"].includes(role)) throw httpError(400, "Role must be user, staff or admin");
    if (req.params.id === req.user._id.toString()) throw httpError(400, "You cannot change your own role");
    const user = await User.findByIdAndUpdate(req.params.id, { $set: { role } }, { new: true, runValidators: true }).select(publicFields);
    if (!user) throw httpError(404, "User not found");
    res.status(200).json({ success: true, message: "User role updated successfully", user });
  } catch (error) { next(error); }
};

const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) throw httpError(400, "You cannot delete your own account from this endpoint");
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { isActive: false }, $inc: { tokenVersion: 1 } },
      { new: true }
    ).select(publicFields);
    if (!user) throw httpError(404, "User not found");
    res.status(200).json({ success: true, message: "User account deactivated successfully", user });
  } catch (error) { next(error); }
};

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select(publicFields);
    if (!user) throw httpError(404, "User not found");
    res.status(200).json({ success: true, user });
  } catch (error) { next(error); }
};

const updateProfile = async (req, res, next) => {
  try {
    const updates = {};
    if (req.body.username !== undefined) updates.username = String(req.body.username).trim();
    if (req.body.phone !== undefined) updates.phone = String(req.body.phone).trim();
    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true, runValidators: true }).select(publicFields);
    if (!user) throw httpError(404, "User not found");
    res.status(200).json({ success: true, user });
  } catch (error) { next(error); }
};

export { getAllUsers, getSingleUser, updateUser, updateUserRole, deleteUser, getProfile, updateProfile };
