import { Router, Response } from "express";
import { v4 as uuid } from "uuid";
import { db } from "../db";
import { requireAuth } from "../middleware/auth";
import { AuthRequest, ConnectionRow } from "../types";

const router = Router();

function withUsers(c: ConnectionRow) {
  const requester = db.prepare("SELECT id, name, sport, city FROM users WHERE id = ?").get(c.requester_id);
  const target = db.prepare("SELECT id, name, sport, city FROM users WHERE id = ?").get(c.target_id);
  return { ...c, requester, target };
}

// GET /api/connections -> todas as conexões (pendentes e aceitas) do usuário logado
router.get("/", requireAuth, (req: AuthRequest, res: Response) => {
  const rows = db
    .prepare("SELECT * FROM connections WHERE requester_id = ? OR target_id = ? ORDER BY created_at DESC")
    .all(req.userId, req.userId) as ConnectionRow[];
  res.json(rows.map(withUsers));
});

// POST /api/connections -> solicitar conexão com { target_id }
router.post("/", requireAuth, (req: AuthRequest, res: Response) => {
  const { target_id } = req.body || {};
  if (!target_id) return res.status(400).json({ error: "target_id é obrigatório." });
  if (target_id === req.userId) return res.status(400).json({ error: "Você não pode se conectar consigo mesmo." });

  const targetUser = db.prepare("SELECT id FROM users WHERE id = ?").get(target_id);
  if (!targetUser) return res.status(404).json({ error: "Usuário-alvo não encontrado." });

  const existing = db
    .prepare(
      "SELECT * FROM connections WHERE (requester_id = ? AND target_id = ?) OR (requester_id = ? AND target_id = ?)"
    )
    .get(req.userId, target_id, target_id, req.userId);
  if (existing) return res.status(409).json({ error: "Já existe uma conexão ou solicitação com esse usuário." });

  const id = uuid();
  db.prepare("INSERT INTO connections (id, requester_id, target_id, status) VALUES (?, ?, ?, 'pending')").run(
    id,
    req.userId,
    target_id
  );
  const conn = db.prepare("SELECT * FROM connections WHERE id = ?").get(id) as ConnectionRow;
  res.status(201).json(withUsers(conn));
});

// PUT /api/connections/:id -> aceitar solicitação (somente quem recebeu o pedido)
router.put("/:id", requireAuth, (req: AuthRequest, res: Response) => {
  const conn = db.prepare("SELECT * FROM connections WHERE id = ?").get(req.params.id) as ConnectionRow | undefined;
  if (!conn) return res.status(404).json({ error: "Conexão não encontrada." });
  if (conn.target_id !== req.userId) {
    return res.status(403).json({ error: "Só quem recebeu o pedido pode aceitá-lo." });
  }
  db.prepare("UPDATE connections SET status = 'accepted' WHERE id = ?").run(req.params.id);
  const updated = db.prepare("SELECT * FROM connections WHERE id = ?").get(req.params.id) as ConnectionRow;
  res.json(withUsers(updated));
});

// DELETE /api/connections/:id -> remover/cancelar/recusar conexão (qualquer um dos dois lados)
router.delete("/:id", requireAuth, (req: AuthRequest, res: Response) => {
  const conn = db.prepare("SELECT * FROM connections WHERE id = ?").get(req.params.id) as ConnectionRow | undefined;
  if (!conn) return res.status(404).json({ error: "Conexão não encontrada." });
  if (conn.requester_id !== req.userId && conn.target_id !== req.userId) {
    return res.status(403).json({ error: "Você não faz parte dessa conexão." });
  }
  db.prepare("DELETE FROM connections WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

export default router;
