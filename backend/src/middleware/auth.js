import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { query } from "../db/pool.js";

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Authentication required." });
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const { rows } = await query(
      "SELECT id, name, email, target_start_date FROM users WHERE id = $1",
      [payload.sub]
    );

    if (!rows[0]) {
      return res.status(401).json({ message: "User not found." });
    }

    req.user = rows[0];
    return next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token." });
  }
}

export function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, env.jwtSecret, { expiresIn: "7d" });
}
