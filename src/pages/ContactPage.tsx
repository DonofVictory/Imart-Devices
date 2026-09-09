import React, { useEffect, useState } from 'react';
import { ArrowLeft, MapPin, Clock, MessageSquare, CheckCircle, Send } from 'lucide-react';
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
        <div className="bg-slate-900 dark:bg-rose-950 text-white rounded-3xl p-6 sm:p-12 mb-10 border border-slate-800 dark:border-rose-900 shadow-2xl relative overflow-hidden">
          <div className="max-w-2xl relative z-10">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-heading tracking-tight mb-4">
              Get in Touch with iMart Devices
            </h1>
            <p className="text-sm sm:text-base text-rose-200 leading-relaxed">
              Have questions about an iPhone model, want to verify stock in real-time, or need custom assistance with a device swap? We are here to help.
            </p>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Info cards */}
          <div className="space-y-4">
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-400 flex items-center justify-center mb-4">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold font-heading text-slate-900 dark:text-white">
                Store Location
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Lagos, Nigeria • Physical store inspection and pickup available.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-400 flex items-center justify-center mb-4">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold font-heading text-slate-900 dark:text-white">
                Opening Hours
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Mon – Sat: 9:00 AM – 7:00 PM<br />
                Sunday: Closed (Online Orders Active)
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-950 to-slate-900 text-white border border-emerald-800 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-800/60 text-emerald-300 flex items-center justify-center mb-4">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold font-heading text-white">
                Instant WhatsApp Support
              </h3>
              <p className="text-xs text-emerald-200 mt-1 mb-4">
                Get immediate real-time response from our device sales specialists.
              </p>
              <a
                href="https://wa.me/2348000000000"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white"
                >
                  Chat with Sales Rep
                </Button>
              </a>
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
      </div>
    </div>
  );
};
