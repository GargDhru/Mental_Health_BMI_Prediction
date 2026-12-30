import { useEffect, useState } from 'react';
import { FlaskConical, ShieldAlert, Cpu, BarChart3 } from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { AlertBanner, Badge, Card, EmptyState } from '../components/common/UI';

const PLANNED_MODELS = [
  { key: 'logistic_regression', name: 'Logistic Regression', role: 'Interpretable linear baseline' },
  { key: 'decision_tree', name: 'Decision Tree', role: 'Non-linear rule-based baseline' },
  { key: 'random_forest', name: 'Random Forest', role: 'Bagged ensemble benchmark' },
  { key: 'svm', name: 'Support Vector Machine (SVM)', role: 'Margin-based classifier' },
  { key: 'xgboost', name: 'XGBoost', role: 'Gradient-boosted trees benchmark' },
];

export function ResearchInsightsPage() {
  const [mlStatus, setMlStatus] = useState(null);
  const [research, setResearch] = useState(null);

  useEffect(() => {
    dashboardService.getMLStatus().then(setMlStatus).catch(() => {});
    dashboardService.getResearchSummary().then(setResearch).catch(() => {});
  }, []);

  const experiments = research?.experiments || [];
  const summary = research?.summary || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Research &amp; Explainable AI (XAI)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            NHANES 2017–2018 depression screening research benchmarks and SHAP architecture.
          </p>
        </div>
        <Badge tone="warning" className="px-3 py-1 text-xs">
          {mlStatus?.status === 'pending_research_validation'
            ? 'Clinical Inference Pending Validation'
            : 'Research Prototype'}
        </Badge>
      </div>

      <AlertBanner tone="warning" title="ML Clinical Integration Notice">
        <strong>
          {mlStatus?.message || 'ML model integration is pending research validation.'}
        </strong>{' '}
        Any metrics shown below are strictly empirical cross-sectional research benchmarks on
        NHANES 2017–2018—not individual clinical predictions.
      </AlertBanner>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6 space-y-3">
          <div className="flex items-center gap-2 text-slate-800">
            <FlaskConical className="h-4 w-4" />
            <h2 className="text-base font-semibold">Research Question &amp; Cohort</h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            <strong>Primary Question:</strong> Can BMI, combined with demographic and lifestyle
            factors, improve machine learning predictions of depression screening outcomes (PHQ-9 ≥
            10)?
          </p>
          {summary ? (
            <p className="text-xs text-slate-600">
              Evaluated NHANES 2017–2018 cohort: <strong>n = {summary.cohort_n}</strong> adults
              (positive screening rate:{' '}
              <strong>{(summary.positive_rate * 100).toFixed(2)}%</strong>). Top held-out ROC-AUC:{' '}
              <strong>{Number(summary.best_test_roc_auc).toFixed(4)}</strong> (
              {summary.best_model}, Experiment {summary.best_experiment}).
            </p>
          ) : (
            <p className="text-xs text-slate-500">
              Dataset: NHANES 2017–2018 (<code>BMX_J</code>, <code>DPQ_J</code>,{' '}
              <code>DEMO_J</code>, <code>PAQ_J</code>, <code>SLQ_J</code>).
            </p>
          )}
        </Card>

        <Card className="p-6 space-y-3">
          <div className="flex items-center gap-2 text-rose-700">
            <ShieldAlert className="h-4 w-4" />
            <h2 className="text-base font-semibold text-slate-900">Target Leakage Prevention</h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            PHQ-9 questionnaire responses are strictly excluded from ML model inputs when predicting
            the PHQ-9 ≥ 10 screening outcome. Only anthropometric, demographic, and lifestyle
            variables are permitted.
          </p>
        </Card>
      </div>

      {/* Real NHANES Benchmark Table */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="h-4 w-4 text-slate-700" />
          <h2 className="text-base font-semibold text-slate-900">
            NHANES 2017–2018 Held-Out Test Benchmarks
          </h2>
        </div>

        {experiments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="pb-2 font-medium">Exp</th>
                  <th className="pb-2 font-medium">Model</th>
                  <th className="pb-2 font-medium">ROC-AUC</th>
                  <th className="pb-2 font-medium">PR-AUC</th>
                  <th className="pb-2 font-medium">F1</th>
                  <th className="pb-2 font-medium">Brier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {experiments.map((row) => (
                  <tr key={`${row.experiment}-${row.model}`}>
                    <td className="py-2 text-slate-600">Exp {row.experiment}</td>
                    <td className="py-2 font-medium text-slate-900">{row.model}</td>
                    <td className="py-2 text-slate-700">
                      {Number(row.test_roc_auc).toFixed(4)}
                    </td>
                    <td className="py-2 text-slate-700">
                      {Number(row.test_pr_auc).toFixed(4)}
                    </td>
                    <td className="py-2 text-slate-700">{Number(row.test_f1).toFixed(4)}</td>
                    <td className="py-2 text-slate-700">
                      {Number(row.brier_score).toFixed(4)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={BarChart3}
            title="Research Benchmarks Not Loaded"
            description="Run the Phase 5 NHANES pipeline to populate empirical experiment results."
          />
        )}
      </Card>

      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Cpu className="h-4 w-4 text-slate-700" />
          <h2 className="text-base font-semibold text-slate-900">
            Model Interfaces &amp; Individual SHAP Explainability
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PLANNED_MODELS.map((m) => (
            <div
              key={m.key}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4"
            >
              <p className="text-sm font-semibold text-slate-900">{m.name}</p>
              <p className="mt-1 text-xs text-slate-500">{m.role}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
