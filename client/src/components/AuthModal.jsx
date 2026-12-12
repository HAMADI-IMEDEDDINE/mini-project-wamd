import { useState, useEffect, useRef } from 'react';
import { X, LogIn, UserPlus, AlertTriangle, CheckCircle } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import {
  loginUser,
  registerUser,
  clearAuthError,
  clearAuthSuccess,
} from '../store/authSlice.js';
import Spinner from './Spinner.jsx';

export default function AuthModal({ onClose }) {
  const dispatch = useDispatch();
  const { loading, error, successMessage, token } = useSelector((s) => s.auth);
  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const emailRef = useRef(null);

  // Close after successful login
  useEffect(() => {
    if (token) onClose();
  }, [token]);

  // Auto focus email
  useEffect(() => {
    dispatch(clearAuthError());
    dispatch(clearAuthSuccess());
    setTimeout(() => emailRef.current?.focus(), 50);
  }, [tab]);

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    dispatch(clearAuthError());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (tab === 'login') {
      dispatch(loginUser({ email: form.email, password: form.password }));
    } else {
      const result = await dispatch(
        registerUser({ name: form.name, email: form.email, password: form.password })
      );
      if (!result.error) {
        // Switch to login tab on successful registration
        setTab('login');
        setForm((f) => ({ ...f, name: '', password: '' }));
      }
    }
  };

  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={handleBackdrop}
    >
      <div className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-sm shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-800">
          <div className="flex gap-1 p-1 bg-gray-800 rounded-lg">
            <button
              onClick={() => setTab('login')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                tab === 'login'
                  ? 'bg-brand-500 text-white'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <LogIn size={14} />
              Sign In
            </button>
            <button
              onClick={() => setTab('register')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                tab === 'register'
                  ? 'bg-brand-500 text-white'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <UserPlus size={14} />
              Register
            </button>
          </div>
          <button onClick={onClose} className="btn-ghost p-1.5">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Success message (after registration) */}
          {successMessage && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-green-900/30 border border-green-700 text-green-400 text-sm">
              <CheckCircle size={16} className="mt-0.5 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-red-900/30 border border-red-800 text-red-400 text-sm">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Name (register only) */}
          {tab === 'register' && (
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                maxLength={80}
                placeholder="Your name"
                className="input"
                autoComplete="name"
              />
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              ref={emailRef}
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              type="email"
              placeholder="you@example.com"
              className="input"
              autoComplete="email"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-medium text-gray-400 mb-1">
              Password <span className="text-red-500">*</span>
            </label>
            <input
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              type="password"
              placeholder={tab === 'register' ? 'Min 8 characters' : '••••••••'}
              className="input"
              minLength={tab === 'register' ? 8 : 1}
              autoComplete={tab === 'register' ? 'new-password' : 'current-password'}
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
            {loading ? (
              <Spinner size={16} />
            ) : tab === 'login' ? (
              <>
                <LogIn size={16} /> Sign In
              </>
            ) : (
              <>
                <UserPlus size={16} /> Create Account
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
