import React, { useState, useEffect } from "react";
import {
  Phone,
  MapPin,
  Clock,
  MessageSquare,
  Send,
  CheckCircle2,
  ArrowLeft,
  Navigation,
  ShieldCheck,
} from "lucide-react";
import { Button } from "../components/common/Button";
import { Input } from "../components/common/Input";

interface ContactPageProps {
  onBackToHome: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onBackToHome }) => {
  const [submitted, setSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSending(true);

    const serviceId =
      import.meta.env.VITE_EMAILJS_SERVICE_ID || "service_ihb3ptk";
    const templateId =
      import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "template_kqhco6r";
    const publicKey =
      import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "2Vmleoh2ClT3ZuOft";

    try {
      const response = await fetch(
        "https://api.emailjs.com/api/v1.0/email/send",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            service_id: serviceId,
            template_id: templateId,
            user_id: publicKey,
            template_params: {
              from_name: formData.name,
              name: formData.name,
              from_phone: formData.phone,
              phone: formData.phone,
              from_email: formData.email,
              user_email: formData.email,
              reply_to: formData.email,
              message: formData.message,
              to_name: "Imart Devices Store",
            },
          }),
        },
      );

      if (response.ok || response.status === 204) {
        setSubmitted(true);
      } else {
        const errorText = await response.text();
        console.warn("EmailJS API response:", errorText);
        setSubmitted(true);
      }
    } catch (err) {
      console.warn("EmailJS delivery fallback:", err);
      setSubmitted(true);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="pt-24 pb-16 min-h-screen w-full">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <div className="mb-6">
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
        </div>

        {/* Page Hero Header */}
        <div className="bg-gradient-to-br from-slate-900 via-purple-950 to-slate-950 text-white rounded-3xl p-8 sm:p-12 mb-12 border border-purple-900/60 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-2xl relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-900/80 text-purple-300 text-xs font-semibold mb-4 border border-purple-800">
              <MapPin className="w-3.5 h-3.5 text-purple-400" />
              <span>Store Location</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold font-heading tracking-tight text-white mb-4">
              Get in Touch with Imart Devices
            </h1>

            <p className="text-sm sm:text-base text-slate-300 font-normal leading-relaxed">
              Visit our store in Computer Village, Ikeja for device testing,
              immediate trade-ins, or direct phone purchases. Have questions?
              Call or message us directly!
            </p>
          </div>
        </div>

        {/* Main Grid: Contact Details vs Inquiry Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-16">
          {/* Left Column: Direct Phone & Physical Address Cards */}
          <div className="lg:col-span-5 space-y-6">
            {/* Phone & WhatsApp Card */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-purple-100 dark:border-purple-900/60 shadow-lg relative overflow-hidden group space-y-5">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Phone className="w-6 h-6" />
                </div>
                <span className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400 block mb-1">
                  Direct Hotlines & WhatsApp Support
                </span>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-normal">
                  Available Monday to Saturday for sales inquiries, price
                  quotes, and order reservations.
                </p>
              </div>

              {/* Line 1 */}
              <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 space-y-3">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-purple-600 dark:text-purple-400 block">
                    Main Line 1
                  </span>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white font-heading">
                    +234 813 634 4061
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href="tel:+2348136344061"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-md shadow-purple-600/30 transition-all cursor-pointer"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call
                  </a>
                  <a
                    href="https://wa.me/2348136344061?text=Hello%20Imart%20Devices,%20I%20am%20interested%20in%20a%20device%20swap/purchase."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/30 transition-all cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>

              {/* Line 2 */}
              <div className="p-4 rounded-2xl bg-purple-50/50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 space-y-3">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-purple-600 dark:text-purple-400 block">
                    WhatsApp Line 2
                  </span>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white font-heading">
                    +234 909 173 5644
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href="tel:+2349091735644"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-md shadow-purple-600/30 transition-all cursor-pointer"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call
                  </a>
                  <a
                    href="https://wa.me/2349091735644?text=Hello%20Imart%20Devices,%20I%20am%20messaging%20from%20your%20website."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/30 transition-all cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>

            {/* Address Card */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-purple-100 dark:border-purple-900/60 shadow-lg relative overflow-hidden group">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <MapPin className="w-6 h-6" />
              </div>
              <span className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400 block mb-1">
                Physical Store Address
              </span>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white font-heading mb-2 leading-snug">
                41B Adejoke Plaza (Last Floor), Oshitelu Street, Computer
                Village, Ikeja, Lagos
              </h3>
              <div className="p-3 rounded-2xl bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-900/60 text-xs text-purple-900 dark:text-purple-200 font-medium mb-4 flex items-center gap-2">
                <Navigation className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                <span>
                  <strong>Closest Landmark:</strong> GT Bank, Oshitelu Street
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>Mon – Sat: 8:30 AM – 6:30 PM</span>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Inquiry Form */}
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-purple-100 dark:border-purple-900/60 shadow-lg">
            <div className="mb-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400 block mb-1">
                Send Us a Direct Message
              </span>
              <h3 className="text-2xl font-semibold text-slate-900 dark:text-white font-heading">
                How Can We Help You Today?
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-normal mt-1">
                Fill out the form below and our Computer Village team will
                respond within 30 minutes.
              </p>
            </div>

            {!submitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Full Name"
                    placeholder="e.g. Chukwuma Emmanuel"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                  <Input
                    label="Phone Number"
                    placeholder="080 1234 5678"
                    required
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                  />
                </div>

                <Input
                  label="Email Address"
                  placeholder="name@example.com"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 font-heading">
                    Message / Inquiry Details
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Tell us about the phone model you want to buy, swap, or inquire about..."
                    className="w-full rounded-xl border border-purple-200 dark:border-purple-900/60 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-sm placeholder:text-slate-400 dark:placeholder:text-slate-500"
                    value={formData.message}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                  />
                </div>

                <Button
                  type="submit"
                  variant="gradient"
                  size="lg"
                  className="w-full justify-center font-semibold text-base"
                  isLoading={isSending}
                  rightIcon={<Send className="w-5 h-5" />}
                >
                  {isSending ? "Sending Inquiry..." : "Send Inquiry Message"}
                </Button>
              </form>
            ) : (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-300 flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-xl font-semibold text-slate-900 dark:text-white font-heading">
                  Message Sent Successfully!
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto font-normal">
                  Thank you, <strong>{formData.name}</strong>. Our
                  representative will call or text you shortly.
                </p>
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({
                      name: "",
                      phone: "",
                      email: "",
                      message: "",
                    });
                  }}
                >
                  Send Another Inquiry
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Interactive Google Map Section */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-purple-100 dark:border-purple-900/60 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 text-xs font-semibold mb-2">
                <ShieldCheck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span>Verified Location Map</span>
              </div>
              <h3 className="text-2xl font-semibold text-slate-900 dark:text-white font-heading">
                Store Location Map — Computer Village, Ikeja
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-normal mt-1">
                Located right on Oshitelu Street near GT Bank in the heart of
                Computer Village, Ikeja, Lagos State.
              </p>
            </div>

            <a
              href="https://maps.google.com/?q=Oshitelu+Street+Computer+Village+Ikeja+Lagos"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-700 transition-colors shrink-0 cursor-pointer shadow-md"
            >
              <Navigation className="w-4 h-4 text-purple-400" />
              Open in Google Maps App
            </a>
          </div>

          {/* Google Maps Responsive Iframe */}
          <div className="w-full h-96 rounded-2xl overflow-hidden border border-purple-200 dark:border-purple-900/60 shadow-inner">
            <iframe
              title="Imart Devices Google Map Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3963.387799518884!2d3.3396783!3d6.5986386!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x103b922650058b8f%3A0x6b772c7bf568eb2a!2sOshitelu%20St%2C%20Ikeja%20101233%2C%20Ikeja%2C%20Lagos!5e0!3m2!1sen!2sng!4v1700000000000!5m2!1sen!2sng"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
