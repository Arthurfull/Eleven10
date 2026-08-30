import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, clearToken } from "../api";
import PostCard from "../components/PostCard";

export default function Profile({ user, onUserUpdate }: { user: any; onUserUpdate: (u: any) => void }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user.name, sport: user.sport, bio: user.bio, city: user.city });
  const [posts, setPosts] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    api.listPosts(user.id).then(setPosts).catch(() => {});
  }, [user.id]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const updated = await api.updateMe(form);
      onUserUpdate(updated);
      setEditing(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    if (!confirm("Tem certeza? Isso vai excluir sua conta e todos os seus posts permanentemente.")) return;
    await api.deleteMe();
    clearToken();
    navigate("/login");
  }

  async function handleDeletePost(id: string) {
    if (!confirm("Excluir este post?")) return;
    await api.deletePost(id);
    setPosts(posts.filter((p) => p.id !== id));
  }

  async function handleUpdatePost(id: string, content: string) {
    const updated = await api.updatePost(id, content);
    setPosts(posts.map((p) => (p.id === id ? updated : p)));
  }

  const initials = user.name?.charAt(0)?.toUpperCase() || "?";

  return (
    <div>
      <div className="profile-header">
        <div className="avatar">{initials}</div>
        <div>
          <h1>{user.name}</h1>
          {user.sport && <span className="tag">{user.sport}</span>}
          {user.city && <span className="muted" style={{ marginLeft: 10, fontSize: 13.5 }}>{user.city}</span>}
        </div>
      </div>

      <div className="card">
        {!editing ? (
          <>
            <p style={{ fontSize: 14.5, lineHeight: 1.6 }}>{user.bio || "Nenhuma bio ainda."}</p>
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button className="btn-ghost" onClick={() => setEditing(true)}>Editar perfil</button>
              <button className="btn-ghost btn-danger" onClick={handleDeleteAccount}>Excluir conta</button>
            </div>
          </>
        ) : (
          <form onSubmit={save}>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nome" />
            <input value={form.sport} onChange={(e) => setForm({ ...form, sport: e.target.value })} placeholder="Modalidade" />
            <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Cidade" />
            <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Sua bio" />
            {error && <div className="error-msg">{error}</div>}
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn-primary" disabled={saving}>{saving ? "Salvando..." : "Salvar"}</button>
              <button type="button" className="btn-ghost" onClick={() => setEditing(false)}>Cancelar</button>
            </div>
          </form>
        )}
      </div>

      <h2 className="section-title">Seus posts</h2>
      <div className="card">
        {posts.length === 0 && <div className="empty-state">Você ainda não publicou nada.</div>}
        {posts.map((p) => (
          <PostCard key={p.id} post={p} currentUserId={user.id} onDelete={handleDeletePost} onUpdate={handleUpdatePost} />
        ))}
      </div>
    </div>
  );
}
