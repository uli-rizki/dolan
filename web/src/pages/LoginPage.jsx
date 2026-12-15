import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { login } from '../services/api.js';
import { simpanSesiLogin, sudahLogin } from '../services/auth.js';
import loginBg from '../assets/login-bg.jpg';
import './LoginPage.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const lokasi = useLocation();

  const [email, setEmail] = useState('');
  const [kataSandi, setKataSandi] = useState('');
  const [error, setError] = useState('');
  const [mengirim, setMengirim] = useState(false);

  if (sudahLogin()) return <Navigate to="/guru" replace />;

  async function kirim(e) {
    e.preventDefault();
    setError('');
    setMengirim(true);
    try {
      const hasil = await login(email.trim(), kataSandi);
      simpanSesiLogin(hasil.token, hasil.guru);
      navigate(lokasi.state?.dari || '/guru', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setMengirim(false);
    }
  }

  return (
    <div className="login-page" style={{ backgroundImage: `url(${loginBg})` }}>
      <div className="login-card">
        <h1 className="login-title">login</h1>

        <form onSubmit={kirim}>
          <div className="login-field">
            <input
              id="login-username"
              type="text"
              inputMode="email"
              autoComplete="username"
              placeholder=" "
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <label htmlFor="login-username">Username</label>
          </div>

          <div className="login-field">
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder=" "
              required
              value={kataSandi}
              onChange={(e) => setKataSandi(e.target.value)}
            />
            <label htmlFor="login-password">Password</label>
          </div>

          <button type="submit" className="login-submit" disabled={mengirim}>
            {mengirim ? 'Memeriksa…' : 'Login'}
          </button>

          {error && <div className="login-alert error" role="alert">{error}</div>}
        </form>
      </div>
    </div>
  );
}
