import { Activity, ArrowRight, CheckCircle2, Droplet, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-teal-50 flex items-center justify-center px-4 py-12">
      <main className="w-full max-w-2xl bg-white/90 backdrop-blur-sm border border-slate-200/80 rounded-2xl shadow-lg p-8 sm:p-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
            <Droplet className="h-6 w-6" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-medium text-teal-700 border border-teal-200">
            <Activity className="h-3.5 w-3.5" />
            Sweety · Single-Port Architecture
          </span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Sweety – Blood Glucose Tracker
        </h1>
        <p className="mt-2 text-lg text-slate-600">
          Your personal glucose tracking companion.
        </p>

        <div className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex items-center gap-3">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <p className="text-sm sm:text-base font-medium text-emerald-900">
            Application is running successfully.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 transition-colors"
            >
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 transition-colors"
              >
                Sign in
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Create account
              </Link>
            </>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <Activity className="h-4 w-4 text-teal-600" />
              Tech Stack Ready
            </div>
            <p className="mt-1 text-xs text-slate-600">
              React, Vite, Tailwind CSS, React Router, Axios, and Lucide Icons served via Express.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <ShieldCheck className="h-4 w-4 text-teal-600" />
              Same-Origin Auth
            </div>
            <p className="mt-1 text-xs text-slate-600">
              HttpOnly JWT cookies &amp; relative{' '}
              <code className="rounded bg-slate-200/70 px-1 py-0.5 text-[11px] text-slate-800">
                /api
              </code>{' '}
              client.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default HomePage;
