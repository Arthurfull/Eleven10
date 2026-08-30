import { Router, Response } from "express";
import { db } from "../db";
import { requireAuth } from "../middleware/auth";
import { AuthRequest, UserRow } from "../types";

const router = Router();

function publicUser(u: UserRow) {
  const { password_hash, ...rest } = u;
  return rest;
}

// GET /api/users?search=texto  -> lista/busca atletas (para a página de conexões)
router.get("/", requireAuth, (req: AuthRequest, res: Response) => {
  const search = String(req.query.search || "").trim();
  let rows: UserRow[];
  if (search) {
    const like = `%${search}%`;
    rows = db
      .prepare("SELECT * FROM users WHERE name LIKE ? OR sport LIKE ? OR city LIKE ? ORDER BY created_at DESC")
      .all(like, like, like) as UserRow[];
  } else {
    rows = db.prepare("SELECT * FROM users ORDER BY created_at DESC").all() as UserRow[];
  }
  res.json(rows.filter((u) => u.id !== req.userId).map(publicUser));
});

// GET /api/users/me -> perfil do usuário logado
router.get("/me", requireAuth, (req: AuthRequest, res: Response) => {
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.userId) as UserRow | undefined;
  if (!user) return res.status(404).json({ error: "Usuário não encontrado." });
  res.json(publicUser(user));
});

// GET /api/users/:id -> perfil público de um atleta
router.get("/:id", requireAuth, (req: AuthRequest, res: Response) => {
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id) as UserRow | undefined;
  if (!user) return res.status(404).json({ error: "Usuário não encontrado." });
  res.json(publicUser(user));
});

// PUT /api/users/me -> atualizar o próprio perfil
router.put("/me", requireAuth, (req: AuthRequest, res: Response) => {
  const { name, sport, bio, city } = req.body || {};
  const current = db.prepare("SELECT * FROM users WHERE id = ?").get(req.userId) as UserRow | undefined;
  if (!current) return res.status(404).json({ error: "Usuário não encontrado." });

  db.prepare(
    `UPDATE users SET name = ?, sport = ?, bio = ?, city = ? WHERE id = ?`
  ).run(
    name ?? current.name,
    sport ?? current.sport,
    bio ?? current.bio,
    city ?? current.city,
    req.userId
  );

  const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(req.userId) as UserRow;
  res.json(publicUser(updated));
});

// DELETE /api/users/me -> excluir a própria conta
router.delete("/me", requireAuth, (req: AuthRequest, res: Response) => {
  db.prepare("DELETE FROM users WHERE id = ?").run(req.userId);
  res.status(204).send();
});

export default router;
