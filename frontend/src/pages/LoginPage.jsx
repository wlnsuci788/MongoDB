import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { setToken, setUser } from '../utils/auth';
import Toast from '../components/Toast';

const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setToken(data.token);
      setUser(data);
      navigate('/');
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Login gagal', type: 'error' });
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <h2>Login Admin</h2>
        <p>Masuk untuk mengelola Smart Parking.</p>
        <form onSubmit={handleSubmit}>
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <button type="submit">Masuk</button>
        </form>
        <p>
          Belum punya akun? <Link to="/register">Daftar sekarang</Link>
        </p>
      </div>
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />
    </div>
  );
};

export default LoginPage;
