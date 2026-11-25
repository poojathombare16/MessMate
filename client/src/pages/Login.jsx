import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

const empty = {
  name: '', email: '', password: '', gender: '', role: 'student',
  rollNumber: '', roomNumber: '', phone: '', adminCode: ''
};

export default function Login() {
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const u = mode === 'login' ? await login(form.email, form.password) : await register(form);
      nav(u.role === 'admin' ? '/admin' : '/student');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-wrap">
      <form className="card auth-card" onSubmit={submit}>
        <h2>{mode === 'login' ? 'Welcome back 👋' : 'Create your account'}</h2>
        <p className="muted">{mode === 'login' ? 'Login to your mess account' : 'Register to start using the mess portal'}</p>

        {mode === 'register' && (
          <>
            <label>Full Name<input value={form.name} onChange={set('name')} required placeholder="Your full name" /></label>
            <div className="row">
              <label>Gender
                <select value={form.gender} onChange={set('gender')} required>
                  <option value="" disabled>Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <label>User Type
                <select value={form.role} onChange={set('role')}>
                  <option value="student">Student</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
            </div>
            {form.role === 'student' ? (
              <div className="row">
                <label>Roll No.<input value={form.rollNumber} onChange={set('rollNumber')} /></label>
                <label>Room No.<input value={form.roomNumber} onChange={set('roomNumber')} /></label>
              </div>
            ) : (
              <label>Admin Code<input value={form.adminCode} onChange={set('adminCode')} placeholder="Given by mess owner" required /></label>
            )}
            <label>Phone<input value={form.phone} onChange={set('phone')} placeholder="10-digit number" /></label>
          </>
        )}

        <label>Email<input type="email" value={form.email} onChange={set('email')} required placeholder="you@example.com" /></label>
        <label>Password<input type="password" value={form.password} onChange={set('password')} required minLength={6} placeholder="Minimum 6 characters" /></label>

        {error && <div className="alert alert-error">{error}</div>}

        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}
        </button>

        <p className="switch">
          {mode === 'login' ? 'New here? ' : 'Already have an account? '}
          <a href="#" onClick={(e) => { e.preventDefault(); setError(''); setMode(mode === 'login' ? 'register' : 'login'); }}>
            {mode === 'login' ? 'Create account' : 'Login'}
          </a>
        </p>
      </form>
    </main>
  );
}
