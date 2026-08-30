import { Router, Response } from "express";
import { v4 as uuid } from "uuid";
import { db } from "../db";
import { requireAuth } from "../middleware/auth";
import { AuthRequest, PostRow } from "../types";

const router = Router();

function withAuthor(post: PostRow) {
  const author = db
    .prepare("SELECT id, name, sport, city FROM users WHERE id = ?")
    .get(post.user_id);
  return { ...post, author };
}

// GET /api/posts?user_id=xxx -> feed geral, ou posts de um usuário específico
router.get("/", requireAuth, (req: AuthRequest, res: Response) => {
  const userId = req.query.user_id as string | undefined;
  let rows: PostRow[];
  if (userId) {
    rows = db
      .prepare("SELECT * FROM posts WHERE user_id = ? ORDER BY created_at DESC")
      .all(userId) as PostRow[];
  } else {
    rows = db.prepare("SELECT * FROM posts ORDER BY created_at DESC LIMIT 100").all() as PostRow[];
  }
  res.json(rows.map(withAuthor));
});

// POST /api/posts -> criar post
router.post("/", requireAuth, (req: AuthRequest, res: Response) => {
  const { content } = req.body || {};
  if (!content || !String(content).trim()) {
    return res.status(400).json({ error: "O post não pode estar vazio." });
  }
  const id = uuid();
  db.prepare("INSERT INTO posts (id, user_id, content) VALUES (?, ?, ?)").run(
    id,
    req.userId,
    String(content).trim()
  );
  const post = db.prepare("SELECT * FROM posts WHERE id = ?").get(id) as PostRow;
  res.status(201).json(withAuthor(post));
});

// PUT /api/posts/:id -> editar post (somente autor)
router.put("/:id", requireAuth, (req: AuthRequest, res: Response) => {
  const post = db.prepare("SELECT * FROM posts WHERE id = ?").get(req.params.id) as PostRow | undefined;
  if (!post) return res.status(404).json({ error: "Post não encontrado." });
  if (post.user_id !== req.userId) return res.status(403).json({ error: "Você só pode editar seus próprios posts." });

  const { content } = req.body || {};
  if (!content || !String(content).trim()) {
    return res.status(400).json({ error: "O post não pode estar vazio." });
  }

  db.prepare("UPDATE posts SET content = ?, updated_at = datetime('now') WHERE id = ?").run(
    String(content).trim(),
    req.params.id
  );
  const updated = db.prepare("SELECT * FROM posts WHERE id = ?").get(req.params.id) as PostRow;
  res.json(withAuthor(updated));
});

// DELETE /api/posts/:id -> excluir post (somente autor)
router.delete("/:id", requireAuth, (req: AuthRequest, res: Response) => {
  const post = db.prepare("SELECT * FROM posts WHERE id = ?").get(req.params.id) as PostRow | undefined;
  if (!post) return res.status(404).json({ error: "Post não encontrado." });
  if (post.user_id !== req.userId) return res.status(403).json({ error: "Você só pode excluir seus próprios posts." });

  db.prepare("DELETE FROM posts WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

export default router;
