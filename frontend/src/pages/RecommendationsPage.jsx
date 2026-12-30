import { useEffect, useState } from 'react';
import { Moon, Activity, Apple, Wind, LifeBuoy } from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { extractApiError } from '../context/AuthContext';
import { AlertBanner, Badge, Card } from '../components/common/UI';

const ICON_MAP = {
  'Sleep Improvement': Moon,
  'Physical Activity': Activity,
  'Balanced Nutrition': Apple,
  'Stress Management': Wind,
  'Professional Support Resources': LifeBuoy,
};

const TONE_MAP = {
  focus: 'warning',
  support: 'success',
  general: 'neutral',
};

export function RecommendationsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardService
      .getRecommendations()
      .then((res) => setData(res))
      .catch((err) => setError(extractApiError(err, 'Could not load recommendations.')));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Personalized Wellness Recommendations
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          General educational wellness suggestions informed by your recorded BMI, sleep, and
          activity profile.
        </p>
      </div>

      <AlertBanner tone="info" title="Educational Information — Not Medical Advice">
        {data?.disclaimer ||
          'These lifestyle suggestions are general educational resources and do not constitute medical treatment or depression treatment.'}
      </AlertBanner>

      {error && <AlertBanner tone="danger">{error}</AlertBanner>}

      <div className="grid gap-5 md:grid-cols-2">
        {(data?.recommendations || []).map((rec) => {
          const Icon = ICON_MAP[rec.category] || Wind;
          const tone = TONE_MAP[rec.priority] || 'neutral';
          return (
            <Card key={rec.category} className="p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h2 className="text-base font-semibold text-slate-900">{rec.category}</h2>
                </div>
                <Badge tone={tone} className="capitalize">
                  {rec.priority}
                </Badge>
              </div>
              <p className="text-sm leading-relaxed text-slate-600">{rec.guidance}</p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
