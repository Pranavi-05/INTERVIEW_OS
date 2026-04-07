import express from "express";
import bcrypt from "bcryptjs";
import { query } from "../db/pool.js";
import { requireAuth, signToken } from "../middleware/auth.js";
import { asyncHandler, badRequest } from "../utils/http.js";

export const authRouter = express.Router();

authRouter.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return badRequest(res, "Name, email, and password are required.");
    }

    const existing = await query("SELECT id FROM users WHERE email = $1", [email.toLowerCase()]);
    if (existing.rows[0]) {
      return badRequest(res, "Email is already registered.");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const { rows } = await query(
      `
        INSERT INTO users (name, email, password_hash)
        VALUES ($1, $2, $3)
        RETURNING id, name, email, target_start_date
      `,
      [name, email.toLowerCase(), passwordHash]
    );

    const token = signToken(rows[0]);
    return res.status(201).json({ token, user: rows[0] });
  })
);

authRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return badRequest(res, "Email and password are required.");
    }

    const { rows } = await query(
      "SELECT id, name, email, password_hash, target_start_date FROM users WHERE email = $1",
      [email.toLowerCase()]
    );

    const user = rows[0];
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const token = signToken(user);
    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        target_start_date: user.target_start_date
      }
    });
  })
);

authRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: req.user });
  })
);
