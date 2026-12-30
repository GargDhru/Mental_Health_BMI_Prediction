import { Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

export function BrandLogo({ to = '/', subtitle = false }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs group-hover:bg-emerald-700 transition-colors">
        <Activity className="h-5 w-5" />
      </div>
      <div className="leading-tight">
        <span className="block text-base font-semibold tracking-tight text-slate-900">
          MindBody <span className="text-emerald-600">AI</span>
        </span>
        {subtitle && (
          <span className="block text-[11px] font-medium text-slate-500">
            Wellness &amp; Research Platform
          </span>
        )}
      </div>
    </Link>
  );
}
