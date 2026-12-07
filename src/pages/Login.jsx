import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import Input from '../components/Input';
import Checkbox from '../components/Checkbox';
import Button from '../components/Button';

const API_URL = 'https://driveguard-backend-production-0faaafc1.up.railway.app';

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [state, setState] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const signIn = async (e) => {
    e.preventDefault();

    setState('signing');
    setErrorMessage('');

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-client': 'dashboard',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || 'Login failed. Check your credentials.'
        );
      }

      if (!data.token || !data.user) {
        throw new Error('Invalid server response.');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      navigate('/overview');

    } catch (error) {
      setState('error');
      setErrorMessage(error.message || 'Connection failed.');
    } finally {
      setState((current) =>
        current === 'signing' ? 'idle' : current
      );
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={signIn} className="flex flex-col gap-md">

        <div>
          <h1 className="text-h1 text-primary">
            Sign in to your fleet dashboard
          </h1>

          <p className="mt-xs text-body text-secondary">
            Use your company email.
          </p>
        </div>

        <Input
          label="Work email"
          type="email"
          icon={Mail}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="mona.adel@nilefleet.com"
          hint="Your account is set up when your company joins Drive Guard."
        />

        <Input
          label="Password"
          type="password"
          icon={Lock}
          required
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (state === 'error') setState('idle');
          }}
          error={state === 'error' ? errorMessage : null}
        />

        <div className="flex items-center justify-between">
          <Checkbox
            label="Keep mes signed in"
            defaultChecked
          />

          <Link
            to="/forgot-password"
            className="text-label text-secondary hover:text-primary"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          size="large"
          className="w-full"
          disabled={state === 'signing'}
        >
          {state === 'signing' ? 'Signing in…' : 'Sign in'}
        </Button>

      </form>
    </AuthLayout>
  );
}