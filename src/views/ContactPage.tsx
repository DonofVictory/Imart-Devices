'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, MapPin, Clock, MessageSquare, CheckCircle, Send, Phone, Navigation, ExternalLink, Loader2, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import emailjs from '@emailjs/browser';
import { Button } from '../components/common/Button';

const STORE_IMAGES = [
  {
    src: '/images/Imart image.jpeg',
    alt: 'iMart Devices 3D Brand Wall & Reception - Computer Village Ikeja',
    tag: 'Computer Village Walk-in Hub',
  },
  {
    src: '/images/Imart-image2.jpeg',
    alt: 'iMart Devices In-Store Device Showcase & Display - Computer Village Ikeja',
    tag: 'In-Store Device Showcase',
  },
];

interface ContactPageProps {
  onBackToHome: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onBackToHome }) => {
  const [mobileSlideIndex, setMobileSlideIndex] = useState(0);
  const [isMobileSliderHovered, setIsMobileSliderHovered] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [subject, setSubject] = useState('Trade-In Inquiry');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Mobile slider auto-play
  useEffect(() => {
    if (isMobileSliderHovered) return;
    const interval = setInterval(() => {
      setMobileSlideIndex((prev) => (prev + 1) % STORE_IMAGES.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isMobileSliderHovered]);

  const handlePrevSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMobileSlideIndex((prev) => (prev === 0 ? STORE_IMAGES.length - 1 : prev - 1));
  };

  const handleNextSlide = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMobileSlideIndex((prev) => (prev + 1) % STORE_IMAGES.length);
  };

  const validateEmail = (val: string): boolean => {
    const trimmed = val.trim().toLowerCase();
    const regex = /^[a-zA-Z0-9._%+-]+@(gmail|outlook)\.com$/;
    return regex.test(trimmed);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      setEmailError('Please enter a valid @gmail.com or @outlook.com email address.');
      return;
    }
    setEmailError(null);
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || '';
      const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || '';
      const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || '';

      if (!serviceId || !templateId || !publicKey) {
        throw new Error('EmailJS credentials are not fully configured in your environment.');
      }

      const templateParams = {
        name,
        email,
        from_name: name,
        from_email: email,
        reply_to: email,
        subject,
        message,
      };

      await emailjs.send(serviceId, templateId, templateParams, publicKey);

      setSent(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err: any) {
      console.error('Failed to send email via EmailJS:', err);
      setSubmitError(
        err?.text || err?.message || 'Failed to send your message. Please try again or reach out directly on WhatsApp.'
      );
    } finally {
      setIsSubmitting(false);
    }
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
        <div className="bg-rose-50/70 dark:bg-rose-950/50 text-white rounded-2xl p-6 sm:p-12 mb-10 border border-rose-100 dark:border-rose-900 relative overflow-hidden">
          <div className="max-w-2xl relative z-10">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-heading tracking-tight mb-4 text-slate-900 dark:text-white">
              Get in Touch with iMart Devices
            </h1>
            <p className="text-sm sm:text-base text-slate-900 dark:text-slate-100 leading-relaxed">
              Have questions about an iPhone model, want to verify stock in real-time, or need custom assistance with a device swap? We are here to help.
            </p>
          </div>
        </div>

        {/* 1. Top Store Showcase: Slider on Mobile (< md), 2-Photo Grid on Desktop (md+) */}

        {/* Mobile Slider View */}
        <div
          className="block md:hidden mb-10 w-full"
          onTouchStart={() => setIsMobileSliderHovered(true)}
          onTouchEnd={() => setIsMobileSliderHovered(false)}
        >
          <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 group shadow-lg select-none">
            <AnimatePresence mode="wait">
              <motion.img
                key={mobileSlideIndex}
                src={STORE_IMAGES[mobileSlideIndex].src}
                alt={STORE_IMAGES[mobileSlideIndex].alt}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: 'easeInOut' }}
                className="w-full h-full object-cover object-center"
              />
            </AnimatePresence>

            {/* Ambient top/bottom gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

            {/* Top Badge & Counter */}
            <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between pointer-events-none z-10">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/65 backdrop-blur-md text-white text-[11px] font-medium border border-white/20 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {STORE_IMAGES[mobileSlideIndex].tag}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-black/65 backdrop-blur-md text-white text-[10px] font-semibold border border-white/20 shadow-sm">
                {mobileSlideIndex + 1} / {STORE_IMAGES.length}
              </span>
            </div>

            {/* Left / Right Navigation Controls */}
            <button
              type="button"
              onClick={handlePrevSlide}
              aria-label="Previous store photo"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition-all opacity-90 cursor-pointer z-20 shadow-md active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleNextSlide}
              aria-label="Next store photo"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-md border border-white/20 transition-all opacity-90 cursor-pointer z-20 shadow-md active:scale-95"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Bottom Pagination Dots */}
            <div className="absolute bottom-3.5 left-0 right-0 flex items-center justify-center gap-1.5 z-20">
              {STORE_IMAGES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setMobileSlideIndex(idx)}
                  aria-label={`Go to photo ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === mobileSlideIndex
                      ? 'w-6 bg-white shadow-sm'
                      : 'w-1.5 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Desktop / Tablet 2-Photo Grid View */}
        <div className="hidden md:grid md:grid-cols-2 gap-6 mb-10 w-full">
          {STORE_IMAGES.map((img, idx) => (
            <div
              key={idx}
              className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 group shadow-md"
            >
              <img
                src={img.src}
                alt={img.alt}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />

              {/* Ambient bottom gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent pointer-events-none" />

              {/* Bottom Badge Tag */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/65 backdrop-blur-md text-white text-xs font-medium border border-white/20 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  {img.tag}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* 2. Lower Grid: Contact Details (Address, Hours, WhatsApp) & Form */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12 items-start">
          {/* Left Column: 1. Address, 2. Open Hours, 3. WhatsApp & Calls */}
          <div className="space-y-4">
            {/* 1. Store Address */}


            {/* 2. Opening Hours */}
            <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="w-10 h-10 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-400 flex items-center justify-center mb-4">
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
            <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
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
                <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex flex-col gap-2">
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
                    className="inline-flex items-center justify-center gap-2 w-full py-2 px-3 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Chat on WhatsApp</span>
                  </a>
                </div>

                {/* Line 2: 08136344061 */}
                <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex flex-col gap-2">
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
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-semibold transition-colors text-center"
                    >
                      <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                      <span>WhatsApp</span>
                    </a>
                    <a
                      href="tel:08136344061"
                      className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded bg-rose-900 hover:bg-rose-800 text-white text-[11px] font-semibold transition-colors text-center"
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
          <div className="lg:col-span-2 p-6 sm:p-10 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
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
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-rose-800"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                        Email Address <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (emailError) setEmailError(null);
                        }}
                        placeholder="yourname@gmail.com"
                        className={`w-full rounded-lg border ${emailError
                          ? 'border-rose-500 dark:border-rose-500 focus:ring-rose-500'
                          : 'border-slate-200 dark:border-slate-700 focus:ring-rose-800'
                          } bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 text-xs focus:outline-none focus:ring-2`}
                      />
                      {emailError &&
                        <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1 font-medium">
                          {emailError}
                        </p>
                      }
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                      Subject
                    </label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-rose-800"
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
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 p-4 text-xs focus:outline-none focus:ring-2 focus:ring-rose-800"
                    />
                  </div>

                  {submitError && (
                    <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-300 text-xs flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <strong className="block font-semibold">Message failed to send:</strong>
                        <span>{submitError}</span>
                      </div>
                    </div>
                  )}

                  <div className="pt-2">
                    <Button
                      type="submit"
                      variant="primary"
                      size="md"
                      disabled={isSubmitting}
                      className="w-full"
                      rightIcon={isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    >
                      {isSubmitting ? 'Sending Message...' : 'Send Message'}
                    </Button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>

        {/* Interactive Google Map Section */}
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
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
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-rose-950 hover:bg-slate-800 dark:hover:bg-rose-900 text-white text-xs font-semibold transition-all shrink-0"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="relative w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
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
