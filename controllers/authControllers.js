import bcrypt from "bcryptjs";
import User from "../db/models/user.js";
import { registerSchema } from "../schemas/authSchemas.js";
import jwt from "jsonwebtoken";
import { loginSchema } from "../schemas/authSchemas.js";
import gravatar from "gravatar";
import path from "path"; 
import fs from "fs/promises";
import nodemailer from "nodemailer";
import { nanoid } from "nanoid";


const transporter = nodemailer.createTransport({
  host: "smtp.ukr.net",
  port: 465,
  secure: true,
  auth: {
    user: process.env.UKRNET_EMAIL,
    pass: process.env.UKRNET_PASSWORD,
  },
});

export const register = async (req, res) => {
  try {
    const { error } = registerSchema.validate(req.body);

    if (error) {
      return res.status(400).json({ message: error.message });
    }

    const { email, password } = req.body;
    const avatarURL = gravatar.url(email, { s: "250", d: "retro" }, true);

    const existingUser = await User.findOne({ where: { email } });

    if (existingUser) {
      return res.status(409).json({ message: "Email in use" });
    }

    const hashPassword = await bcrypt.hash(password, 10);

    const verificationToken = nanoid();

    const user = await User.create({
      email,
      password: hashPassword,
      avatarURL,
      verificationToken,
    });

    const verifyUrl = `${process.env.BASE_URL}/auth/verify/${verificationToken}`;

    await transporter.sendMail({
      from: process.env.UKRNET_EMAIL,
      to: email,
      subject: "Verify your email",
      html: `<h2>Email verification</h2>
             <p>Click the link below:</p>
             <a href="${verifyUrl}">${verifyUrl}</a>`,
    });

    res.status(201).json({
      user: {
        email: user.email,
        subscription: user.subscription,
      },
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { error } = loginSchema.validate(req.body);

    if (error) {
      return res.status(400).json({ message: error.message });
    }

    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(401).json({ message: "Email or password is wrong" });
    }

    if (!user.verify) {
      return res.status(401).json({
        message: "Email not verified",
      });
    }

    const passwordCompare = await bcrypt.compare(password, user.password);

    if (!passwordCompare) {
      return res.status(401).json({ message: "Email or password is wrong" });
    }

    const payload = {
      id: user.id,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "23h",
    });

    await user.update({ token });

    res.json({
      token,
      user: {
        email: user.email,
        subscription: user.subscription,
      },
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
export const logout = async (req, res) => {
  try {
    const user = await req.user;
    if (!user) {
      return res.status(401).json({ message: "Not authorized" });
    }

    user.token = null;
    await user.save();

    res.status(204).send(); 
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(401).json({ message: "Not authorized" });
    }

    res.status(200).json({
      email: user.email,
      subscription: user.subscription,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateAvatar = async (req, res) => {
  try {
    const { file } = req;
    if (!file) {
      return res.status(400).json({ message: "File not uploaded" });
    }

    const avatarsDir = path.join(process.cwd(), "public", "avatars");
    await fs.mkdir(avatarsDir, { recursive: true });

    const ext = path.extname(file.originalname);
    const newFilename = `${req.user.id}-${Date.now()}${ext}`;
    const finalPath = path.join(avatarsDir, newFilename);

    await fs.rename(file.path, finalPath);

    const avatarURL = `/avatars/${newFilename}`;
    req.user.avatarURL = avatarURL;
    await req.user.save();

    res.status(200).json({ avatarURL });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const verifyEmail = async (req, res, next) => {
  try {
    const { verificationToken } = req.params;
    const user = await User.findOne({ where: { verificationToken } });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.verify = true;
    user.verificationToken = null;
    await user.save();

    res.status(200).json({ message: "Verification successful" });
  } catch (err) {
    next(err);
  }
};
export const resendVerificationEmail = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "missing required field email" });

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: "User not found" });
    if (user.verify) return res.status(400).json({ message: "Verification has already been passed" });

    const verifyUrl = `http://localhost:3000/api/auth/verify/${user.verificationToken}`;
    await transporter.sendMail({
      from: process.env.UKRNET_EMAIL,
      to: email,
      subject: "Email Verification",
      html: `<a href="${verifyUrl}">Click to verify your email</a>`,
    });

    res.status(200).json({ message: "Verification email sent" });
  } catch (err) {
    next(err);
  }
};