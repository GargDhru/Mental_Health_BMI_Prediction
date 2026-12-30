import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeartPulse, FlaskConical, PhoneCall, ArrowRight } from 'lucide-react';
import { assessmentService } from '../services/assessmentService';
import { extractApiError } from '../context/AuthContext';
import { AlertBanner, Badge, Button, Card, EmptyState } from '../components/common/UI';

export function ResultsPage() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    assessmentService
      .getHistory()
      .then((data) => setAssessments(data))
      .catch((err) => setError(extractApiError(err, 'Could not load screening history.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading results...</div>;
  }

  const latest = assessments[0] || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Screening Results &amp; History
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Direct PHQ-9 screening scores are kept strictly separate from future ML predictions.
          </p>
        </div>
        <Link to="/assessment">
          <Button variant="primary" size="sm">
            New PHQ-9 Check-In
          </Button>
        </Link>
      </div>

      {error && <AlertBanner tone="danger">{error}</AlertBanner>}

      {latest ? (
        <>
          {(latest.has_self_harm_flag || latest.total_score >= 10) && (
            <AlertBanner tone="danger" title="Support & Professional Care Guidance">
              <div className="space-y-1.5">
                <p>
                  Your latest PHQ-9 screening indicates elevated symptoms
                  {latest.has_self_harm_flag ? ' or thoughts of self-harm' : ''}. Please consider
                  reaching out to a qualified healthcare or mental health professional.
                </p>
                <p className="inline-flex items-center gap-1.5 font-medium">
                  <PhoneCall className="h-4 w-4" />
                  If you are in immediate distress, contact local emergency services or a crisis
                  helpline (e.g., 988 in the US/Canada, or your local national helpline).
                </p>
              </div>
            </AlertBanner>
          )}

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="p-6 lg:col-span-2 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Latest PHQ-9 Screening Score
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-4xl font-semibold text-slate-900">
                      {latest.total_score}
                    </span>
                    <span className="text-sm text-slate-500">/ 27</span>
                  </div>
                </div>
                <Badge tone={latest.tone} className="text-sm px-3 py-1">
                  {latest.severity_band}
                </Badge>
              </div>

              <p className="text-sm leading-relaxed text-slate-600">{latest.interpretation}</p>

              <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4 text-xs text-slate-600">
                <strong>Severity Reference:</strong> 0–4 Minimal • 5–9 Mild • 10–14 Moderate • 15–19
                Moderately severe • 20–27 Severe. {latest.disclaimer}
              </div>
            </Card>

            <Card className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FlaskConical className="h-4 w-4 text-slate-700" />
                  <h2 className="text-sm font-semibold text-slate-900">ML Research Layer</h2>
                </div>
                <Badge tone="warning">Pending</Badge>
              </div>
              <p className="text-xs leading-relaxed text-slate-600">
                ML model integration is pending research validation. No predicted probabilities or
                AI risk scores are generated until NHANES models are trained and calibrated.
              </p>
              <Link
                to="/research"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
              >
                Inspect ML Architecture <ArrowRight className="h-3 w-3" />
              </Link>
            </Card>
          </div>

          <Card className="p-6">
            <h2 className="text-base font-semibold text-slate-900 mb-4">Assessment History</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="pb-2 font-medium">Completed</th>
                    <th className="pb-2 font-medium">Instrument</th>
                    <th className="pb-2 font-medium">Total Score</th>
                    <th className="pb-2 font-medium">Severity Band</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assessments.map((a) => (
                    <tr key={a.id}>
                      <td className="py-3 text-slate-600">
                        {new Date(a.completed_at).toLocaleString()}
                      </td>
                      <td className="py-3 font-medium text-slate-800">{a.assessment_type}</td>
                      <td className="py-3 font-semibold text-slate-900">{a.total_score} / 27</td>
                      <td className="py-3">
                        <Badge tone={a.tone}>{a.severity_band}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      ) : (
        <Card className="p-8">
          <EmptyState
            icon={HeartPulse}
            title="No screening results yet"
            description="Complete the 9-item PHQ-9 questionnaire to view your screening score, severity band, and history."
            action={
              <Link to="/assessment">
                <Button variant="primary">Start PHQ-9 Screening</Button>
              </Link>
            }
          />
        </Card>
      )}
    </div>
  );
}
