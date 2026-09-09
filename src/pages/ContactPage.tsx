import React, { useEffect, useState } from 'react';
import { ArrowLeft, MapPin, Clock, MessageSquare, CheckCircle, Send, Phone, Navigation, ExternalLink } from 'lucide-react';
import { Button } from '../components/common/Button';

interface ContactPageProps {
  onBackToHome: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onBackToHome }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Trade-In Inquiry');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="pt-24 pb-16 min-h-screen w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Back Link */}
        <div className="mb-6">
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 text-xs font-semibold text-rose-900 dark:text-rose-400 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Catalog
          </button>
        </div>

        {/* Header */}
        <div className="bg-rose-50/70 dark:bg-rose-950/50 text-white rounded-3xl p-6 sm:p-12 mb-10  dark:border-rose-900 shadow-lg relative overflow-hidden">
          <div className="max-w-2xl relative z-10">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-heading tracking-tight mb-4 text-slate-900 dark:text-white">
              Get in Touch with iMart Devices
            </h1>
            <p className="text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-relaxed">
              Have questions about an iPhone model, want to verify stock in real-time, or need custom assistance with a device swap? We are here to help.
            </p>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Info cards Column: 1. Store Location, 2. Open Hours, 3. WhatsApp & Calls */}
          <div className="space-y-4">
            {/* 1. Store Location */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-400 flex items-center justify-center mb-4">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold font-heading text-slate-900 dark:text-white mb-1">
                Physical Store Address
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                41B Adejoke Plaza (Last Floor), Oshitelu Street, Computer Village, Ikeja, Lagos.
              </p>
              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 text-[11px] text-rose-900 dark:text-rose-200 font-medium flex items-center gap-2">
                <Navigation className="w-3.5 h-3.5 text-rose-700 dark:text-rose-400 shrink-0" />
                <span><strong>Landmark:</strong> GT Bank, Oshitelu Street</span>
              </div>
            </div>

            {/* 2. Opening Hours */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-400 flex items-center justify-center mb-4">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold font-heading text-slate-900 dark:text-white mb-1">
                Opening Hours
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <strong className="text-slate-800 dark:text-slate-200">Mon – Sat:</strong> 8:30 AM – 7:00 PM<br />
                <strong className="text-slate-800 dark:text-slate-200">Sunday:</strong> Closed (Online WhatsApp Orders Active)
              </p>
            </div>

            {/* 3. Chat on WhatsApp & Call Support */}
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold font-heading text-slate-900 dark:text-white">
                    Chat on WhatsApp
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Fastest response for devices &amp; pricing
                  </p>
                </div>
              </div>

              <div className="space-y-3 mt-4">
                {/* Line 1: 09091735644 */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Orders &amp; Sales
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      09091735644
                    </span>
                  </div>
                  <a
                    href="https://wa.me/2349091735644?text=Hello%20iMart%20Devices%2C%20I%20would%20like%20to%20make%20an%20inquiry."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors shadow-sm"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>

                {/* Line 2: 08136344061 */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      Sales &amp; Trade-In
                    </span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      08136344061
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href="https://wa.me/2348136344061?text=Hello%20iMart%20Devices%2C%20I%20would%20like%20to%20inquire%20about%20a%20device%20swap."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition-colors shadow-sm text-center"
                    >
                      <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                      <span>WhatsApp</span>
                    </a>
                    <a
                      href="tel:08136344061"
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg bg-rose-900 hover:bg-rose-800 text-white text-[11px] font-semibold transition-colors shadow-sm text-center"
                    >
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      <span>Call Line</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2 p-6 sm:p-10 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">
            {sent ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold font-heading text-slate-900 dark:text-white">
                  Message Sent Successfully!
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 max-w-sm mx-auto">
                  Thank you for reaching out. Our customer service team will get back to you within 1-2 business hours.
                </p>
                <div className="mt-6">
                  <Button variant="outline" size="sm" onClick={() => setSent(false)}>
                    Send Another Message
                  </Button>
                </div>
              </div>
            ) : (
              <div>
                <h3 className="text-xl font-bold font-heading text-slate-900 dark:text-white mb-1">
                  Send Us a Direct Message
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
                  Fill out the form below and we'll reply to your email promptly.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                        Your Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-rose-800"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="john@example.com"
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-rose-800"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Subject
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-rose-800"
                    >
                      <option value="Trade-In Inquiry">Trade-In / Device Swap Inquiry</option>
                      <option value="Device Purchase">Product Availability & Purchase</option>
                      <option value="Warranty Support">Warranty & Customer Support</option>
                      <option value="Other">Other Inquiry</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Message
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us what device you are looking for or describe your trade-in questions..."
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 p-4 text-xs focus:outline-none focus:ring-2 focus:ring-rose-800"
                    />
                  </div>

                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      className="w-full"
                      rightIcon={<Send className="w-4 h-4" />}
                    >
                      Send Message
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Interactive Google Map Section */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950/80 text-rose-900 dark:text-rose-300 text-xs font-semibold mb-2">
                <MapPin className="w-3.5 h-3.5" />
                <span>Visit Our Physical Store</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold font-heading text-slate-900 dark:text-white">
                Store Location Map — Computer Village, Ikeja
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                41B Adejoke Plaza (Last Floor), Oshitelu Street, near GT Bank in the heart of Computer Village, Ikeja, Lagos.
              </p>
            </div>

            <a
              href="https://maps.google.com/?q=Oshitelu+Street+Computer+Village+Ikeja+Lagos"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-rose-950 hover:bg-slate-800 dark:hover:bg-rose-900 text-white text-xs font-semibold transition-all shrink-0 shadow-md"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-inner">
            <iframe
              title="iMart Devices Store Location Map"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3963.4144186532457!2d3.3389!3d6.5954!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x103b9228d716264d%3A0x2863959bc3be9a29!2sOshitelu%20St%2C%20Computer%20Village%2C%20Ikeja%20101233%2C%20Lagos!5e0!3m2!1sen!2sng!4v1700000000000!5m2!1sen!2sng"
              width="100%"
              height="400"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-[380px] sm:h-[420px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
