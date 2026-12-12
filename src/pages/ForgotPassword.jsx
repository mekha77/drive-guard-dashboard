import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ChevronLeft } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import Input from '../components/Input';
import Button from '../components/Button';
import { forgotPassword } from '../services/api';

// A1.3 Forgot password
export default function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError('');

    try {
      await forgotPassword(email);

      navigate('/check-email', {
        state: { email },
      });
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} className="flex flex-col gap-md">
        <div>
          <h1 className="text-h1 text-primary">Reset your password</h1>
          <p className="mt-xs text-body text-secondary">
            Enter your work email and we’ll send you a link to set a new password.
          </p>
        </div>

        <Input
          label="Work email"
          type="email"
          icon={Mail}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        {error && (
          <p role="alert" className="text-body-sm text-danger">{error}</p>
        )}

        <Button
          size="large"
          className="w-full"
          disabled={loading}
        >
          {loading ? 'Sending...' : 'Send reset link'}
        </Button>

        <Link
          to="/login"
          className="flex items-center justify-center gap-2xs text-label text-secondary hover:text-primary"
        >
          <ChevronLeft size={16} />
          Back to sign in
        </Link>
      </form>
    </AuthLayout>
  );
}