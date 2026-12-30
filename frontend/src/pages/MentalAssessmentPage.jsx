import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { assessmentService } from '../services/assessmentService';
import { extractApiError } from '../context/AuthContext';
import { PHQ9_OPTIONS, PHQ9_QUESTIONS } from '../utils/healthCalculations';
import { AlertBanner, Button, Card } from '../components/common/UI';

export function MentalAssessmentPage() {
  const navigate = useNavigate();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState(Array(PHQ9_QUESTIONS.length).fill(null));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const totalQuestions = PHQ9_QUESTIONS.length;
  const currentAnswer = answers[currentIdx];
  const progressPercent = Math.round(((currentIdx + 1) / totalQuestions) * 100);

  const selectOption = (value) => {
    const next = [...answers];
    next[currentIdx] = value;
    setAnswers(next);
    setError('');
  };

  const handleNext = () => {
    if (currentAnswer === null) {
      setError('Please select an option before continuing.');
      return;
    }
    setError('');
    setCurrentIdx((i) => Math.min(totalQuestions - 1, i + 1));
  };

  const handlePrev = () => {
    setError('');
    setCurrentIdx((i) => Math.max(0, i - 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (answers.some((a) => a === null)) {
      setError('Please answer all 9 questions before submitting.');
      return;
    }
    setSubmitting(true);
    try {
      await assessmentService.submitPHQ9(answers);
      navigate('/results');
    } catch (err) {
      setError(extractApiError(err, 'Failed to submit assessment.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Mental Wellness Screening (PHQ-9)
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Over the last 2 weeks, how often have you been bothered by any of the following problems?
        </p>
      </div>

      <AlertBanner tone="warning" title="Screening Tool — Not a Clinical Diagnosis">
        The PHQ-9 is a standardized screening questionnaire, not a medical diagnosis. If you are in
        crisis or having thoughts of self-harm, please contact local emergency services or a
        qualified mental health helpline immediately.
      </AlertBanner>

      <Card className="p-6 sm:p-8">
        <div className="mb-6 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>
              Question {currentIdx + 1} of {totalQuestions}
            </span>
            <span>{progressPercent}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Item {currentIdx + 1}
            </p>
            <h2 className="mt-1.5 text-lg font-medium text-slate-900 leading-snug">
              {PHQ9_QUESTIONS[currentIdx]}
            </h2>
          </div>

          <div className="space-y-2.5">
            {PHQ9_OPTIONS.map((opt) => {
              const selected = currentAnswer === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => selectOption(opt.value)}
                  className={`flex w-full items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm transition-all cursor-pointer ${
                    selected
                      ? 'border-slate-900 bg-slate-900 text-white shadow-2xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span className="font-medium">{opt.label}</span>
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                      selected ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {opt.value}
                  </span>
                </button>
              );
            })}
          </div>

          {error && <AlertBanner tone="danger">{error}</AlertBanner>}

          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
            <Button variant="secondary" onClick={handlePrev} disabled={currentIdx === 0}>
              <ArrowLeft className="h-4 w-4" />
              Previous
            </Button>

            {currentIdx < totalQuestions - 1 ? (
              <Button variant="primary" onClick={handleNext}>
                Next
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" variant="emerald" disabled={submitting}>
                <CheckCircle2 className="h-4 w-4" />
                {submitting ? 'Submitting...' : 'Submit Screening'}
              </Button>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}
