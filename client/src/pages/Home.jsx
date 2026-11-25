
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

const features = [
  { icon: '✅', title: 'Daily Attendance', text: 'Mark breakfast, lunch and dinner in one tap.' },
  { icon: '📋', title: 'Weekly Menu', text: 'See what is cooking every day of the week.' },
  { icon: '💰', title: 'Automatic Bills', text: 'Monthly bill is calculated from your meals.' },
  { icon: '📢', title: 'Complaint Box', text: 'Raise issues and track their status.' }
];

export default function Home() {
  const [info, setInfo] = useState(null);

  useEffect(() => {
    api('/admin/info').then(setInfo).catch(() => {});
  }, []);

  return (
    <main>
      <section className="hero">
        <div className="hero-inner">
          <h1>Welcome to the MessMate</h1>
          <p> “Your Mess, Your Meals, Made Smarter Manage daily meals, track attendance, explore features.”</p>
          <div className="hero-actions">
            <Link to="/login" className="btn btn-primary btn-lg">Get Started</Link>
            <a href="#facilities" className="btn btn-outline btn-lg">Learn More</a>
          </div>
        </div>
      </section>

      <section id="facilities" className="section">
        <h2 className="section-title">Facilities</h2>
        <div className="grid grid-4">
          {features.map((f) => (
            <div className="card feature" key={f.title}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {info && (
        <section className="section">
          <h2 className="section-title">Mess Timings & Rates</h2>
          <div className="grid grid-3">
            {Object.keys(info.timings).map((m) => (
              <div className="card timing" key={m}>
                <h3 style={{ textTransform: 'capitalize' }}>{m}</h3>
                <p className="muted">{info.timings[m]}</p>
                <p className="price">₹{info.rates[m]}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="contact" className="section">
        <h2 className="section-title">Contact Us</h2>
        <div className="card contact">
          {info ? (
            <>
              <p><strong>MessMate</strong></p>
              <p>📍 PVPIT Budhgaon Sangli</p>
              <p>📞 235421XXXX</p>
              <p>✉️ messStaff@gmail.com</p>
              <p>👤 Warden: 34425XXXX2</p>
            </>
          ) : (
            <p className="muted">Start the server to load contact details.</p>
          )}
        </div>
      </section>
    </main>
  );
}
