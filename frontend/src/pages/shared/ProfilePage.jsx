import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import Topbar from '../../components/layout/Topbar';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import { useAuth } from '../../contexts/AuthContext';
import { apiUpdateProfile } from '../../services/api';
import { FiUser, FiMail, FiAward, FiSave, FiEdit2 } from 'react-icons/fi';
import './ProfilePage.css';
import '../Dashboard.css';

export default function ProfilePage() {
  const { onMenuClick } = useOutletContext();
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    experience_years: user?.experience_years || '',
    bio: user?.bio || '',
  });
  const [success, setSuccess] = useState('');

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess('');
    try {
      await apiUpdateProfile(form);
      updateUser(form);
      setSuccess('Profile updated successfully!');
      setEditing(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const isPandit = user?.role === 'pandit';

  return (
    <>
      <Topbar title="Profile" subtitle="Manage your personal information" onMenuClick={onMenuClick} />
      <div className="dashboard-content">
        <div className="profile-page">
          {/* Profile Header Card */}
          <div className="profile-header">
            <div className="profile-header__avatar">
              {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="profile-header__info">
              <h2 className="profile-header__name">{user?.full_name}</h2>
              <p className="profile-header__role">
                {isPandit ? '📿 Pandit' : '🙏 User'} · Joined {new Date(user?.created_at).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
              </p>
              <p className="profile-header__email">{user?.email}</p>
            </div>
            <Button
              variant={editing ? 'secondary' : 'outline'}
              icon={editing ? <FiUser /> : <FiEdit2 />}
              onClick={() => setEditing(!editing)}
            >
              {editing ? 'Cancel' : 'Edit Profile'}
            </Button>
          </div>

          {success && (
            <div className="profile-success">{success}</div>
          )}

          {/* Profile Form */}
          <div className="profile-card">
            <h3 className="profile-card__title">Personal Information</h3>
            <form className="profile-form" onSubmit={handleSave}>
              <div className="profile-form__grid">
                <Input
                  id="profile-name"
                  label="Full Name"
                  value={form.full_name}
                  onChange={handleChange('full_name')}
                  disabled={!editing}
                  icon={<FiUser />}
                />
                <Input
                  id="profile-email"
                  label="Email Address"
                  type="email"
                  value={form.email}
                  onChange={handleChange('email')}
                  disabled={!editing}
                  icon={<FiMail />}
                />
              </div>

              {isPandit && (
                <>
                  <h3 className="profile-card__title" style={{ marginTop: '32px' }}>
                    Professional Details
                  </h3>
                  <div className="profile-form__grid">
                    <Input
                      id="profile-experience"
                      label="Years of Experience"
                      type="number"
                      value={form.experience_years}
                      onChange={handleChange('experience_years')}
                      disabled={!editing}
                      icon={<FiAward />}
                    />
                  </div>
                  <Textarea
                    id="profile-bio"
                    label="Bio"
                    value={form.bio}
                    onChange={handleChange('bio')}
                    disabled={!editing}
                    rows={4}
                  />
                </>
              )}

              {editing && (
                <div className="profile-form__actions">
                  <Button
                    type="submit"
                    loading={saving}
                    icon={<FiSave />}
                    size="lg"
                  >
                    Save Changes
                  </Button>
                </div>
              )}
            </form>
          </div>

          {/* Account Info */}
          <div className="profile-card">
            <h3 className="profile-card__title">Account Information</h3>
            <div className="profile-info-grid">
              <div className="profile-info-item">
                <span className="profile-info-item__label">Account ID</span>
                <span className="profile-info-item__value">#{String(user?.id).padStart(6, '0')}</span>
              </div>
              <div className="profile-info-item">
                <span className="profile-info-item__label">Role</span>
                <span className="profile-info-item__value">{isPandit ? 'Pandit' : 'User'}</span>
              </div>
              <div className="profile-info-item">
                <span className="profile-info-item__label">Member Since</span>
                <span className="profile-info-item__value">
                  {new Date(user?.created_at).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'long', year: 'numeric',
                  })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
