import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { apiLogin } from '../../services/api';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { FiMail, FiLock } from 'react-icons/fi';
import './Auth.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
    setApiError('');
  };

  const validate = () => {
    const errs = {};
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setApiError('');
    try {
      const { user, token } = await apiLogin(form.email, form.password);
      login(user, token);
      navigate(user.role === 'pandit' ? '/pandit/dashboard' : '/user/dashboard');
    } catch (err) {
      setApiError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-page__decoration">
        <div className="auth-page__decoration-circle auth-page__decoration-circle--1" />
        <div className="auth-page__decoration-circle auth-page__decoration-circle--2" />
        <div className="auth-page__decoration-circle auth-page__decoration-circle--3" />
      </div>

      <div className="auth-page__left">
        <div className="auth-page__branding">
          <span className="auth-page__brand-icon">🕉</span>
          <h2 className="auth-page__brand-title">Mokshify</h2>
          <p className="auth-page__brand-subtitle">Sacred Ceremonies, Modern Convenience</p>
          <div className="auth-page__features">
            <div className="auth-page__feature">
              <span>🪔</span>
              <p>Book authentic pandits for sacred ceremonies</p>
            </div>
            <div className="auth-page__feature">
              <span>📿</span>
              <p>Personalized spiritual services at your doorstep</p>
            </div>
            <div className="auth-page__feature">
              <span>🎥</span>
              <p>Watch and download ceremony recordings</p>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-page__right">
        <div className="auth-card">
          <div className="auth-card__header">
            <h1 className="auth-card__title">Welcome Back</h1>
            <p className="auth-card__subtitle">Sign in to continue your spiritual journey</p>
          </div>

          {apiError && (
            <div className="auth-card__alert auth-card__alert--error">
              {apiError}
            </div>
          )}

          <form className="auth-card__form" onSubmit={handleSubmit}>
            <Input
              id="login-email"
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange('email')}
              error={errors.email}
              icon={<FiMail />}
              required
            />
            <Input
              id="login-password"
              label="Password"
              type="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange('password')}
              error={errors.password}
              icon={<FiLock />}
              required
            />

            <div className="auth-card__options">
              <label className="auth-card__checkbox">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span className="auth-card__checkbox-custom" />
                <span>Remember me</span>
              </label>
              <button type="button" className="auth-card__link-btn">
                Forgot Password?
              </button>
            </div>

            <Button type="submit" fullWidth loading={loading} size="lg">
              Sign In
            </Button>
          </form>

          <p className="auth-card__footer">
            Don't have an account?{' '}
            <Link to="/signup" className="auth-card__link">Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
