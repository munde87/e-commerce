import { User } from "../models/usermodel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { verifyemail } from "../emailverify/verifyemail.js";
import { Session } from "../models/sessionmodel.js";
import { sendotpmail } from "../emailverify/sendotpmail.js";



// Extract functions from default import
const verify = jwt.verify;
const sign = jwt.sign;

export const register = async (req, res) => {
    try {
        const { firstname, lastname, email, password } = req.body;

        if (!firstname || !lastname || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            firstname,
            lastname,
            email,
            password: hashedPassword
        });

        const token = sign(
            { id: newUser._id },
            process.env.JWT_SECRET,
            { expiresIn: "30m" }
        );

        verifyemail(token, email);

        newUser.token = token;
        await newUser.save();

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: newUser
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error registering user",
            error: error.message
        });
    }
};

export const verifyUser = async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Authorization header missing or malformed"
            });
        }

        const token = authHeader.split(" ")[1];
        let decoded;

        try {
            decoded = verify(token, process.env.JWT_SECRET);
        } catch (err) {
            if (err.name === "TokenExpiredError") {
                return res.status(401).json({
                    success: false,
                    message: "Token has expired"
                });
            }
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token"
            });
        }

        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        user.token = null;
        user.isverified = true;
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Email verified successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};


export const reverifyEmail = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.isverified) {
            return res.status(400).json({
                success: false,
                message: "User already verified"
            });
        }

        // Generate a new token valid for 30 minutes
        const token = sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "30m" }
        );

        user.token = token;
        await user.save();

        // Send verification email
        verifyemail(token, email);

        return res.status(200).json({
            success: true,
            message: "Verification email resent successfully",
            token: user.token
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Find user
        const existingUser = await User.findOne({ email });
        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Compare password
        const isPasswordValid = await bcrypt.compare(password, existingUser.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid password"
            });
        }

        // Email verification check (FIXED)
        if (!existingUser.isverified) {
            return res.status(401).json({
                success: false,
                message: "Email not verified, please verify your email"
            });
        }

        // Generate tokens
        const accessToken = sign(
            { id: existingUser._id },
            process.env.JWT_SECRET,
            { expiresIn: "10d" }
        );

        const refreshToken = sign(
            { id: existingUser._id },
            process.env.REFRESH_JWT_SECRET,
            { expiresIn: "30d" }
        );

        // Update login status
        existingUser.isLoggedIn = true;
        await existingUser.save();

        // Delete old session if exists
        await Session.deleteOne({ userId: existingUser._id });

        // Create new session
        await Session.create({ userId: existingUser._id });

        // Success response
        return res.status(200).json({
            success: true,
            message: "User logged in successfully, welcome back!",
            accessToken,
            refreshToken,
            user: existingUser
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error logging in user",
            error: error.message
        });
    }
};

export const logout = async (req, res) => {
    try {
        const userId = req.userId;

        if (!userId) {
            return res.status(400).json({
                success: false,
                message: "User ID not found in request"
            });
        }

        await User.findByIdAndUpdate(userId, {
            isLoggedIn: false,
            token: null
        });

        return res.status(200).json({
            success: true,
            message: "Logout successful"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error logging out user",
            error: error.message
        });
    }
};


export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User with this email does not exist"
            });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 min

        user.otp = otp;           // optional: hash OTP for security
        user.otpexpiry = otpExpiry;

        await user.save();

        await sendotpmail(otp, email); // make sure this returns a promise

        return res.status(200).json({
            success: true,
            message: "OTP sent to email successfully"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error processing forgot password",
            error: error.message
        });
    }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required, please provide both"
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User with this email does not exist, please check the email"
      });
    }

    if (!user.otp || !user.otpexpiry) {
      return res.status(400).json({
        success: false,
        message: "No OTP request found, please request a new OTP"
      });
    }

    if (user.otpexpiry < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "OTP has expired, please request a new OTP"
      });
    }

    if (otp !== user.otp) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP, please check and try again"
      });
    }

    // OTP verified
    user.otp = null;
    user.otpexpiry = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully, you can now reset your password"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error verifying OTP, try again",
      error: error.message
    });
  }
};


export const changePassword = async (req, res) => {
  try {
    const { email, newpassword, confirmnewpassword } = req.body;

    if (!email || !newpassword || !confirmnewpassword) {
      return res.status(400).json({
        success: false,
        message: "Email and both password fields are required"
      });
    }

    if (newpassword !== confirmnewpassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match, please re-enter"
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User with this email does not exist"
      });
    }

    const hashedPassword = await bcrypt.hash(newpassword, 10);
    user.password = hashedPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully, thank you!"
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error changing password, try again",
      error: error.message
    });
  }
};


export const allusers = async (req, res) => {
    try {
        const users = await User.find().select("-password"); // hides password field

        return res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error fetching users",
            error: error.message
        });
    }
};


export const getuser = async (req, res) => {
    try {
        const userId = req.params;
        const user = await User.findById(userId).select("-password -otp -otpexpiry -token");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found,sorry!"
            });
        }
        res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        return res.status(500).json({
            success: false, 
            message: "Error fetching user",
            error: error.message
        });
    }
};






