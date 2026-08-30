import { useState } from "react";

interface Author {
  id: string;
  name: string;
  sport: string;
  city: string;
}
interface Post {
  id: string;
  content: string;
  created_at: string;
  updated_at: string | null;
  author: Author;
}

export default function PostCard({
  post,
  currentUserId,
  onDelete,
  onUpdate,
}: {
  post: Post;
  currentUserId: string;
  onDelete: (id: string) => void;
  onUpdate: (id: string, content: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(post.content);
  const isOwner = post.author?.id === currentUserId;
  const initials = post.author?.name?.charAt(0)?.toUpperCase() || "?";

  function save() {
    if (!draft.trim()) return;
    onUpdate(post.id, draft.trim());
    setEditing(false);
  }

  return (
    <div className="post">
      <div className="avatar">{initials}</div>
      <div className="post-body">
        <div className="post-author">{post.author?.name || "Atleta"}</div>
        <div className="post-meta">
          {post.author?.sport ? `${post.author.sport} · ` : ""}
          {new Date(post.created_at).toLocaleString("pt-BR")}
          {post.updated_at ? " · editado" : ""}
        </div>

        {editing ? (
          <div style={{ marginTop: 8 }}>
            <textarea value={draft} onChange={(e) => setDraft(e.target.value)} />
            <div className="post-actions">
              <button onClick={save}>Salvar</button>
              <button onClick={() => setEditing(false)}>Cancelar</button>
            </div>
          </div>
        ) : (
          <div className="post-content">{post.content}</div>
        )}

        {isOwner && !editing && (
          <div className="post-actions">
            <button onClick={() => setEditing(true)}>Editar</button>
            <button onClick={() => onDelete(post.id)}>Excluir</button>
          </div>
        )}
      </div>
    </div>
  );
}
