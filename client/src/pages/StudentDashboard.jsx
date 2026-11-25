import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TYPES = ['breakfast', 'lunch', 'dinner'];
const todayName = () => new Date().toLocaleDateString('en-US', { weekday: 'long' });

export default function StudentDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('attendance');
  const tabs = [
    ['attendance', '✅ Attendance'],
    ['menu', '📋 Menu'],
    ['bill', '💰 My Bill'],
    ['complaints', '📢 Complaints']
  ];

  return (
    <main className="page">
      <div className="page-head">
        <h1>Student Dashboard</h1>
        <p className="muted">
          Room {user.roomNumber || '—'} · Roll {user.rollNumber || '—'}
        </p>
      </div>
      <div className="tabs">
        {tabs.map(([k, l]) => (
          <button key={k} className={tab === k ? 'tab active' : 'tab'} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      {tab === 'attendance' && <Attendance />}
      {tab === 'menu' && <Menu />}
      {tab === 'bill' && <Bill />}
      {tab === 'complaints' && <Complaints />}
    </main>
  );
}

function Attendance() {
  const [today, setToday] = useState({ breakfast: false, lunch: false, dinner: false });
  const [history, setHistory] = useState(null);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    setToday(await api('/attendance/today'));
    setHistory(await api('/attendance/me'));
  }, []);
  useEffect(() => { load(); }, [load]);

  const save = async () => {
    try {
      await api('/attendance', { method: 'POST', body: today });
      setMsg('Attendance saved ✔');
      await load();
    } catch (err) {
      setMsg('Error saving attendance ❌ ' + err.message);
    }
    setTimeout(() => setMsg(''), 3500);
  };

  return (
    <>
      <div className="card">
        <h3>Today's Meals</h3>
        <div className="check-row">
          {TYPES.map((t) => (
            <label key={t} className={`check-pill ${today[t] ? 'on' : ''}`}>
              <input type="checkbox" checked={!!today[t]} onChange={(e) => setToday({ ...today, [t]: e.target.checked })} />
              <span style={{ textTransform: 'capitalize' }}>{t}</span>
            </label>
          ))}
        </div>
        <button className="btn btn-primary" onClick={save}>Mark Attendance</button>
        {msg && <span className="ok-msg">{msg}</span>}
      </div>

      <div className="card">
        <h3>Monthly Attendance Summary</h3>
        {history && (
          <>
            <div className="grid grid-4 stats-mini">
              <Stat label="Days present" value={history.summary.days} />
              <Stat label="Breakfasts" value={history.summary.counts.breakfast} />
              <Stat label="Lunches" value={history.summary.counts.lunch} />
              <Stat label="Dinners" value={history.summary.counts.dinner} />
            </div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>Date</th><th>Breakfast</th><th>Lunch</th><th>Dinner</th></tr></thead>
                <tbody>
                  {history.records.length === 0 && <tr><td colSpan="4" className="muted">No records yet this month</td></tr>}
                  {history.records.map((r) => (
                    <tr key={r._id}>
                      <td>{r.date}</td>
                      {TYPES.map((t) => <td key={t}>{r[t] ? '✅' : '—'}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  );
}

function Menu() {
  const [meals, setMeals] = useState([]);
  useEffect(() => { api('/meals').then(setMeals); }, []);
  if (!meals.length) return <div className="card muted">Menu not added yet. Ask the admin to add it.</div>;
  return (
    <div className="grid grid-3">
      {DAYS.map((d) => (
        <div key={d} className={`card ${d === todayName() ? 'today-card' : ''}`}>
          <h3>{d} {d === todayName() && <span className="badge">Today</span>}</h3>
          {TYPES.map((t) => {
            const m = meals.find((x) => x.day === d && x.type === t);
            return (
              <p key={t}><strong style={{ textTransform: 'capitalize' }}>{t}:</strong> <span className="muted">{m ? m.name : '—'}</span></p>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function Bill() {
  const [bill, setBill] = useState(null);
  useEffect(() => { api('/bills/me').then(setBill); }, []);
  if (!bill) return <div className="card muted">Loading...</div>;
  return (
    <div className="card">
      <h3>Bill for {bill.month}</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Meal</th><th>Count</th><th>Rate</th><th>Amount</th></tr></thead>
          <tbody>
            {TYPES.map((t) => (
              <tr key={t}>
                <td style={{ textTransform: 'capitalize' }}>{t}</td>
                <td>{bill.counts[t]}</td>
                <td>₹{bill.rates[t]}</td>
                <td>₹{bill.counts[t] * bill.rates[t]}</td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><th colSpan="3">Total</th><th>₹{bill.amount}</th></tr></tfoot>
        </table>
      </div>
    </div>
  );
}

function Complaints() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ title: '', description: '' });
  const [err, setErr] = useState('');
  const load = () => api('/complaints/me').then(setList);
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      await api('/complaints', { method: 'POST', body: form });
      setForm({ title: '', description: '' });
      load();
    } catch (ex) { setErr(ex.message); }
  };

  return (
    <div className="grid grid-2">
      <form className="card" onSubmit={submit}>
        <h3>Raise a complaint</h3>
        <label>Title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></label>
        <label>Description<textarea rows="4" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></label>
        {err && <div className="alert alert-error">{err}</div>}
        <button className="btn btn-primary">Submit</button>
      </form>
      <div className="card">
        <h3>My complaints</h3>
        {list.length === 0 && <p className="muted">No complaints yet.</p>}
        {list.map((c) => (
          <div className="complaint" key={c._id}>
            <div><strong>{c.title}</strong> <span className={`status ${c.status}`}>{c.status}</span></div>
            <p className="muted">{c.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
