import {
  Activity,
  ArrowLeft,
  CheckCircle2,
  Droplet,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';

function AuthLayout({ title, subtitle, panelTitle, panelSubtitle, children }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
      {/* Top bar with Back to Home & clickable logo */}
      <header className="border-b border-[#E2E8F0] bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D9488] text-white shadow-sm">
              <Droplet className="h-5 w-5" />
            </div>
            <span className="text-base font-bold tracking-tight text-[#172033]">
              Sweety – Blood Glucose Tracker
            </span>
          </Link>

          <Link
            to="/"
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#172033] hover:bg-[#F8FAFC] transition-colors"
          >
            <ArrowLeft className="h-4 w-4 text-[#0D9488]" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Supporting Brand Panel (Desktop) */}
          <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between rounded-3xl bg-[#0D9488] p-8 text-white shadow-xl relative overflow-hidden min-h-[500px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-white/10 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-[#14B8A6]/30 blur-2xl"
            />

            <div className="relative space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Private Health Companion</span>
              </div>
              <h2 className="text-2xl font-bold leading-snug">
                {panelTitle || 'Stay on top of your daily glucose logs'}
              </h2>
              <p className="text-sm leading-relaxed text-teal-50">
                {panelSubtitle ||
                  'Record your readings by mealtime slot and review accurate daily and monthly summaries anytime.'}
              </p>
            </div>

            {/* 3D Mini Preview Card */}
            <div className="relative my-6 rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md p-4 shadow-lg">
              <div className="flex items-center justify-between text-xs text-teal-50 mb-2">
                <span className="font-semibold text-white inline-flex items-center gap-1.5">
                  <Activity className="h-3.5 w-3.5" />
                  Daily Tracking
                </span>
                <span>mg/dL</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl bg-white/15 p-2.5">
                  <span className="block text-[10px] text-teal-100">
                    Fasting
                  </span>
                  <span className="text-base font-bold text-white">95</span>
                </div>
                <div className="rounded-xl bg-white/15 p-2.5">
                  <span className="block text-[10px] text-teal-100">
                    After Lunch
                  </span>
                  <span className="text-base font-bold text-white">128</span>
                </div>
              </div>
            </div>

            <ul className="relative space-y-2.5 text-sm text-teal-50">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-white shrink-0" />
                <span>Four structured daily reading slots</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-white shrink-0" />
                <span>Daily &amp; monthly statistical reports</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-white shrink-0" />
                <span>Secure HttpOnly cookie authentication</span>
              </li>
            </ul>
          </aside>

          {/* Form Card */}
          <div className="lg:col-span-7 mx-auto w-full max-w-md lg:max-w-lg">
            <div className="card-3d rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8 animate-fade-in-up">
              <div className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                  {title}
                </h1>
                <p className="mt-1.5 text-sm text-[#64748B]">{subtitle}</p>
              </div>
              {children}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default AuthLayout;
