import React from 'react';
import { Smartphone, ShieldCheck, Truck, RefreshCw, Heart } from 'lucide-react';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-purple-950/80 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          {/* Column 1: Brand Info */}
          <div className="md:col-span-1 flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white shadow-md">
                <Smartphone className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white font-heading">
                Imart<span className="text-purple-400"> Devices</span>
              </span>
            </div>
            <p className="text-sm font-semibold text-purple-400">
              Gear up with Imart Devices.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              We bring Computer Village to you. Browse certified smartphones, compare transparent pricing, and estimate device trade-ins with total peace of mind.
            </p>
          </div>

          {/* Column 2: Navigation Links */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4 font-heading">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { name: 'Home', id: 'hero' },
                { name: 'Devices', id: 'devices' },
                { name: 'Swap Estimator', id: 'swap' },
                { name: 'Coming Soon', id: 'coming-soon' },
                { name: 'Contact Us', id: 'contact' },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    onClick={() => onNavigate(link.id)}
                    className="hover:text-purple-400 transition-colors capitalize text-slate-400 hover:underline cursor-pointer"
                  >
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Value Pillars */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4 font-heading">
              Why Imart Devices
            </h4>
            <ul className="space-y-3 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0" />
                <span>Transparent Verified Pricing</span>
              </li>
              <li className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-purple-400 shrink-0" />
                <span>Instant Trade-In Valuation</span>
              </li>
              <li className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-purple-400 shrink-0" />
                <span>Zero Computer Village Stress</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & Store Info */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4 font-heading">
              Computer Village Store
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-2">
              41B Adejoke Plaza (Last Floor), Oshitelu Street, Computer Village, Ikeja. (Landmark: GT Bank)
            </p>
            <a
              href="tel:+2348136344061"
              className="inline-block px-3 py-1.5 rounded-lg bg-purple-950/80 border border-purple-800/80 text-xs font-mono text-purple-300 hover:bg-purple-900 transition-colors"
            >
              📞 +234 813 634 4061
            </a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Imart Devices. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built for Nigerian Tech Enthusiasts <Heart className="w-3.5 h-3.5 text-purple-500 inline fill-purple-500" />
          </p>
        </div>
      </div>
    </footer>
  );
};
