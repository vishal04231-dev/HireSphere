import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await authAPI.resetPassword(token, { password });
      setStatus({ type: 'success', text: data.message });
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setStatus({ type: 'error', text: err.response?.data?.message || 'Reset failed' });
    }
  };

  return (
    <div className="account-screen min-h-dvh flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white border border-outline-variant rounded-3xl p-6 sm:p-9 shadow-level3">
        <h1 className="font-display text-xl font-bold text-on-surface">Choose a new password</h1>

        {status.text && (
          <div
            className={`mt-4 p-3 rounded-lg text-xs font-medium ${
              status.type === 'success'
                ? 'bg-[#ECFDF5] text-[#047857]'
                : 'bg-[#FEF2F2] text-[#B91C1C]'
            }`}
          >
            {status.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password (min 6 chars)"
            className="w-full h-11 px-3 rounded-lg border border-control-border text-sm focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="w-full h-11 rounded-lg bg-primary text-white text-sm font-semibold"
          >
            Update Password
          </button>
        </form>

        <Link to="/login" className="block text-center mt-5 text-xs font-semibold text-primary">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
