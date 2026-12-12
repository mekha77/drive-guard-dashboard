import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, CircleCheck, TriangleAlert } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import Input from '../components/Input';
import Button from '../components/Button';
import { resetPassword } from '../services/api';

// A1.5 Set new password. The link in the email carries ?token=…
export default function ResetPassword() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get('token');

  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const rules = [
    ['At least 8 characters', pw.length >= 8],
    ['Includes a number', /\d/.test(pw)],
    ['Includes a symbol (!@#…)', /[^A-Za-z0-9]/.test(pw)],
    ['Both passwords match', pw !== '' && pw === confirm],
  ];
  const ok = rules.every(([, passed]) => passed);

  const expired = !token || error === 'expired';

  const submit = async (event) => {
    event.preventDefault();
    if (!ok || saving) return;

    setSaving(true);
    setError('');

    try {
      await resetPassword(token, pw);
      navigate('/login', { replace: true });
    } catch (err) {
      if (err.code === 'RESET_LINK_INVALID') {
        setError('expired');
      } else {
        setError(err.message || 'Something went wrong. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  if (expired) {
    return (
      <AuthLayout>
        <div className="flex flex-col gap-md">
          <div>
            <h1 className="text-h1 text-primary">This link has expired</h1>
            <p className="mt-xs text-body text-secondary">
              Request a new one and we’ll email you another link.
            </p>
          </div>
          <Link
            to="/forgot-password"
            className="text-label text-primary underline underline-offset-4"
          >
            Request a new link
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <form onSubmit={submit} className="flex flex-col gap-md">
        <div>
          <h1 className="text-h1 text-primary">Set a new password</h1>
          <p className="mt-xs text-body text-secondary">Choose a password you don’t use anywhere else.</p>
        </div>
        <Input label="New password" type="password" icon={Lock} value={pw} onChange={(e) => setPw(e.target.value)} />
        <Input label="Confirm password" type="password" icon={Lock} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        <ul className="flex flex-col gap-2xs text-caption">
          {rules.map(([text, passed]) => (
            <li key={text} className={`flex items-center gap-xs ${passed ? 'text-safe' : 'text-secondary'}`}>
              {passed ? <CircleCheck size={14} /> : <TriangleAlert size={14} />}{text}
            </li>
          ))}
        </ul>
        {error && error !== 'expired' && <p role="alert" className="text-body-sm text-danger">{error}</p>}
        <Button size="large" className="w-full" disabled={!ok || saving}>
          {saving ? 'Saving…' : 'Save and sign in'}
        </Button>
      </form>
    </AuthLayout>
  );
}
