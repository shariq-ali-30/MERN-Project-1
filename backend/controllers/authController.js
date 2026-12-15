import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import sendEmail from "../utils/sendEmail.js";
import generateOtp from "../utils/generateOtp.js";
import { normalizeEmail } from "../utils/domain.js";
import httpError from "../utils/httpError.js";

const hashValue = value => crypto.createHash("sha256").update(value).digest("hex");
const safeUser = user => ({
  id: user._id, username: user.username, email: user.email,
  phone: user.phone, role: user.role, emailVerified: user.emailVerified, isActive: user.isActive,
  createdAt: user.createdAt,
});

const createAccessToken = user => {
  if (!process.env.JWT_SECRET) throw httpError(500, "JWT_SECRET is not configured");
  return jwt.sign(
    { id: user._id.toString(), tokenVersion: user.tokenVersion || 0 },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
};

const signup = async (req, res, next) => {
  try {
    const username = String(req.body.username || "").trim();
    const email = normalizeEmail(String(req.body.email || ""));
    const password = String(req.body.password || "");
    if (!username || !email || !password) throw httpError(400, "Username, email and password are required");
    if (username.length < 2 || username.length > 50) throw httpError(400, "Username must be between 2 and 50 characters");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw httpError(400, "Please provide a valid email address");
    if (password.length < 8) throw httpError(400, "Password must be at least 8 characters long");
    if (await User.findOne({ email })) throw httpError(409, "An account with this email already exists");

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ username, email, password: hashedPassword });
    res.status(201).json({
      success: true,
      message: "Account created. Verify your email before logging in.",
      user: safeUser(user),
    });
  } catch (error) { next(error); }
};

const login = async (req, res, next) => {
  try {
    const email = normalizeEmail(String(req.body.email || ""));
    const password = String(req.body.password || "");
    if (!email || !password) throw httpError(400, "Email and password are required");
    const user = await User.findOne({ email }).select("+password +tokenVersion");
    if (!user || !(await bcrypt.compare(password, user.password))) throw httpError(401, "Invalid email or password");
    if (!user.isActive) throw httpError(403, "This account has been deactivated");
    if (!user.emailVerified) throw httpError(403, "Please verify your email before logging in");
    const token = createAccessToken(user);
    res.status(200).json({ success: true, message: "Login successful", token, user: safeUser(user) });
  } catch (error) { next(error); }
};

const verifyEmail = async (req, res, next) => {
  try {
    const email = normalizeEmail(String(req.body.email || ""));
    if (!email) throw httpError(400, "Email is required");
    const user = await User.findOne({ email });
    if (!user || user.emailVerified) {
      return res.status(200).json({ success: true, message: "If the account needs verification, a code has been sent." });
    }
    const otp = generateOtp();
    user.emailOtp = hashValue(otp);
    user.emailOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();
    await sendEmail(
      user.email,
      "DineFlow email verification",
      "<p>Your DineFlow verification code is <strong>" + otp + "</strong>.</p><p>This code expires in 10 minutes.</p>"
    );
    res.status(200).json({ success: true, message: "A verification code has been sent to your email." });
  } catch (error) { next(error); }
};

const verifyOtp = async (req, res, next) => {
  try {
    const email = normalizeEmail(String(req.body.email || ""));
    const otp = String(req.body.otp || "").trim();
    if (!email || !/^\d{6}$/.test(otp)) throw httpError(400, "A valid email and 6-digit OTP are required");
    const user = await User.findOne({ email }).select("+emailOtp +emailOtpExpires");
    if (!user || !user.emailOtp || !user.emailOtpExpires) throw httpError(400, "Invalid or expired verification code");
    if (user.emailOtpExpires.getTime() <= Date.now()) throw httpError(400, "Verification code has expired");
    const suppliedHash = Buffer.from(hashValue(otp));
    const storedHash = Buffer.from(user.emailOtp);
    if (suppliedHash.length !== storedHash.length || !crypto.timingSafeEqual(suppliedHash, storedHash)) {
      throw httpError(400, "Invalid or expired verification code");
    }
    user.emailVerified = true;
    user.emailOtp = undefined;
    user.emailOtpExpires = undefined;
    await user.save();
    res.status(200).json({ success: true, message: "Email verified successfully" });
  } catch (error) { next(error); }
};

const forgotPassword = async (req, res, next) => {
  try {
    const email = normalizeEmail(String(req.body.email || ""));
    if (!email) throw httpError(400, "Email is required");
    const user = await User.findOne({ email });
    if (user) {
      const resetToken = crypto.randomBytes(32).toString("hex");
      user.resetPasswordToken = hashValue(resetToken);
      user.resetPasswordExpiry = new Date(Date.now() + 10 * 60 * 1000);
      await user.save();
      const clientUrl = (process.env.CLIENT_URL || "http://localhost:5173").replace(/\/$/, "");
      const resetUrl = clientUrl + "/reset-password/" + resetToken;
      await sendEmail(
        user.email,
        "DineFlow password reset",
        '<p>We received a request to reset your password.</p><p><a href="' + resetUrl + '">Reset your password</a></p><p>This link expires in 10 minutes. If you did not request this, ignore this email.</p>' 
      );
    }
    res.status(200).json({
      success: true,
      message: "If an account exists for that email, a password reset link has been sent.",
    });
  } catch (error) { next(error); }
};

const resetPassword = async (req, res, next) => {
  try {
    const token = String(req.params.token || req.body.token || "").trim();
    const newPassword = String(req.body.newPassword || "");
    if (!token || !newPassword) throw httpError(400, "Reset token and new password are required");
    if (newPassword.length < 8) throw httpError(400, "Password must be at least 8 characters long");
    const user = await User.findOne({ resetPasswordToken: hashValue(token) })
      .select("+resetPasswordToken +resetPasswordExpiry +tokenVersion");
    if (!user || !user.resetPasswordExpiry || user.resetPasswordExpiry.getTime() <= Date.now()) {
      throw httpError(400, "Invalid or expired password reset link");
    }
    user.password = await bcrypt.hash(newPassword, 12);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiry = undefined;
    user.tokenVersion = (user.tokenVersion || 0) + 1;
    await user.save();
    res.status(200).json({ success: true, message: "Password reset successfully. Please log in again." });
  } catch (error) { next(error); }
};

const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) throw httpError(404, "User not found");
    res.status(200).json({ success: true, user: safeUser(user) });
  } catch (error) { next(error); }
};

const logout = async (req, res, next) => {
  try {
    req.user.tokenVersion = (req.user.tokenVersion || 0) + 1;
    await req.user.save();
    res.status(200).json({ success: true, message: "Logged out successfully" });
  } catch (error) { next(error); }
};

export { signup, login, verifyEmail, verifyOtp, forgotPassword, resetPassword, getMe, logout };
