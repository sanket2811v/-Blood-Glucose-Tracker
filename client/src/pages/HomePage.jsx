import {
  Activity,
  ArrowRight,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Droplet,
  FileBarChart2,
  History,
  LayoutDashboard,
  Lock,
  ShieldCheck,
  Smartphone,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Footer from '../components/landing/Footer.jsx';
import Navbar from '../components/landing/Navbar.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const SERVICES = [
  {
    icon: Clock,
    title: 'Daily Glucose Tracking',
    description:
      'Record blood glucose readings in mg/dL across four structured daily mealtime slots.',
  },
  {
    icon: History,
    title: 'Reading History',
    description:
      'View, filter by specific date or date range, edit, and manage previously recorded readings.',
  },
  {
    icon: LayoutDashboard,
    title: 'Personal Dashboard',
    description:
      'Access your month-to-date summary and most recent glucose measurements in one place.',
  },
  {
    icon: CalendarCheck,
    title: 'Daily Reports',
    description:
      'Review total count, highest, lowest, and average readings for any selected calendar date.',
  },
  {
    icon: FileBarChart2,
    title: 'Monthly Reports',
    description:
      'Understand month-to-date and previous-month patterns with accurate individual-reading averages.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Account',
    description:
      'Access your private records through authenticated accounts protected by HttpOnly cookies.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create Your Account',
    description:
      'Register in seconds with your name, email, and a secure password to establish your private tracker.',
  },
  {
    step: '02',
    title: 'Record Your Glucose Readings',
    description:
      'Log readings for Morning (Fasting), After Breakfast, After Lunch, and After Dinner in mg/dL.',
  },
  {
    step: '03',
    title: 'Review Your Reports',
    description:
      'Explore your reading history, filter by date, and check Daily, Month-to-Date, and Previous-Month reports.',
  },
];

const FEATURES = [
  { icon: Lock, label: 'Secure authentication with HttpOnly JWT cookies' },
  { icon: Clock, label: 'Four structured daily mealtime reading slots' },
  { icon: History, label: 'Filterable, chronologically ordered reading history' },
  { icon: CheckCircle2, label: 'Strict 40–600 mg/dL integer & date validation' },
  { icon: CalendarCheck, label: 'Daily reports for any selected date' },
  { icon: BarChart3, label: 'Month-to-date & previous-month analytics' },
  { icon: ShieldCheck, label: 'Strict user-specific data privacy & isolation' },
  { icon: Smartphone, label: 'Responsive mobile-first design across devices' },
];

