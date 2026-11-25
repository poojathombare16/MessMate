import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TYPES = ['breakfast', 'lunch', 'dinner'];
const todayISO = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const tabs = [
    ['overview', '📊 Overview'],
    ['students', '👥 Students'],
    ['attendance', '✅ Attendance'],
    ['meals', '🍛 Meals'],
    ['bills', '💰 Bills'],
    ['complaints', '📢 Complaints']
  ];
  return (
    <main className="page">
      <div className="page-head">
        <h1>Admin Dashboard</h1>
        <p className="muted">Manage students, attendance, meals, bills and complaints.</p>
      </div>
      <div className="tabs">
        {tabs.map(([k, l]) => (
          <button key={k} className={tab === k ? 'tab active' : 'tab'} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      {tab === 'overview' && <Overview />}
      {tab === 'students' && <Students />}
      {tab === 'attendance' && <AttendanceView />}
      {tab === 'meals' && <Meals />}
      {tab === 'bills' && <Bills />}
      {tab === 'complaints' && <Complaints />}
    </main>
  );
}

function Overview() {
  const [s, setS] = useState(null);
  useEffect(() => { api('/admin/stats').then(setS); }, []);
  if (!s) return <div className="card muted">Loading...</div>;
  const cards = [
    ['Total Students', s.totalStudents, '👥'],
    ["Today's Breakfast", s.today.breakfast, '🥣'],
    ["Today's Lunch", s.today.lunch, '🍛'],
    ["Today's Dinner", s.today.dinner, '🍲'],
    ['Open Complaints', s.pendingComplaints, '📢'],
    ['Resolved Complaints', s.resolvedComplaints, '✅'],
    ['Month Revenue', `₹${s.monthlyRevenue}`, '💰'],
    ['Menu Items', s.totalMeals, '📋']
  ];
  return (
    <div className="grid grid-4">
      {cards.map(([l, v, i]) => (
        <div className="card stat-card" key={l}>
          <div className="stat-icon">{i}</div>
          <div>
            <div className="stat-value">{v}</div>
            <div className="stat-label">{l}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function Students() {
  const [list, setList] = useState([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', rollNumber: '', roomNumber: '', phone: '', gender: 'other' });
  const [err, setErr] = useState('');
  const load = useCallback(() => api('/admin/students').then(setList), []);
  useEffect(() => { load(); }, [load]);

  const add = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await api('/admin/students', { method: 'POST', body: form });
      setForm({ name: '', email: '', password: '', rollNumber: '', roomNumber: '', phone: '', gender: 'other' });
      setShow(false);
      load();
    } catch (ex) { setErr(ex.message); }
  };
  const remove = async (id) => {
    if (!confirm('Delete this student and all their records?')) return;
    await api(`/admin/students/${id}`, { method: 'DELETE' });
    load();
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="card">
      <div className="card-head">
        <h3>Student Management</h3>
        <button className="btn btn-primary" onClick={() => setShow(!show)}>{show ? 'Close' : '+ Add Student'}</button>
      </div>
      {show && (
        <form className="inline-form" onSubmit={add}>
          <div className="grid grid-3">
            <label>Full Name<input value={form.name} onChange={set('name')} required /></label>
            <label>Email<input type="email" value={form.email} onChange={set('email')} required /></label>
            <label>Password<input value={form.password} onChange={set('password')} placeholder="default: student123" /></label>
            <label>Roll No.<input value={form.rollNumber} onChange={set('rollNumber')} required /></label>
            <label>Room No.<input value={form.roomNumber} onChange={set('roomNumber')} required /></label>
            <label>Phone<input value={form.phone} onChange={set('phone')} /></label>
          </div>
          {err && <div className="alert alert-error">{err}</div>}
          <button className="btn btn-primary">Save Student</button>
        </form>
      )}
      <div className="table-wrap">
        <table>
          <thead><tr><th>Roll No.</th><th>Name</th><th>Room</th><th>Contact</th><th>Email</th><th></th></tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan="6" className="muted">No students yet</td></tr>}
            {list.map((s) => (
              <tr key={s._id}>
                <td>{s.rollNumber || '—'}</td>
                <td>{s.name}</td>
                <td>{s.roomNumber || '—'}</td>
                <td>{s.phone || '—'}</td>
                <td>{s.email}</td>
                <td><button className="btn btn-danger btn-sm" onClick={() => remove(s._id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AttendanceView() {
  const [date, setDate] = useState(todayISO());
  const [rows, setRows] = useState([]);
  useEffect(() => { api(`/attendance/date/${date}`).then(setRows); }, [date]);
  return (
    <div className="card">
      <div className="card-head">
        <h3>Attendance</h3>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Roll No.</th><th>Name</th><th>Breakfast</th><th>Lunch</th><th>Dinner</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan="5" className="muted">No students</td></tr>}
            {rows.map((r) => (
              <tr key={r.student._id}>
                <td>{r.student.rollNumber || '—'}</td>
                <td>{r.student.name}</td>
                {TYPES.map((t) => <td key={t}>{r[t] ? '✅' : '❌'}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Meals() {
  const [meals, setMeals] = useState([]);
  const [form, setForm] = useState({ day: 'Monday', type: 'breakfast', name: '' });
  const load = useCallback(() => api('/meals').then(setMeals), []);
  useEffect(() => { load(); }, [load]);

  const add = async (e) => {
    e.preventDefault();
    await api('/meals', { method: 'POST', body: form });
    setForm({ ...form, name: '' });
    load();
  };
  const remove = async (id) => { await api(`/meals/${id}`, { method: 'DELETE' }); load(); };

  return (
    <div className="grid grid-2">
      <form className="card" onSubmit={add}>
        <h3>Add / update menu item</h3>
        <label>Day<select value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })}>{DAYS.map((d) => <option key={d}>{d}</option>)}</select></label>
        <label>Meal<select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label>Dish(es)<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="e.g. Dal, Rice, Roti" /></label>
        <button className="btn btn-primary">Add</button>
      </form>
      <div className="card">
        <h3>Weekly menu</h3>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Day</th><th>Meal</th><th>Dish</th><th></th></tr></thead>
            <tbody>
              {meals.length === 0 && <tr><td colSpan="4" className="muted">Nothing added yet (run npm run seed for a sample menu)</td></tr>}
              {meals.map((m) => (
                <tr key={m._id}>
                  <td>{m.day}</td>
                  <td style={{ textTransform: 'capitalize' }}>{m.type}</td>
                  <td>{m.name}</td>
                  <td><button className="btn btn-danger btn-sm" onClick={() => remove(m._id)}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Bills() {
  const [month, setMonth] = useState(todayISO().slice(0, 7));
  const [data, setData] = useState(null);
  useEffect(() => { api(`/admin/bills?month=${month}`).then(setData); }, [month]);
  return (
    <div className="card">
      <div className="card-head">
        <h3>Monthly Bills</h3>
        <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
      </div>
      {data && (
        <>
          <p className="muted">Rates — Breakfast ₹{data.rates.breakfast}, Lunch ₹{data.rates.lunch}, Dinner ₹{data.rates.dinner}</p>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Roll No.</th><th>Name</th><th>B</th><th>L</th><th>D</th><th>Amount</th></tr></thead>
              <tbody>
                {data.bills.map((b) => (
                  <tr key={b.student._id}>
                    <td>{b.student.rollNumber || '—'}</td>
                    <td>{b.student.name}</td>
                    <td>{b.counts.breakfast}</td>
                    <td>{b.counts.lunch}</td>
                    <td>{b.counts.dinner}</td>
                    <td><strong>₹{b.amount}</strong></td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><th colSpan="5">Total</th><th>₹{data.total}</th></tr></tfoot>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

function Complaints() {
  const [list, setList] = useState([]);
  const load = useCallback(() => api('/complaints').then(setList), []);
  useEffect(() => { load(); }, [load]);
  const update = async (id, status) => { await api(`/complaints/${id}`, { method: 'PATCH', body: { status } }); load(); };

  return (
    <div className="card">
      <h3>Complaints</h3>
      {list.length === 0 && <p className="muted">No complaints 🎉</p>}
      {list.map((c) => (
        <div className="complaint" key={c._id}>
          <div className="card-head">
            <div>
              <strong>{c.title}</strong> <span className={`status ${c.status}`}>{c.status}</span>
              <div className="muted small">{c.user?.name || 'Deleted user'} · Room {c.user?.roomNumber || '—'} · {new Date(c.createdAt).toLocaleDateString()}</div>
            </div>
            <select value={c.status} onChange={(e) => update(c._id, e.target.value)}>
              <option value="pending">pending</option>
              <option value="in-progress">in-progress</option>
              <option value="resolved">resolved</option>
            </select>
          </div>
          <p>{c.description}</p>
        </div>
      ))}
    </div>
  );
}
