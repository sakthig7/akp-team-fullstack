import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { submitRegistration, getMyRegistrations } from '../services/registrationService';
import Spinner from '../components/Spinner';

const roles = [
  { value: 'Batsman', label: '🏏 Batsman' },
  { value: 'Bowler', label: '🎯 Bowler' },
  { value: 'All-Rounder', label: '🔄 All-Rounder' },
  { value: 'Wicket-Keeper', label: '🧤 Wicket Keeper' }
];

const battingStyles = ['Right Hand', 'Left Hand'];
const bowlingStyles = ['Right-arm Fast', 'Right-arm Medium', 'Left-arm Fast', 'Off Spin', 'Leg Spin', 'Other'];

const initial = {
  fullName: '', dob: '', phone: '', email: '', playingRole: '', battingStyle: '', bowlingStyle: '', jerseyNumber: ''
};

const statusColors = {
  Pending: 'bg-yellow-500/20 text-yellow-600',
  Approved: 'bg-green-500/20 text-green-600',
  Rejected: 'bg-red-500/20 text-red-600'
};

const Registration = () => {
  const { user } = useAuth();
  const [form, setForm] = useState(initial);
  const [photo, setPhoto] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [myApplications, setMyApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    setForm((f) => ({ ...f, fullName: user.name || '', email: user.email || '', phone: user.phone || '' }));
    getMyRegistrations().then(({ data }) => setMyApplications(data.data)).finally(() => setLoading(false));
  }, [user]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v); });
      if (photo) fd.append('photo', photo);
      const { data } = await submitRegistration(fd);
      toast.success('Application submitted! Await admin approval.');
      setMyApplications((prev) => [data.data, ...prev]);
      setForm({ ...initial, fullName: user.name || '', email: user.email || '' });
      setPhoto(null);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="section-title">Join AKP THUNDERz</h1>
        <p className="mt-3 text-neutral-500">You need an account to apply for club membership.</p>
        <Link to="/login" state={{ from: { pathname: '/register' } }} className="btn-primary mt-6 inline-flex">
          <LogIn size={16} /> Login to Continue
        </Link>
        <p className="mt-3 text-sm text-neutral-500">
          Don't have an account? <Link to="/signup" className="text-gold hover:underline">Sign up</Link>
        </p>
      </div>
    );
  }

  if (loading) return <Spinner full />;

  const pending = myApplications.find((a) => a.status === 'Pending');
  const approved = myApplications.find((a) => a.status === 'Approved');

  return (
    <div className="mx-auto max-w-2xl px-4 py-14">
      <h1 className="section-title text-center">Join AKP THUNDERz</h1>
      <p className="mx-auto mt-2 max-w-xl text-center text-neutral-500">Fill out the form below to apply for club membership.</p>

      {myApplications.length > 0 && (
        <div className="card mt-6">
          <h2 className="mb-3 font-display text-lg text-gold">Your Applications</h2>
          <ul className="space-y-2 text-sm">
            {myApplications.map((a) => (
              <li key={a._id} className="flex items-center justify-between border-b border-neutral-800 pb-2 last:border-0">
                <span className="text-neutral-400">{new Date(a.createdAt).toLocaleDateString()}</span>
                <span className={`badge ${statusColors[a.status]}`}>{a.status}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {approved ? (
        <div className="card mt-6 text-center">
          <p className="text-neutral-100">You're already an approved club member! Check your <Link to="/profile" className="text-gold hover:underline">profile</Link> and player card on the Team page.</p>
        </div>
      ) : pending ? (
        <div className="card mt-6 text-center">
          <p className="text-neutral-100">You have a pending application awaiting admin review.</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Full Name *</label><input required name="fullName" className="input" value={form.fullName} onChange={handleChange} /></div>
            <div><label className="label">Date of Birth *</label><input required type="date" name="dob" className="input" value={form.dob} onChange={handleChange} /></div>
            <div><label className="label">Phone Number *</label><input required name="phone" className="input" value={form.phone} onChange={handleChange} /></div>
            <div><label className="label">Email *</label><input required type="email" name="email" className="input" value={form.email} onChange={handleChange} /></div>
          </div>

          <div>
            <label className="label">Profile Photo</label>
            <input type="file" accept="image/*" className="input" onChange={(e) => setPhoto(e.target.files[0])} />
          </div>

          <div>
            <label className="label">Playing Role *</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {roles.map((r) => (
                <button
                  type="button"
                  key={r.value}
                  onClick={() => setForm({ ...form, playingRole: r.value })}
                  className={`rounded-md border px-3 py-2.5 text-sm font-medium transition ${
                    form.playingRole === r.value ? 'border-gold bg-gold/10 text-gold' : 'border-neutral-700 text-neutral-300 hover:border-gold'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Batting Style</label>
              <select name="battingStyle" className="input" value={form.battingStyle} onChange={handleChange}>
                <option value="">Select...</option>
                {battingStyles.map((b) => <option key={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Bowling Style</label>
              <select name="bowlingStyle" className="input" value={form.bowlingStyle} onChange={handleChange}>
                <option value="">Select...</option>
                {bowlingStyles.map((b) => <option key={b}>{b}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="label">Jersey Number (preferred)</label>
            <input type="number" name="jerseyNumber" className="input" value={form.jerseyNumber} onChange={handleChange} placeholder="Admin will assign the next free number if unavailable" />
          </div>

          <button disabled={submitting || !form.playingRole} className="btn-primary w-full">
            {submitting ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>
      )}
    </div>
  );
};

export default Registration;
