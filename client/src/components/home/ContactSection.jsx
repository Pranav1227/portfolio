import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { sendMessage } from '../../services/api';
import MagneticButton from '../common/MagneticButton';
import ConfettiPopper from '../common/ConfettiPopper';
import { Mail, Phone, MapPin, Send, CheckCircle2, AlertCircle, Loader2, Clock, ShieldAlert, Sparkles, X } from 'lucide-react';
import { SectionHeaderReveal } from '../common/scrollMotion';

const contactSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }).max(60),
  email: z
    .string()
    .trim()
    .min(5, { message: 'Email must be at least 5 characters.' })
    .max(50, { message: 'Email must not exceed 50 characters.' })
    .regex(
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      { message: 'Please enter a valid email address (e.g. name@example.com).' }
    )
    .refine((val) => !val.includes('..'), { message: 'Email cannot contain consecutive dots.' }),
  subject: z.string().min(3, { message: 'Subject must be at least 3 characters.' }).max(120),
  message: z.string().min(10, { message: 'Message must be at least 10 characters long.' }),
  honeypot: z.string().optional(),
});

function FormFieldWrapper({ children, index, shouldReduce }) {
  return (
    <motion.div
      initial={shouldReduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.1 }}
      transition={{
        duration: 0.45,
        delay: index * 0.06,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="will-change-transform"
    >
      {children}
    </motion.div>
  );
}

export default function ContactSection({ profile }) {
  const sectionRef = useRef(null);
  const shouldReduce = useReducedMotion();

  const [submitting, setSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);
  const [serverError, setServerError] = useState(null);

  // Cooldown State
  const [cooldownRemaining, setCooldownRemaining] = useState(0);

  useEffect(() => {
    const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development';
    if (isDev) {
      localStorage.removeItem('pranav_contact_cooldown_expiry');
      setCooldownRemaining(0);
      return;
    }

    const checkCooldown = () => {
      const expiry = localStorage.getItem('pranav_contact_cooldown_expiry');
      if (expiry) {
        const remaining = Math.max(0, Math.floor((parseInt(expiry, 10) - Date.now()) / 1000));
        setCooldownRemaining(remaining);
      }
    };

    checkCooldown();
    const interval = setInterval(() => {
      const expiry = localStorage.getItem('pranav_contact_cooldown_expiry');
      if (expiry) {
        const remaining = Math.max(0, Math.floor((parseInt(expiry, 10) - Date.now()) / 1000));
        setCooldownRemaining(remaining);
        if (remaining <= 0) {
          localStorage.removeItem('pranav_contact_cooldown_expiry');
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatCooldown = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
      honeypot: '',
    },
  });

  const onSubmit = async (data) => {
    if (cooldownRemaining > 0) {
      setServerError(`Anti-spam cooldown active. Please wait ${formatCooldown(cooldownRemaining)} before sending another message.`);
      return;
    }

    setSubmitting(true);
    setServerError(null);

    try {
      const res = await sendMessage(data);
      if (res.data?.success) {
        const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development';
        if (!isDev) {
          // Enforce 10-minute cooldown (600 seconds) in production
          const expiry = Date.now() + 10 * 60 * 1000;
          localStorage.setItem('pranav_contact_cooldown_expiry', expiry.toString());
          setCooldownRemaining(600);
        }

        setIsSent(true);
        setSubmittedData({
          name: data.name,
          email: data.email,
          subject: data.subject,
        });
        setIsModalOpen(true);
        reset();
        setTimeout(() => setIsSent(false), 4000);
      } else {
        setServerError(res.data?.message || 'Transmission failed. Please attempt again.');
      }
    } catch (err) {
      if (err.response?.status === 429) {
        const isDev = import.meta.env.DEV || import.meta.env.MODE === 'development';
        if (!isDev) {
          const expiry = Date.now() + 10 * 60 * 1000;
          localStorage.setItem('pranav_contact_cooldown_expiry', expiry.toString());
          setCooldownRemaining(600);
        }
      }
      setServerError(
        err.response?.data?.message || 'Unable to connect to transmission gateway. Please email directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const email = profile?.email || 'pranavbandagle18@gmail.com';
  const phone = profile?.phone || '+91 8169020162';
  const location = profile?.location || 'Mumbai, Maharashtra, India';

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-12 lg:py-6 xl:py-8 border-t border-border lg:min-h-[calc(100vh-6rem)] lg:flex lg:flex-col lg:justify-center"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 xl:gap-12 2xl:gap-14 items-center">
        {/* Left Column: Direct Inquiries Info with Clip-Path Heading Mask */}
        <div className="lg:col-span-5 space-y-5">
          <SectionHeaderReveal
            badge="Good projects begin with a conversation"
            title="Initiate Contact"
            subtitle="Looking for a Full Stack Developer, exploring collaboration, or have an opportunity to discuss? I'd be happy to connect. Send me a message or reach out directly."
            className="space-y-3"
          />

          <div className="pt-4 sm:pt-5 border-t border-border space-y-2.5 sm:space-y-3">
            <motion.a
              initial={shouldReduce ? false : { opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, amount: 0.1 }}
              transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              href={`mailto:${email}`}
              className="flex items-center gap-3 p-3 rounded-xl border border-border bg-surface hover:border-accent text-text transition-colors group shadow-sm will-change-transform"
            >
              <div className="p-2 rounded-lg bg-surface-subtle border border-border text-accent group-hover:bg-accent group-hover:text-white transition-colors">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <div className="mono-label text-[10px] font-bold">DIRECT INBOX</div>
                <div className="font-mono text-xs sm:text-sm text-text font-medium">{email}</div>
              </div>
            </motion.a>

            <motion.a
              initial={shouldReduce ? false : { opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, amount: 0.1 }}
              transition={{ duration: 0.45, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              href={`tel:${phone.replace(/\s+/g, '')}`}
              className="flex items-center gap-3 p-3 rounded-xl border border-border bg-surface hover:border-accent text-text transition-colors group shadow-sm will-change-transform"
            >
              <div className="p-2 rounded-lg bg-surface-subtle border border-border text-accent group-hover:bg-accent group-hover:text-white transition-colors">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <div className="mono-label text-[10px] font-bold">PHONE / WHATSAPP</div>
                <div className="font-mono text-xs sm:text-sm text-text font-medium">{phone}</div>
              </div>
            </motion.a>

            <motion.div
              initial={shouldReduce ? false : { opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: false, amount: 0.1 }}
              transition={{ duration: 0.45, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-3 p-3 rounded-xl border border-border bg-surface text-text shadow-sm will-change-transform"
            >
              <div className="p-2 rounded-lg bg-surface-subtle border border-border text-accent">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <div className="mono-label text-[10px] font-bold">PRIMARY LOCATION</div>
                <div className="font-mono text-xs sm:text-sm text-text font-medium">{location}</div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Right Column: Validated Contact Form with Sequential Field Rise */}
        <div className="lg:col-span-7 border border-border bg-surface p-4 sm:p-6 lg:p-5 xl:p-6 2xl:p-7 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-border/60 mb-4 sm:mb-5">
            <span className="mono-label text-accent font-bold">DISPATCH PORTAL</span>
            {/* <span className="font-mono text-xs text-muted font-medium">MUMBAI GATEWAY</span> */}
          </div>

          {/* Error Feedback Banner */}
          {serverError && (
            <div className="mb-4 p-3.5 border border-red-500/40 bg-red-50 rounded-xl flex items-start gap-3 text-text">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-red-700">Transmission Error</p>
                <p className="mt-0.5 text-xs text-red-600">{serverError}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5 sm:space-y-4" noValidate>
            <input
              type="text"
              {...register('honeypot')}
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
            />

            {/* Field 1: Name and Email */}
            <FormFieldWrapper index={0} shouldReduce={shouldReduce}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                {/* Name */}
                <div className="space-y-1">
                  <label className="mono-label block text-text font-bold">
                    Your Full Name <span className="text-accent">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Jane Doe"
                    {...register('name')}
                    className="w-full px-3.5 py-2 xl:py-2.5 rounded-lg border border-border bg-surface-subtle text-text text-sm focus:border-accent outline-none font-sans transition-colors"
                  />
                  {errors.name && (
                    <p className="text-xs font-mono text-red-600 mt-1">{errors.name.message}</p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-1">
                  <label className="mono-label block text-text font-bold">
                    Email Address <span className="text-accent">*</span>
                  </label>
                  <input
                    type="email"
                    placeholder="name@organization.com"
                    maxLength={50}
                    {...register('email')}
                    className="w-full px-3.5 py-2 xl:py-2.5 rounded-lg border border-border bg-surface-subtle text-text text-sm focus:border-accent outline-none font-sans transition-colors"
                  />
                  {errors.email && (
                    <p className="text-xs font-mono text-red-600 mt-1">{errors.email.message}</p>
                  )}
                </div>
              </div>
            </FormFieldWrapper>

            {/* Field 2: Subject */}
            <FormFieldWrapper index={1} shouldReduce={shouldReduce}>
              <div className="space-y-1">
                <label className="mono-label block text-text font-bold">
                  Subject / Scope <span className="text-accent">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Software Engineering Opportunity / Code Review"
                  {...register('subject')}
                  className="w-full px-3.5 py-2 xl:py-2.5 rounded-lg border border-border bg-surface-subtle text-text text-sm focus:border-accent outline-none font-sans transition-colors"
                />
                {errors.subject && (
                  <p className="text-xs font-mono text-red-600 mt-1">{errors.subject.message}</p>
                )}
              </div>
            </FormFieldWrapper>

            {/* Field 3: Message */}
            <FormFieldWrapper index={2} shouldReduce={shouldReduce}>
              <div className="space-y-1">
                <label className="mono-label block text-text font-bold">
                  Message &amp; Project Coordinates <span className="text-accent">*</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="Detail your engineering requirements, technical questions, or role specifications..."
                  {...register('message')}
                  className="w-full px-3.5 py-2 xl:py-2.5 rounded-lg border border-border bg-surface-subtle text-text text-sm focus:border-accent outline-none font-sans transition-colors resize-none min-h-[75px] max-h-[110px]"
                />
                {errors.message && (
                  <p className="text-xs font-mono text-red-600 mt-1">{errors.message.message}</p>
                )}
              </div>
            </FormFieldWrapper>

            {/* Field 4: Submit CTA */}
            <motion.div
              initial={shouldReduce ? false : { opacity: 0, scale: 0.98 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false, amount: 0.1 }}
              transition={{ duration: 0.4, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="pt-1 will-change-transform space-y-2.5"
            >
              <button
                type="submit"
                disabled={submitting || cooldownRemaining > 0 || isSent}
                className={`w-full sm:w-auto px-7 py-3 rounded-lg font-mono text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2.5 transition-all shadow-sm disabled:cursor-not-allowed cursor-pointer ${
                  isSent
                    ? 'bg-emerald-600 text-white shadow-emerald-500/20'
                    : 'bg-accent hover:bg-accent-hover text-white disabled:opacity-60'
                }`}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Transmitting...</span>
                  </>
                ) : isSent ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-white" />
                    <span>Message Sent!</span>
                  </>
                ) : cooldownRemaining > 0 ? (
                  <>
                    <Clock className="w-4 h-4 animate-pulse text-amber-300" />
                    <span>Cooldown Active ({formatCooldown(cooldownRemaining)})</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Transmit Dispatch</span>
                  </>
                )}
              </button>

              {cooldownRemaining > 0 && (
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-surface-subtle border border-border text-xs font-mono text-muted">
                  <ShieldAlert className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                  <div>
                    <span className="text-text font-semibold">10-Minute Anti-Spam Protection Active:</span>
                    <p className="mt-0.5 text-[11px] leading-relaxed">
                      To prevent server spikes and spam, please wait {formatCooldown(cooldownRemaining)} before submitting again. Your message has already been received.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </form>
        </div>
      </div>

      {/* Success Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-surface border border-accent/40 rounded-2xl shadow-2xl max-w-md w-full p-6 sm:p-7 relative overflow-hidden"
            >
              <div className="flex items-center gap-3.5 pb-4 border-b border-border/70">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-600">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <span className="mono-label text-emerald-600 font-bold text-[10px]">DELIVERY CONFIRMED</span>
                  <h3 className="font-serif text-xl text-text font-bold">
                    Message Sent Successfully!
                  </h3>
                </div>
              </div>

              <div className="mt-4 space-y-3 text-sm text-text">
                <p className="text-muted text-sm leading-relaxed">
                  Thank you, <strong className="text-text font-semibold">{submittedData?.name || 'there'}</strong>! Your message has been safely delivered to Pranav. Pranav will get back to you shortly.
                </p>

                <div className="p-3.5 rounded-xl bg-surface-subtle border border-border/80 text-xs font-mono space-y-1.5 text-muted">
                  <div className="flex justify-between">
                    <span>SENDER:</span>
                    <span className="text-text font-medium">{submittedData?.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>STATUS:</span>
                    <span className="text-emerald-600 font-semibold">Delivered to Inbox</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-border flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto px-6 py-2.5 bg-accent hover:bg-accent-hover text-white rounded-lg font-mono text-xs uppercase tracking-wider font-semibold transition-colors shadow-sm cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
