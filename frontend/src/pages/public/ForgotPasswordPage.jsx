import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../../services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.forgotPassword({ email });
      setMessage(data.message);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to process request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="account-screen min-h-dvh flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white border border-outline-variant rounded-3xl p-6 sm:p-9 shadow-level3">
        <h1 className="font-display text-xl font-bold text-on-surface">Reset your password</h1>
        <p className="text-sm text-on-surface-variant mt-1">
          Enter your email address and we will send a password reset link.
        </p>

        {message && (
          <div className="mt-4 p-3 rounded-lg bg-primary-soft text-on-primary-soft text-xs font-medium">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full h-11 px-3 rounded-lg border border-control-border text-sm focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-lg bg-primary text-white text-sm font-semibold"
          >
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>

        <Link to="/login" className="block text-center mt-5 text-xs font-semibold text-primary">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
