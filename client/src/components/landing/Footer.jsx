import { Droplet } from 'lucide-react';
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="border-t border-[#E2E8F0] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D9488] text-white">
                <Droplet className="h-5 w-5" />
              </div>
              <span className="text-base font-bold text-[#172033]">
                Sweety – Blood Glucose Tracker
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#64748B] max-w-xs">
              Your personal companion for organized daily blood glucose logging,
              history filtering, and clear daily or monthly reports.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#172033]">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#64748B]">
              <li>
                <a href="#home" className="hover:text-[#0D9488] transition-colors">
                  Home
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#0D9488] transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#0D9488] transition-colors">
                  Services
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-[#0D9488] transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="#contact" className="hover:text-[#0D9488] transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#172033]">
              Account
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#64748B]">
              <li>
                <Link to="/login" className="hover:text-[#0D9488] transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#0D9488] transition-colors">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[#E2E8F0] pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#64748B]">
          <p>
            &copy; {new Date().getFullYear()} Sweety – Blood Glucose Tracker. All
            rights reserved.
          </p>
          <p>For personal glucose logging &amp; tracking only — not medical advice.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
