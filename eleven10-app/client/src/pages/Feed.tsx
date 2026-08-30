import { useEffect, useState } from "react";
import { api } from "../api";
import PostCard from "../components/PostCard";

export default function Feed({ currentUserId }: { currentUserId: string }) {
  const [posts, setPosts] = useState<any[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [posting, setPosting] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const data = await api.listPosts();
      setPosts(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handlePost(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setPosting(true);
    try {
      const newPost = await api.createPost(content.trim());
      setPosts([newPost, ...posts]);
      setContent("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setPosting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir este post?")) return;
    await api.deletePost(id);
    setPosts(posts.filter((p) => p.id !== id));
  }

  async function handleUpdate(id: string, newContent: string) {
    const updated = await api.updatePost(id, newContent);
    setPosts(posts.map((p) => (p.id === id ? updated : p)));
  }

  return (
    <div>
      <div className="card post-composer">
        <form onSubmit={handlePost}>
          <textarea
            placeholder="Compartilhe um treino, resultado ou conquista..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <button className="btn-primary" style={{ alignSelf: "flex-end" }} disabled={posting}>
            {posting ? "Publicando..." : "Publicar"}
          </button>
        </form>
      </div>

      {error && <div className="error-msg" style={{ marginBottom: 12 }}>{error}</div>}

      <div className="card">
        {loading && <div className="empty-state">Carregando feed...</div>}
        {!loading && posts.length === 0 && <div className="empty-state">Ainda não há posts. Seja o primeiro a compartilhar!</div>}
        {posts.map((p) => (
          <PostCard key={p.id} post={p} currentUserId={currentUserId} onDelete={handleDelete} onUpdate={handleUpdate} />
        ))}
      </div>
    </div>
  );
}
