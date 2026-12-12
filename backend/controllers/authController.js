import User from "../models/user.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import sendEmail from "../utils/sendEmail.js";
import generateOtp from "../utils/generateOtp.js";

// Signup Controller
const signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      throw new Error("Please provide all required fields");
    }

    if (password.length < 6) {
      throw new Error("Password must be at least 6 characters long");
    }

    const alreadyExists = await User.findOne({ email });

    if (alreadyExists) {
      throw new Error("User with this email already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = new User({ username, email, password: hashedPassword });
    await newUser.save();

    const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.status(201).json({
      success: true,
      message: "User created successfully",
      token,
    });
  } catch (error) {
    next(error);
  }
};

// Login Controller
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new Error("Please provide all required fields");
    }

    const user = await User.findOne({ email });

    if (!user) {
      throw new Error("Invalid email or password");
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      throw new Error("Invalid email or password");
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.status(200).json({ success: true, message: "Login successful", token });
  } catch (error) {
    next(error);
  }
};

// Verify Email Controller
const verifyEmail = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      throw new Error("Please provide an email");
    }

    const otp = generateOtp();

    const otpExpires = Date.now() + 600000; // OTP expires in 10 minutes

    await User.findOneAndUpdate(
      { email },
      { emailOtp: otp, emailOtpExpires: otpExpires },
      { new: true }
    );

    await sendEmail(email, "Email Verification", `Your OTP is: ${otp}`);

    res.status(200).json({
      success: true,
      message: `A 6-digit OTP has been sent to ${email} for verification`,
    });
  } catch (error) {
    next(error);
  }
};

// Verify OTP Controller
const verifyOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      throw new Error("Please provide both email and OTP");
    }

    const user = await User.findOne({ email });

    if (!user) {
      throw new Error("Invalid email or OTP");
    }

    if (user.emailOtp !== otp) {
      throw new Error("Invalid OTP");
    }

    if (user.emailOtpExpires < Date.now()) {
      throw new Error("OTP has expired");
    }

    // Update user's email verification status
    await User.findOneAndUpdate(
      { email },
      { emailVerified: true, emailOtp: null, emailOtpExpires: null },
    );

    res.status(200).json({
      success: true,
      message: "Email verified successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Forgot Password Controller
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      throw new Error("Please provide an email");
    }

    const user = await User.findOne({ email });

    if (!user) {
      throw new Error("User not found");
    }

    const resetToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "10m",
    });

    const resetExpiry = Date.now() + 600000; // Token expires in 10 minutes

    await User.findOneAndUpdate(
      { email },
      { resetPasswordToken: resetToken, resetPasswordExpiry: resetExpiry }
    );

    await sendEmail(email, "Password Reset", `Click the link to reset your password: ${process.env.CLIENT_URL}/reset-password/${resetToken}`);

    res.status(200).json({
      success: true,
      message: "A password reset link has been sent to your email",
    });
  } catch (error) {
    next(error);
  }
};

// Reset Password Controller
const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      throw new Error("Please provide both token and new password");
    }

    const user = await User.findOne({ resetPasswordToken: token });

    if (!user) {
      throw new Error("Invalid or expired token");
    }

    if (user.resetPasswordExpiry < Date.now()) {
      throw new Error("Token has expired");
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await User.findOneAndUpdate(
      { resetPasswordToken: token },
      { password: hashedPassword, resetPasswordToken: null, resetPasswordExpiry: null }
    );

    res.status(200).json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Get Me Controller
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// Logout Controller
const logout = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
};

export { signup, login, verifyEmail, verifyOtp, forgotPassword, resetPassword, getMe, logout };