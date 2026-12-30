import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Scale,
  HeartPulse,
  Moon,
  Activity,
  FlaskConical,
  ArrowRight,
  Sparkles,
  Plus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { dashboardService } from '../services/dashboardService';
import { extractApiError } from '../context/AuthContext';
import { Badge, Button, Card, EmptyState, AlertBanner } from '../components/common/UI';

export function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    dashboardService
      .getSummary()
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, 'Could not load dashboard summary.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading dashboard...</div>;
  }

  if (error) {
    return <AlertBanner tone="danger">{error}</AlertBanner>;
  }

  const latestBmi = summary?.latest_bmi || null;
  const latestAssessment = summary?.latest_assessment || null;
  const bmiHistory = summary?.bmi_history || [];
  const assessmentHistory = summary?.assessment_history || [];

  const chartData = [...bmiHistory]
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Welcome back, {summary?.first_name || 'Research User'}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Your personal wellness overview based on persisted measurements and screenings.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/bmi">
            <Button variant="secondary" size="sm">
              <Plus className="h-4 w-4" />
              Log BMI
            </Button>
          </Link>
          <Link to="/assessment">
            <Button variant="primary" size="sm">
              <HeartPulse className="h-4 w-4" />
              Take PHQ-9 Check
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Latest BMI</span>
            <Scale className="h-4 w-4 text-slate-400" />
          </div>
          {latestBmi ? (
            <>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-semibold text-slate-900">{latestBmi.bmi_value}</span>
                <span className="text-xs text-slate-500">kg/m²</span>
              </div>
              <div className="mt-2">
                <Badge tone={latestBmi.tone}>{latestBmi.category}</Badge>
              </div>
            </>
          ) : (
            <div className="mt-3">
              <p className="text-sm text-slate-500">No BMI logged yet</p>
              <Link
                to="/bmi"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
              >
                Calculate BMI <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Latest PHQ-9 Score</span>
            <HeartPulse className="h-4 w-4 text-slate-400" />
          </div>
          {latestAssessment ? (
            <>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-2xl font-semibold text-slate-900">
                  {latestAssessment.total_score}
                </span>
                <span className="text-xs text-slate-500">/ 27</span>
              </div>
              <div className="mt-2">
                <Badge tone={latestAssessment.tone}>{latestAssessment.severity_band}</Badge>
              </div>
            </>
          ) : (
            <div className="mt-3">
              <p className="text-sm text-slate-500">No screening completed</p>
              <Link
                to="/assessment"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
              >
                Start PHQ-9 <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Average Sleep</span>
            <Moon className="h-4 w-4 text-slate-400" />
          </div>
          {summary?.avg_sleep_hours ? (
            <>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-2xl font-semibold text-slate-900">
                  {summary.avg_sleep_hours}
                </span>
                <span className="text-xs text-slate-500">hrs / night</span>
              </div>
              <p className="mt-2 text-xs text-slate-500">From your lifestyle profile</p>
            </>
          ) : (
            <div className="mt-3">
              <p className="text-sm text-slate-500">Not specified</p>
              <Link
                to="/profile"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
              >
                Update profile <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Physical Activity</span>
            <Activity className="h-4 w-4 text-slate-400" />
          </div>
          {summary?.physical_activity_level ? (
            <>
              <p className="mt-3 text-lg font-semibold text-slate-900 capitalize">
                {summary.physical_activity_level}
              </p>
              <p className="mt-2 text-xs text-slate-500">
                {summary.exercise_frequency || 'Activity level recorded'}
              </p>
            </>
          ) : (
            <div className="mt-3">
              <p className="text-sm text-slate-500">Not specified</p>
              <Link
                to="/profile"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
              >
                Update profile <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          )}
        </Card>
      </div>

      {/* Main Grid: BMI Trend + Assessment History */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">BMI Trend</h2>
              <p className="text-xs text-slate-500">Historical BMI entries over time</p>
            </div>
            <Link to="/bmi" className="text-xs font-semibold text-emerald-700 hover:underline">
              View all
            </Link>
          </div>

          {chartData.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="bmiFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="bmi"
                    stroke="#059669"
                    strokeWidth={2}
                    fill="url(#bmiFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              icon={Scale}
              title="No BMI trend data yet"
              description="Log your height and weight in the BMI Analysis module to track changes over time."
              action={
                <Link to="/bmi">
                  <Button variant="secondary" size="sm">
                    Calculate BMI
                  </Button>
                </Link>
              }
            />
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent Screenings</h2>
              <p className="text-xs text-slate-500">PHQ-9 history</p>
            </div>
            <Link to="/results" className="text-xs font-semibold text-emerald-700 hover:underline">
              History
            </Link>
          </div>

          {assessmentHistory.length > 0 ? (
            <div className="space-y-3">
              {assessmentHistory.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      Score: {item.total_score}/27
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(item.completed_at).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge tone={item.tone}>{item.severity_band}</Badge>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={HeartPulse}
              title="No assessments yet"
              description="Complete a PHQ-9 check-in to record your baseline mental wellness screening."
              action={
                <Link to="/assessment">
                  <Button variant="secondary" size="sm">
                    Start Check-In
                  </Button>
                </Link>
              }
            />
          )}
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center gap-2 text-emerald-700">
            <Sparkles className="h-4 w-4" />
            <h2 className="text-base font-semibold text-slate-900">Wellness Recommendations</h2>
          </div>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Explore general educational guidance tailored to your recorded BMI category, sleep
            duration, and physical activity habits.
          </p>
          <div className="mt-4">
            <Link to="/recommendations">
              <Button variant="secondary" size="sm">
                Explore Guidance
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-slate-700" />
              <h2 className="text-base font-semibold text-slate-900">Research ML Model Status</h2>
            </div>
            <Badge tone="warning">Pending Validation</Badge>
          </div>
          <AlertBanner tone="info" className="mt-3">
            {summary?.ml_status?.message ||
              'ML model integration is pending research validation.'}
          </AlertBanner>
          <div className="mt-4">
            <Link to="/research">
              <Button variant="ghost" size="sm">
                View Research &amp; XAI Architecture
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
