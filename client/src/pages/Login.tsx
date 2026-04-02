import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data.token, data.user);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to login');
    }
  };

  return (
    <div className="flex items-center justify-center" style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <div className="card" style={{ width: '400px', padding: '40px' }}>
        <div className="mb-4" style={{ textAlign: 'center' }}>
          <h1 className="font-bold" style={{ fontSize: '24px' }}>Welcome back</h1>
          <p className="text-muted text-sm">Please enter your details</p>
        </div>

        {error && <p className="mb-4 text-sm" style={{ color: '#ef4444', textAlign: 'center' }}>{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="text-sm font-bold mb-2 block">Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <label className="text-sm font-bold mb-2 block">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-primary w-full" style={{ padding: '12px' }}>
            Sign in
          </button>
        </form>

        <p className="text-sm text-muted" style={{ marginTop: '24px', textAlign: 'center' }}>
          Don't have an account? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: '600', textDecoration: 'none' }}>Sign up</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
