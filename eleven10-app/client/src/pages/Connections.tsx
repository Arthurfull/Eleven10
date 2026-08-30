import { useEffect, useState } from "react";
import { api } from "../api";

export default function Connections({ currentUserId }: { currentUserId: string }) {
  const [users, setUsers] = useState<any[]>([]);
  const [connections, setConnections] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  async function loadAll() {
    try {
      const [u, c] = await Promise.all([api.listUsers(search), api.listConnections()]);
      setUsers(u);
      setConnections(c);
    } catch (err: any) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  function connectionWith(userId: string) {
    return connections.find((c) => c.requester_id === userId || c.target_id === userId);
  }

  async function sendRequest(targetId: string) {
    try {
      const conn = await api.requestConnection(targetId);
      setConnections([conn, ...connections]);
    } catch (err: any) {
      setError(err.message);
    }
  }

  async function accept(id: string) {
    const updated = await api.acceptConnection(id);
    setConnections(connections.map((c) => (c.id === id ? updated : c)));
  }

  async function remove(id: string) {
    await api.removeConnection(id);
    setConnections(connections.filter((c) => c.id !== id));
  }

  const pendingReceived = connections.filter((c) => c.status === "pending" && c.target_id === currentUserId);

  return (
    <div>
      {pendingReceived.length > 0 && (
        <>
          <h2 className="section-title">Solicitações recebidas</h2>
          <div className="card">
            {pendingReceived.map((c) => (
              <div className="user-row" key={c.id}>
                <div className="user-info">
                  <div className="avatar" style={{ width: 34, height: 34, fontSize: 14 }}>
                    {c.requester.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <b>{c.requester.name}</b>
                    <span>{c.requester.sport || "Atleta"} · {c.requester.city}</span>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn-ghost" onClick={() => accept(c.id)}>Aceitar</button>
                  <button className="btn-ghost btn-danger" onClick={() => remove(c.id)}>Recusar</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <h2 className="section-title">Encontre atletas</h2>
      <div className="card">
        <input
          placeholder="Buscar por nome, modalidade ou cidade..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ marginBottom: 6 }}
        />
      </div>

      {error && <div className="error-msg" style={{ marginBottom: 12 }}>{error}</div>}

      <div className="card">
        {users.length === 0 && <div className="empty-state">Nenhum atleta encontrado.</div>}
        {users.map((u) => {
          const conn = connectionWith(u.id);
          return (
            <div className="user-row" key={u.id}>
              <div className="user-info">
                <div className="avatar" style={{ width: 34, height: 34, fontSize: 14 }}>
                  {u.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <b>{u.name}</b>
                  <span>{u.sport || "Atleta"} · {u.city || "—"}</span>
                </div>
              </div>
              {!conn && (
                <button className="btn-ghost" onClick={() => sendRequest(u.id)}>Conectar</button>
              )}
              {conn && conn.status === "pending" && conn.requester_id === currentUserId && (
                <span className="status-pill">Pendente</span>
              )}
              {conn && conn.status === "pending" && conn.target_id === currentUserId && (
                <button className="btn-ghost" onClick={() => accept(conn.id)}>Aceitar</button>
              )}
              {conn && conn.status === "accepted" && <span className="status-pill accepted">Conectado</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