function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#172033]">
      <Navbar />

      {/* Section 2: Hero */}
      <section
        id="home"
        className="relative overflow-hidden border-b border-[#E2E8F0] bg-gradient-to-b from-white via-[#F8FAFC] to-[#F8FAFC] py-14 sm:py-20 lg:py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#14B8A6]/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 -left-24 h-72 w-72 rounded-full bg-[#0D9488]/10 blur-3xl"
        />

        <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#0D9488]/20 bg-[#0D9488]/8 px-3.5 py-1.5 text-xs font-semibold text-[#0F766E]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Personal Blood Glucose Companion</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#172033] leading-[1.15]">
              Take Control of Your{' '}
              <span className="text-[#0D9488]">Blood Glucose</span> Journey
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[#64748B] max-w-xl">
              Track your daily glucose readings, understand your trends, and stay
              informed with a simple, private, and secure tracking experience.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  className="btn-3d min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-[#0F766E]"
                >
                  <span>Open Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="btn-3d min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D9488] px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-[#0F766E]"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/login"
                    className="min-h-[48px] inline-flex items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-6 py-3 text-sm sm:text-base font-semibold text-[#172033] shadow-xs transition-colors hover:bg-slate-50"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-[#64748B]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />4 Daily Slots
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                Daily &amp; Monthly Reports
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                Private &amp; Secure
              </span>
            </div>
          </div>

          {/* 3D Interactive Healthcare Preview Visual */}
          <div className="lg:col-span-6 perspective-1200">
            <div className="relative mx-auto max-w-lg">
              <div className="hero-3d-card rounded-3xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D9488] text-white">
                      <Droplet className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#172033]">
                        Daily Overview
                      </p>
                      <p className="text-[11px] text-[#64748B]">
                        Sample Tracker Preview
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#16A34A]/10 px-2.5 py-1 text-[11px] font-semibold text-[#16A34A]">
                    In Range
                  </span>
                </div>

                {/* Stylized SVG Glucose Curve */}
                <div className="mt-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <div className="flex items-center justify-between text-xs text-[#64748B] mb-2">
                    <span className="font-semibold text-[#172033]">
                      Daily Mealtime Pattern
                    </span>
                    <span>mg/dL</span>
                  </div>
                  <svg
                    viewBox="0 0 320 96"
                    className="w-full h-24 overflow-visible"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient id="sweetyCurveFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#0D9488" stopOpacity="0.24" />
                        <stop offset="100%" stopColor="#0D9488" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 10 68 C 60 66, 80 34, 115 36 C 155 38, 175 24, 215 28 C 255 32, 275 48, 310 42 L 310 92 L 10 92 Z"
                      fill="url(#sweetyCurveFill)"
                    />
                    <path
                      d="M 10 68 C 60 66, 80 34, 115 36 C 155 38, 175 24, 215 28 C 255 32, 275 48, 310 42"
                      fill="none"
                      stroke="#0D9488"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <circle cx="10" cy="68" r="4.5" fill="#FFFFFF" stroke="#0D9488" strokeWidth="2.5" />
                    <circle cx="115" cy="36" r="4.5" fill="#FFFFFF" stroke="#0D9488" strokeWidth="2.5" />
                    <circle cx="215" cy="28" r="4.5" fill="#FFFFFF" stroke="#14B8A6" strokeWidth="2.5" />
                    <circle cx="310" cy="42" r="4.5" fill="#FFFFFF" stroke="#0D9488" strokeWidth="2.5" />
                  </svg>
                  <div className="mt-1 flex justify-between text-[10px] font-medium text-[#64748B]">
                    <span>Fasting</span>
                    <span>Breakfast</span>
                    <span>Lunch</span>
                    <span>Dinner</span>
                  </div>
                </div>

                {/* Slot rows */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                    <p className="text-[11px] font-medium text-[#64748B]">
                      Morning (Fasting)
                    </p>
                    <p className="mt-0.5 text-lg font-bold text-[#172033]">
                      96 <span className="text-xs font-normal text-[#64748B]">mg/dL</span>
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                    <p className="text-[11px] font-medium text-[#64748B]">
                      After Lunch
                    </p>
                    <p className="mt-0.5 text-lg font-bold text-[#172033]">
                      132 <span className="text-xs font-normal text-[#64748B]">mg/dL</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Floating 3D badges */}
              <div className="animate-float-slow hidden sm:flex items-center gap-2.5 rounded-2xl border border-[#E2E8F0] bg-white px-4 py-2.5 shadow-lg absolute -left-6 -bottom-5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0D9488]/10 text-[#0D9488]">
                  <TrendingUp className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-[11px] text-[#64748B]">Monthly Average</p>
                  <p className="text-sm font-bold text-[#172033]">114.0 mg/dL</p>
                </div>
              </div>

              <div className="animate-float-delayed hidden sm:flex items-center gap-2 rounded-2xl border border-[#E2E8F0] bg-white px-3.5 py-2 shadow-lg absolute -right-4 -top-4">
                <ShieldCheck className="h-4 w-4 text-[#0D9488]" />
                <span className="text-xs font-semibold text-[#172033]">
                  Private &amp; Encrypted
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: About */}
      <section id="about" className="py-16 sm:py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0D9488]">
              About Sweety
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
              Your personal companion for simple and organized blood glucose
              tracking.
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[#64748B]">
              Sweety helps you build a consistent daily logging habit without
              spreadsheets or clutter. Record readings at key mealtime intervals,
              revisit past logs anytime, and view clear summaries over days and
              months.
            </p>
            <ul className="space-y-3 text-sm text-[#172033]">
              {[
                'Keep daily glucose readings neatly organized in one place',
                'Track measurements by mealtime slot across the day',
                'Filter and review historical records with date-only accuracy',
                'Understand reading patterns through Daily & Monthly reports',
                'Maintain private, user-isolated records in your own account',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#0D9488] mt-0.5 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="card-3d rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0D9488]/10 text-[#0D9488]">
                  <Activity className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#172033]">
                    Built for Clarity &amp; Consistency
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Four structured slots per day, 40–600 mg/dL validation
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                {[
                  { slot: 'Morning (Fasting)', range: 'Slot 1' },
                  { slot: 'After Breakfast', range: 'Slot 2' },
                  { slot: 'After Lunch', range: 'Slot 3' },
                  { slot: 'After Dinner', range: 'Slot 4' },
                ].map((item) => (
                  <div
                    key={item.slot}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                  >
                    <p className="text-[11px] font-semibold text-[#0D9488]">
                      {item.range}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#172033]">
                      {item.slot}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Services */}
      <section
        id="services"
        className="border-y border-[#E2E8F0] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0D9488]">
              Services
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
              What You Can Do With Sweety
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#64748B]">
              Focused tools to record, review, and summarize your personal blood
              glucose logs.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="card-3d rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC]/60 p-6"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0D9488]/10 text-[#0D9488]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#172033]">
                  {title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: How It Works */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0D9488]">
              Simple Workflow
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
              How It Works
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="card-3d rounded-2xl border border-[#E2E8F0] bg-white p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0D9488] text-sm font-bold text-white shadow-sm">
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-[#172033]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Features */}
      <section
        id="features"
        className="border-y border-[#E2E8F0] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0D9488]">
              Key Capabilities
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
              Everything You Need to Stay Organized
            </h2>
            <p className="mt-2 text-sm text-[#64748B]">
              Designed as a personal tracking log — never a substitute for
              professional medical advice or diagnosis.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-start gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0D9488]/10 text-[#0D9488] shrink-0">
                  <Icon className="h-4 w-4" />
                </div>
                <p className="text-sm font-medium text-[#172033] leading-snug">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7: Call to Action */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="card-3d rounded-3xl bg-[#0D9488] px-6 py-10 sm:px-12 sm:py-12 text-center text-white">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Start Your Glucose Tracking Journey Today
            </h2>
            <p className="mt-3 text-sm sm:text-base text-teal-50 max-w-xl mx-auto">
              Create your account and keep your daily glucose readings organized
              in one secure place.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to={isAuthenticated ? '/dashboard' : '/register'}
                className="min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm sm:text-base font-bold text-[#0F766E] shadow-md transition-transform hover:-translate-y-0.5"
              >
                <span>
                  {isAuthenticated
                    ? 'Go to Your Dashboard'
                    : 'Create Your Free Account'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Contact */}
      <section
        id="contact"
        className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-14 sm:py-16"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0D9488]">
            Project Information
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#172033]">
            Questions or Feedback?
          </h2>
          <p className="text-sm text-[#64748B] max-w-xl mx-auto">
            Sweety – Blood Glucose Tracker is developed as part of the Kenpath
            Junior Full Stack Developer technical assessment. Review API
            documentation in <code className="rounded bg-slate-200/70 px-1.5 py-0.5 text-xs text-[#172033]">docs/API.md</code> or sign in to explore the tracker.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default HomePage;
