import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, CheckCircle2 } from 'lucide-react';
import { extractApiError, useAuth } from '../context/AuthContext';
import { calculateAgeFromDOB } from '../utils/healthCalculations';
import { AlertBanner, Button, Card, Input, Select } from '../components/common/UI';

export function ProfilePage() {
  const { profile, updateProfile, deleteAccount } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    first_name: profile?.first_name || '',
    last_name: profile?.last_name || '',
    date_of_birth: profile?.date_of_birth || '',
    sex: profile?.sex || '',
    height_cm: profile?.height_cm ?? '',
    weight_kg: profile?.weight_kg ?? '',
    avg_sleep_hours: profile?.avg_sleep_hours ?? '',
    physical_activity_level: profile?.physical_activity_level || '',
    exercise_frequency: profile?.exercise_frequency || '',
    education_level: profile?.education_level || '',
    income_category: profile?.income_category || '',
  });

  const [socioeconomicOptIn, setSocioeconomicOptIn] = useState(
    Boolean(profile?.socioeconomic_opt_in)
  );
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const computedAge = calculateAgeFromDOB(form.date_of_birth);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setSavedMsg('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSavedMsg('');
    setError('');
    setSaving(true);

    try {
      const payload = {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        date_of_birth: form.date_of_birth || null,
        sex: form.sex || null,
        height_cm: form.height_cm === '' ? null : Number(form.height_cm),
        weight_kg: form.weight_kg === '' ? null : Number(form.weight_kg),
        avg_sleep_hours: form.avg_sleep_hours === '' ? null : Number(form.avg_sleep_hours),
        physical_activity_level: form.physical_activity_level || null,
        exercise_frequency: form.exercise_frequency || null,
        socioeconomic_opt_in: socioeconomicOptIn,
        education_level: socioeconomicOptIn ? form.education_level || null : null,
        income_category: socioeconomicOptIn ? form.income_category || null : null,
      };
      await updateProfile(payload);
      setSavedMsg('Your profile and consent preferences have been saved.');
    } catch (err) {
      setError(extractApiError(err, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteAccount();
      navigate('/');
    } catch (err) {
      setError(extractApiError(err, 'Could not delete account.'));
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Profile &amp; Informed Consent
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          We collect only the fields needed for your wellness dashboard and NHANES-aligned research
          methodology.
        </p>
      </div>

      {savedMsg && (
        <AlertBanner tone="success" title="Profile Updated">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" />
            {savedMsg}
          </span>
        </AlertBanner>
      )}
      {error && <AlertBanner tone="danger">{error}</AlertBanner>}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Personal Information</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="prof-first"
              label="First name"
              value={form.first_name}
              onChange={handleChange('first_name')}
              required
            />
            <Input
              id="prof-last"
              label="Last name"
              value={form.last_name}
              onChange={handleChange('last_name')}
              required
            />
            <Input
              id="prof-dob"
              label="Date of birth"
              type="date"
              value={form.date_of_birth}
              onChange={handleChange('date_of_birth')}
              hint={computedAge !== null ? `Calculated age: ${computedAge} years` : 'Used to compute age'}
            />
            <Select
              id="prof-sex"
              label="Sex (for research methodology)"
              value={form.sex}
              onChange={handleChange('sex')}
              options={[
                { value: '', label: 'Prefer not to say / Select' },
                { value: 'female', label: 'Female' },
                { value: 'male', label: 'Male' },
              ]}
            />
            <Input
              id="prof-height"
              label="Height (cm)"
              type="number"
              min="50"
              max="260"
              step="0.1"
              placeholder="e.g. 170"
              value={form.height_cm}
              onChange={handleChange('height_cm')}
            />
            <Input
              id="prof-weight"
              label="Weight (kg)"
              type="number"
              min="20"
              max="400"
              step="0.1"
              placeholder="e.g. 68"
              value={form.weight_kg}
              onChange={handleChange('weight_kg')}
            />
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Lifestyle Information</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              id="prof-sleep"
              label="Average sleep (hours/night)"
              type="number"
              min="1"
              max="20"
              step="0.5"
              placeholder="e.g. 7.5"
              value={form.avg_sleep_hours}
              onChange={handleChange('avg_sleep_hours')}
            />
            <Select
              id="prof-activity"
              label="Physical activity level"
              value={form.physical_activity_level}
              onChange={handleChange('physical_activity_level')}
              options={[
                { value: '', label: 'Select level' },
                { value: 'sedentary', label: 'Sedentary' },
                { value: 'light', label: 'Light' },
                { value: 'moderate', label: 'Moderate' },
                { value: 'vigorous', label: 'Vigorous' },
              ]}
            />
            <Select
              id="prof-freq"
              label="Exercise frequency"
              value={form.exercise_frequency}
              onChange={handleChange('exercise_frequency')}
              options={[
                { value: '', label: 'Select frequency' },
                { value: '0 days/week', label: '0 days/week' },
                { value: '1–2 days/week', label: '1–2 days/week' },
                { value: '3–4 days/week', label: '3–4 days/week' },
                { value: '5+ days/week', label: '5+ days/week' },
              ]}
            />
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Optional Socioeconomic Research Fields
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Requested only to evaluate demographic parity and NHANES model features. Completely
                optional.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={socioeconomicOptIn}
                onChange={(e) => setSocioeconomicOptIn(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600"
              />
              Consent to share optional fields
            </label>
          </div>

          {socioeconomicOptIn && (
            <div className="grid gap-4 sm:grid-cols-2 pt-2">
              <Select
                id="prof-edu"
                label="Education level"
                value={form.education_level}
                onChange={handleChange('education_level')}
                options={[
                  { value: '', label: 'Select education level' },
                  { value: 'less_than_high_school', label: 'Less than high school' },
                  { value: 'high_school', label: 'High school / GED' },
                  { value: 'some_college', label: 'Some college / Associate degree' },
                  { value: 'college_graduate', label: 'College graduate or above' },
                ]}
              />
              <Select
                id="prof-income"
                label="Income category"
                value={form.income_category}
                onChange={handleChange('income_category')}
                options={[
                  { value: '', label: 'Select income bracket' },
                  { value: 'low', label: 'Lower income bracket' },
                  { value: 'middle', label: 'Middle income bracket' },
                  { value: 'upper_middle', label: 'Upper-middle income bracket' },
                  { value: 'high', label: 'Higher income bracket' },
                ]}
              />
            </div>
          )}
        </Card>

        <div className="flex justify-end">
          <Button type="submit" variant="primary" size="lg" disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile & Preferences'}
          </Button>
        </div>
      </form>

      <Card className="p-6 border-rose-200/80">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-rose-900">Delete Account &amp; Data</h2>
            <p className="text-xs text-slate-600 mt-1">
              Permanently remove your profile, BMI records, and PHQ-9 screening history.
            </p>
          </div>
          {!confirmDelete ? (
            <Button variant="secondary" size="sm" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="h-4 w-4 text-rose-600" />
              Delete My Data
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                Cancel
              </Button>
              <Button variant="danger" size="sm" onClick={handleDelete}>
                Confirm Permanent Delete
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
