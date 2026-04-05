import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { apiSignup } from '../../services/api';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import { FiMail, FiLock, FiUser, FiAward } from 'react-icons/fi';
import './Auth.css';

export default function SignupPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
    role: 'user',
    experience_years: '',
    bio: '',
  });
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
    if (!form.full_name.trim()) errs.full_name = 'Full name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Minimum 6 characters';
    if (form.password !== form.confirm_password) errs.confirm_password = 'Passwords do not match';
    if (form.role === 'pandit') {
      if (!form.experience_years) errs.experience_years = 'Experience is required';
      else if (isNaN(form.experience_years) || Number(form.experience_years) < 0)
        errs.experience_years = 'Enter a valid number';
      if (!form.bio.trim()) errs.bio = 'Bio is required for Pandit profiles';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setApiError('');
    try {
      const { user, token } = await apiSignup(form);
      login(user, token);
      navigate(user.role === 'pandit' ? '/pandit/dashboard' : '/user/dashboard');
    } catch (err) {
      setApiError(err.message || 'Signup failed. Please try again.');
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
          <p className="auth-page__brand-subtitle">Join our spiritual community</p>
          <div className="auth-page__features">
            <div className="auth-page__feature">
              <span>🪔</span>
              <p>Connect with verified Vedic pandits</p>
            </div>
            <div className="auth-page__feature">
              <span>🗓️</span>
              <p>Book ceremonies with ease</p>
            </div>
            <div className="auth-page__feature">
              <span>🌸</span>
              <p>Track every auspicious moment</p>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-page__right">
        <div className="auth-card auth-card--signup">
          <div className="auth-card__header">
            <h1 className="auth-card__title">Create Account</h1>
            <p className="auth-card__subtitle">Begin your sacred journey with us</p>
          </div>

          {apiError && (
            <div className="auth-card__alert auth-card__alert--error">{apiError}</div>
          )}

          <form className="auth-card__form" onSubmit={handleSubmit}>
            {/* Role Selector */}
            <div className="role-selector">
              <label className="role-selector__label">I am a</label>
              <div className="role-selector__options">
                <button
                  type="button"
                  className={`role-selector__btn ${form.role === 'user' ? 'role-selector__btn--active' : ''}`}
                  onClick={() => setForm((prev) => ({ ...prev, role: 'user' }))}
                >
                  <span className="role-selector__btn-icon">🙏</span>
                  <span className="role-selector__btn-title">User</span>
                  <span className="role-selector__btn-desc">Book ceremonies</span>
                </button>
                <button
                  type="button"
                  className={`role-selector__btn ${form.role === 'pandit' ? 'role-selector__btn--active' : ''}`}
                  onClick={() => setForm((prev) => ({ ...prev, role: 'pandit' }))}
                >
                  <span className="role-selector__btn-icon">📿</span>
                  <span className="role-selector__btn-title">Pandit</span>
                  <span className="role-selector__btn-desc">Offer services</span>
                </button>
              </div>
            </div>

            <Input
              id="signup-name"
              label="Full Name"
              placeholder="Enter your full name"
              value={form.full_name}
              onChange={handleChange('full_name')}
              error={errors.full_name}
              icon={<FiUser />}
              required
            />
            <Input
              id="signup-email"
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange('email')}
              error={errors.email}
              icon={<FiMail />}
              required
            />
            <div className="auth-card__row">
              <Input
                id="signup-password"
                label="Password"
                type="password"
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={handleChange('password')}
                error={errors.password}
                icon={<FiLock />}
                required
              />
              <Input
                id="signup-confirm"
                label="Confirm Password"
                type="password"
                placeholder="Re-enter password"
                value={form.confirm_password}
                onChange={handleChange('confirm_password')}
                error={errors.confirm_password}
                icon={<FiLock />}
                required
              />
            </div>

            {/* Pandit-only fields */}
            {form.role === 'pandit' && (
              <div className="auth-card__pandit-fields animate-fade-in">
                <Input
                  id="signup-experience"
                  label="Years of Experience"
                  type="number"
                  placeholder="e.g. 10"
                  value={form.experience_years}
                  onChange={handleChange('experience_years')}
                  error={errors.experience_years}
                  icon={<FiAward />}
                  min="0"
                  required
                />
                <Textarea
                  id="signup-bio"
                  label="Bio / About Yourself"
                  placeholder="Tell devotees about your expertise, training, and specializations..."
                  value={form.bio}
                  onChange={handleChange('bio')}
                  error={errors.bio}
                  rows={3}
                  required
                />
              </div>
            )}

            <Button type="submit" fullWidth loading={loading} size="lg">
              Create Account
            </Button>
          </form>

          <p className="auth-card__footer">
            Already have an account?{' '}
            <Link to="/login" className="auth-card__link">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
