import { NavLink, useNavigate } from "react-router-dom";
import { clearToken } from "../api";

export default function Navbar() {
  const navigate = useNavigate();

  function logout() {
    clearToken();
    navigate("/login");
  }

  return (
    <div className="navbar">
      <div className="brand">
        eleven<span>10</span>
      </div>
      <nav className="nav-links">
        <NavLink to="/feed" className={({ isActive }) => (isActive ? "active" : "")}>Feed</NavLink>
        <NavLink to="/connections" className={({ isActive }) => (isActive ? "active" : "")}>Conexões</NavLink>
        <NavLink to="/profile" className={({ isActive }) => (isActive ? "active" : "")}>Perfil</NavLink>
        <button onClick={logout}>Sair</button>
      </nav>
    </div>
  );
}
