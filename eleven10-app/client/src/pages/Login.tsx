import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api, saveToken } from "../api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.login({ email, password });
      saveToken(data.token);
      navigate("/feed");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <h1>
        eleven<span style={{ color: "var(--green-3)" }}>10</span>
      </h1>
      <p className="sub">Entre e continue sua trajetória.</p>
      <form onSubmit={handleSubmit}>
        <input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <div className="error-msg">{error}</div>}
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? "Entrando..." : "Conectar-se"}
        </button>
      </form>
      <p className="muted" style={{ marginTop: 18, fontSize: 14 }}>
        Não tem conta? <Link className="link-inline" to="/register">Cadastre-se</Link>
      </p>
    </div>
  );
}
