import { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Scale } from 'lucide-react';
import { bmiService } from '../services/bmiService';
import { extractApiError, useAuth } from '../context/AuthContext';
import { AlertBanner, Badge, Button, Card, EmptyState, Input } from '../components/common/UI';

function BMIIndicatorBar({ bmi }) {
  const clamped = Math.min(40, Math.max(14, bmi));
  const percent = ((clamped - 14) / (40 - 14)) * 100;

  return (
    <div className="space-y-2">
      <div className="relative h-3 w-full rounded-full overflow-hidden flex">
        <div className="bg-amber-300" style={{ width: '17.3%' }} title="Underweight (<18.5)" />
        <div className="bg-emerald-500" style={{ width: '25%' }} title="Normal (18.5–24.9)" />
        <div className="bg-amber-400" style={{ width: '19.2%' }} title="Overweight (25.0–29.9)" />
        <div className="bg-rose-500 flex-1" title="Obesity (≥30.0)" />
      </div>
      <div className="relative h-4">
        <div
          className="absolute -translate-x-1/2 flex flex-col items-center"
          style={{ left: `${percent}%` }}
        >
          <div className="h-2.5 w-2.5 rotate-45 bg-slate-900" />
          <span className="mt-0.5 text-[11px] font-semibold text-slate-900">{bmi}</span>
        </div>
      </div>
      <div className="flex justify-between text-[11px] text-slate-500">
        <span>&lt;18.5 Underweight</span>
        <span>18.5–24.9 Normal</span>
        <span>25.0–29.9 Overweight</span>
        <span>≥30 Obesity</span>
      </div>
    </div>
  );
}

export function BMIPage() {
  const { profile, refreshProfile } = useAuth();
  const [bmiRecords, setBmiRecords] = useState([]);
  const [heightCm, setHeightCm] = useState(profile?.height_cm ?? '');
  const [weightKg, setWeightKg] = useState(profile?.weight_kg ?? '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    bmiService
      .getHistory()
      .then((records) => setBmiRecords(records))
      .catch((err) => setError(extractApiError(err, 'Could not load BMI history.')));
  }, []);

  const latestResult = bmiRecords[0] || null;

  const handleCalculate = async (e) => {
    e.preventDefault();
    setError('');
    const h = Number(heightCm);
    const w = Number(weightKg);
    if (!h || h < 50 || h > 260) {
      setError('Please enter a valid height in centimeters (50–260 cm).');
      return;
    }
    if (!w || w < 20 || w > 400) {
      setError('Please enter a valid weight in kilograms (20–400 kg).');
      return;
    }
    setSubmitting(true);
    try {
      const created = await bmiService.calculate(h, w);
      setBmiRecords((prev) => [created, ...prev]);
      await refreshProfile();
    } catch (err) {
      setError(extractApiError(err, 'Failed to calculate BMI.'));
    } finally {
      setSubmitting(false);
    }
  };

  const chartData = [...bmiRecords]
    .slice(0, 12)
    .reverse()
    .map((r) => ({
      date: new Date(r.recorded_at).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
      bmi: r.bmi_value,
    }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">BMI Analysis</h1>
        <p className="mt-1 text-sm text-slate-600">
          Calculate adult Body Mass Index (Weight in kg / Height in m²) and track longitudinal
          trends.
        </p>
      </div>

      <AlertBanner tone="info" title="Adult Screening Context">
        Standard adult BMI categories (&lt;18.5, 18.5–24.9, 25.0–29.9, ≥30.0) are{' '}
        <strong>not suitable for children and adolescents</strong>. BMI is a screening measure and
        does not directly assess body composition or overall clinical health.
      </AlertBanner>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="p-6 lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">Calculate &amp; Log BMI</h2>
          <form onSubmit={handleCalculate} className="mt-4 space-y-4">
            {error && <AlertBanner tone="danger">{error}</AlertBanner>}
            <Input
              id="bmi-height"
              label="Height (cm)"
              type="number"
              step="0.1"
              placeholder="e.g. 172"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              required
            />
            <Input
              id="bmi-weight"
              label="Weight (kg)"
              type="number"
              step="0.1"
              placeholder="e.g. 68.5"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
            <Button type="submit" variant="primary" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'Calculating...' : 'Calculate & Save BMI'}
            </Button>
          </form>
        </Card>

        <Card className="p-6 lg:col-span-3 flex flex-col justify-center">
          {latestResult ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Current BMI Result
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-4xl font-semibold text-slate-900">
                      {latestResult.bmi_value}
                    </span>
                    <span className="text-sm text-slate-500">kg/m²</span>
                  </div>
                </div>
                <Badge tone={latestResult.tone} className="text-sm px-3 py-1">
                  {latestResult.category}
                </Badge>
              </div>

              <BMIIndicatorBar bmi={latestResult.bmi_value} />

              <p className="text-sm leading-relaxed text-slate-600">
                {latestResult.interpretation}
              </p>
            </div>
          ) : (
            <EmptyState
              icon={Scale}
              title="No BMI calculated yet"
              description="Enter your height and weight on the left to compute your BMI and see the adult category indicator."
            />
          )}
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Historical Trend</h2>
          {chartData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="bmi"
                    stroke="#059669"
                    strokeWidth={2}
                    dot={{ r: 4, fill: '#059669' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              icon={Scale}
              title="No historical trend"
              description="Your BMI trend chart will appear after you log your first measurement."
            />
          )}
        </Card>

        <Card className="p-6">
          <h2 className="text-base font-semibold text-slate-900 mb-4">BMI History Log</h2>
          {bmiRecords.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="pb-2 font-medium">Date</th>
                    <th className="pb-2 font-medium">Height / Weight</th>
                    <th className="pb-2 font-medium">BMI</th>
                    <th className="pb-2 font-medium">Category</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bmiRecords.map((rec) => (
                    <tr key={rec.id}>
                      <td className="py-2.5 text-slate-600">
                        {new Date(rec.recorded_at).toLocaleDateString()}
                      </td>
                      <td className="py-2.5 text-slate-600">
                        {rec.height_cm} cm / {rec.weight_kg} kg
                      </td>
                      <td className="py-2.5 font-semibold text-slate-900">{rec.bmi_value}</td>
                      <td className="py-2.5">
                        <Badge tone={rec.tone}>{rec.category}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={Scale}
              title="No records yet"
              description="Saved BMI measurements will appear here chronologically."
            />
          )}
        </Card>
      </div>
    </div>
  );
}
