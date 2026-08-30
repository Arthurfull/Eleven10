import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4 as uuid } from "uuid";
import { db } from "../db";
import { UserRow } from "../types";
import { JWT_SECRET } from "../middleware/auth";

const router = Router();

function publicUser(u: UserRow) {
  const { password_hash, ...rest } = u;
  return rest;
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
  const { name, email, password, sport, bio, city } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Nome, e-mail e senha são obrigatórios." });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ error: "A senha precisa ter pelo menos 6 caracteres." });
  }

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    return res.status(409).json({ error: "Já existe uma conta com esse e-mail." });
  }

  const id = uuid();
  const password_hash = await bcrypt.hash(password, 10);

  db.prepare(
    `INSERT INTO users (id, name, email, password_hash, sport, bio, city)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, name, email, password_hash, sport || "", bio || "", city || "");

  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as UserRow;
  const token = jwt.sign({ userId: id }, JWT_SECRET, { expiresIn: "7d" });

  res.status(201).json({ token, user: publicUser(user) });
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: "E-mail e senha são obrigatórios." });
  }

  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as UserRow | undefined;
  if (!user) {
    return res.status(401).json({ error: "E-mail ou senha inválidos." });
  }

  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) {
    return res.status(401).json({ error: "E-mail ou senha inválidos." });
  }

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, user: publicUser(user) });
});

export default router;
