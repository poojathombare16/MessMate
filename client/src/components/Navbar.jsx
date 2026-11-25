import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <header className="navbar">
      <Link to="/" className="brand">🍽️ Mess<span>Mate</span></Link>
      <nav className="nav-links">
        <Link to="/">Home</Link>
        <a href="/#facilities">Facilities</a>
        <a href="/#contact">Contact</a>
        {user ? (
          <>
            <Link to={user.role === 'admin' ? '/admin' : '/student'}>Dashboard</Link>
            <span className="hello">Hi, {user.name.split(' ')[0]}</span>
            <button className="btn btn-outline" onClick={() => { logout(); nav('/'); }}>Logout</button>
          </>
        ) : (
          <Link to="/login" className="btn btn-primary">Login</Link>
        )}
      </nav>
    </header>
  );
}
