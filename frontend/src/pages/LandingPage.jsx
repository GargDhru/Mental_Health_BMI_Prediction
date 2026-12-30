import { Link } from 'react-router-dom';
import {
  Scale,
  HeartPulse,
  FlaskConical,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Lock,
  LineChart,
  ChevronDown,
} from 'lucide-react';
import { useState } from 'react';
import { BrandLogo } from '../components/common/BrandLogo';
import { Button, Card, Badge } from '../components/common/UI';

const FAQS = [
  {
    q: 'Is MindBody AI a medical diagnosis tool?',
    a: 'No. MindBody AI is a research and wellness-support prototype. Both adult BMI categories and PHQ-9 screening scores are informational screening tools and do not replace evaluation by a qualified healthcare or mental health professional.',
  },
  {
    q: 'Are machine learning predictions currently active?',
    a: 'No. The ML prediction and Explainable AI modules are architected and ready for integration, but models will only be activated after rigorous training, calibration, and bias evaluation on verified NHANES 2017–2018 datasets.',
  },
  {
    q: 'How is my personal and mental wellness data protected?',
    a: 'Sensitive fields are minimized, collected only with explicit informed consent, and never logged in plaintext. You can review, update, or permanently delete your profile and assessment history at any time.',
  },
  {
    q: 'Why does the platform ask about sleep, activity, and optional demographics?',
    a: 'These factors align with our long-term research question: whether combining BMI with lifestyle and demographic variables improves machine learning predictions of depression screening outcomes without using questionnaire responses as inputs.',
  },
];

export function LandingPage() {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <BrandLogo to="/" />
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-slate-900 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">
              How It Works
            </a>
            <a href="#privacy" className="hover:text-slate-900 transition-colors">
              Privacy
            </a>
            <a href="#faq" className="hover:text-slate-900 transition-colors">
              FAQ
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-white via-slate-50/80 to-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-3xl">
            <Badge tone="success" className="mb-5">
              Research &amp; Wellness-Support Prototype
            </Badge>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl leading-[1.1]">
              Understand Your Body. <span className="text-emerald-600">Support Your Mind.</span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-600 max-w-2xl">
              MindBody AI brings together anthropometric BMI tracking, structured PHQ-9 mental
              wellness screening, lifestyle context, and a transparent, research-grade architecture
              for explainable machine learning.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/register">
                <Button variant="primary" size="lg">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button variant="secondary" size="lg">
                  Explore Platform
                </Button>
              </a>
              <Link to="/login">
                <Button variant="ghost" size="lg">
                  Sign In
                </Button>
              </Link>
            </div>
            <p className="mt-5 text-xs text-slate-500">
              Educational &amp; research prototype only. Not intended for medical diagnosis or crisis care.
            </p>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Built for clarity, scientific integrity, and personal insight
          </h2>
          <p className="mt-3 text-slate-600">
            Every module separates direct screening measurements from experimental machine learning research.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <Card className="p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100">
              <Scale className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-lg font-semibold text-slate-900">BMI Analysis &amp; Trends</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Compute adult Body Mass Index with standard WHO/CDC category thresholds, visual range
              indicators, clear screening context, and longitudinal trend charts.
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700 border border-sky-100">
              <HeartPulse className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-lg font-semibold text-slate-900">Mental Wellness Screening</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Guided 9-item PHQ-9 questionnaire with progress tracking, standard severity bands
              (Minimal to Severe), historical records, and professional support resources.
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-800 border border-slate-200">
              <FlaskConical className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-lg font-semibold text-slate-900">AI-Powered Research Layer</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Modular inference and SHAP explainability architecture designed for NHANES 2017–2018
              models—strictly free of target leakage and unverified accuracy claims.
            </p>
          </Card>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
              How MindBody AI Works
            </h2>
            <p className="mt-3 text-slate-600">
              A structured workflow from informed consent to longitudinal wellness tracking.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {[
              {
                step: '01',
                title: 'Consent & Profile',
                desc: 'Create an account with explicit informed consent and optional demographic & lifestyle context.',
              },
              {
                step: '02',
                title: 'BMI Measurement',
                desc: 'Log height and weight to view your adult BMI category, indicator, and historical trend.',
              },
              {
                step: '03',
                title: 'PHQ-9 Check-In',
                desc: 'Complete the 9-item screening questionnaire step-by-step with clear severity interpretation.',
              },
              {
                step: '04',
                title: 'Insights & Guidance',
                desc: 'Review your wellness dashboard, educational recommendations, and research model status.',
              },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5">
                <span className="text-xs font-bold tracking-widest text-emerald-600">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-base font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform Benefits & Privacy */}
      <section id="privacy" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-2">
          <Card className="p-7">
            <div className="flex items-center gap-2.5 text-emerald-700">
              <LineChart className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-wider">Platform Benefits</span>
            </div>
            <h3 className="mt-3 text-xl font-semibold text-slate-900">
              Designed for transparent wellness &amp; reproducible research
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-600">
              {[
                'Real persisted personal records—never fabricated demo statistics',
                'Clear distinction between validated PHQ-9 screening and experimental ML models',
                'Actionable, non-clinical wellness education across sleep, movement, and nutrition',
                'Leakage-safe research architecture aligned with NHANES 2017–2018 methodology',
              ].map((text) => (
                <li key={text} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-7">
            <div className="flex items-center gap-2.5 text-slate-700">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Privacy &amp; Data Protection
              </span>
            </div>
            <h3 className="mt-3 text-xl font-semibold text-slate-900">
              Sensitive health data handled with care
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-600">
              {[
                'Data minimization: only fields tied to a clear feature or research purpose',
                'Explicit informed consent required before collecting personal or socioeconomic data',
                'Password hashing (bcrypt) and JWT authentication in the FastAPI backend',
                'Full user control to update profile data or permanently delete your account',
              ].map((text) => (
                <li key={text} className="flex items-start gap-2.5">
                  <Lock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-slate-200/80 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl text-center">
            Frequently Asked Questions
          </h2>
          <div className="mt-8 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl border border-slate-200 bg-slate-50/50 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-slate-900 cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 text-slate-500 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm leading-relaxed text-slate-600">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
          <BrandLogo to="/" />
          <p className="text-xs text-slate-500 max-w-md">
            MindBody AI — Research &amp; Wellness-Support Prototype. Not a medical device or clinical
            diagnosis tool.
          </p>
        </div>
      </footer>
    </div>
  );
}
