import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { setToken, setUser } from '../utils/auth';
import Toast from '../components/Toast';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const { data } = await api.post('/auth/register', { name, email, password, role: 'admin' });
      setToken(data.token);
      setUser(data);
      navigate('/');
    } catch (error) {
      setToast({ message: error.response?.data?.message || 'Registrasi gagal', type: 'error' });
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <h2>Register Admin</h2>
        <p>Buat akun untuk mengakses Smart Parking.</p>
        <form onSubmit={handleSubmit}>
          <label>
            Nama Lengkap
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
          </label>
          <button type="submit">Daftar</button>
        </form>
        <p>
          Sudah punya akun? <Link to="/login">Login</Link>
        </p>
      </div>
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: '', type: 'success' })} />
    </div>
  );
};

export default RegisterPage;
