import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../components/common/BrandLogo';
import { AlertBanner, Button, Card, Input } from '../components/common/UI';
import { extractApiError, useAuth } from '../context/AuthContext';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    consentGranted: false,
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError('Please provide your first and last name.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!form.consentGranted) {
      setError('Please review and accept the informed consent notice to continue.');
      return;
    }

    setSubmitting(true);
    try {
      await register(form);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Registration failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-lg space-y-6">
        <div className="text-center">
          <BrandLogo to="/" />
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">
            Create your MindBody AI account
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Start tracking your BMI, lifestyle habits, and mental wellness screenings.
          </p>
        </div>

        <Card className="p-6 sm:p-7">
          {error && (
            <AlertBanner tone="danger" className="mb-5">
              {error}
            </AlertBanner>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="reg-first-name"
                label="First name"
                placeholder="Alex"
                value={form.firstName}
                onChange={handleChange('firstName')}
                required
              />
              <Input
                id="reg-last-name"
                label="Last name"
                placeholder="Morgan"
                value={form.lastName}
                onChange={handleChange('lastName')}
                required
              />
            </div>

            <Input
              id="reg-email"
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="alex@example.com"
              value={form.email}
              onChange={handleChange('email')}
              required
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                id="reg-password"
                label="Password"
                type="password"
                placeholder="Minimum 8 characters"
                value={form.password}
                onChange={handleChange('password')}
                required
              />
              <Input
                id="reg-confirm"
                label="Confirm password"
                type="password"
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={handleChange('confirmPassword')}
                required
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 leading-relaxed space-y-2">
              <p className="font-semibold text-slate-800">Informed Consent &amp; Research Notice</p>
              <p>
                MindBody AI is a research and wellness-support prototype—not a medical diagnosis tool.
                Your height, weight, lifestyle, and PHQ-9 screening entries are stored to power your
                personal dashboard and support future NHANES-aligned research features.
              </p>
              <label className="flex items-start gap-2.5 pt-1 cursor-pointer text-slate-800 font-medium">
                <input
                  type="checkbox"
                  checked={form.consentGranted}
                  onChange={handleChange('consentGranted')}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600"
                />
                <span>
                  I understand this is a screening &amp; research prototype and consent to storing my
                  profile and wellness records.
                </span>
              </label>
            </div>

            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-emerald-700 hover:underline">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
