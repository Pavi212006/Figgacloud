import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

function issueToken(user) {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not configured.");
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: "2d" });
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, role = "customer", staffInviteCode } = req.body;
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (typeof name !== "string" || !name.trim() || name.trim().length > 80 ||
        !normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
        typeof password !== "string" || password.length < 8) {
      return res.status(400).json({ message: "Enter a valid name, email and password (at least 8 characters)." });
    }

    // Public registration must never allow an account to self-assign administrator privileges.
    if (role === "admin") {
      return res.status(403).json({ message: "Administrator accounts must be provisioned by the system owner." });
    }
    if (!["customer", "staff"].includes(role)) {
      return res.status(400).json({ message: "Invalid account type." });
    }
    if (role === "staff" && (!process.env.STAFF_INVITE_CODE || staffInviteCode !== process.env.STAFF_INVITE_CODE)) {
      return res.status(403).json({ message: "A valid staff invitation code is required." });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: await bcrypt.hash(password, 12),
      role
    });
    return res.status(201).json({ token: issueToken(user), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "Email already registered." });
    return next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }
    return res.json({ token: issueToken(user), user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.get("/me", requireAuth, (req, res) => res.json({ user: req.user }));

export default router;
