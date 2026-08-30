import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api, saveToken } from "../api";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sport, setSport] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.register({ name, email, password, sport, city });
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
      <h1>Criar conta</h1>
      <p className="sub">Junte-se à comunidade eleven10.</p>
      <form onSubmit={handleSubmit}>
        <input placeholder="Nome completo" value={name} onChange={(e) => setName(e.target.value)} required />
        <input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input
          type="password"
          placeholder="Senha (mín. 6 caracteres)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <input placeholder="Modalidade esportiva" value={sport} onChange={(e) => setSport(e.target.value)} />
        <input placeholder="Cidade" value={city} onChange={(e) => setCity(e.target.value)} />
        {error && <div className="error-msg">{error}</div>}
        <button className="btn-primary" type="submit" disabled={loading}>
          {loading ? "Criando..." : "Criar conta"}
        </button>
      </form>
      <p className="muted" style={{ marginTop: 18, fontSize: 14 }}>
        Já tem conta? <Link className="link-inline" to="/login">Entrar</Link>
      </p>
    </div>
  );
}
