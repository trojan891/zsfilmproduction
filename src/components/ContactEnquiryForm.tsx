import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Loader2 } from 'lucide-react';
import { submitEnquiry } from '../lib/apiClient';

const SERVICE_OPTIONS = [
  'Modelling Portfolio Services',
  'Modelling Agency Services',
  'Professional Portfolio Photography',
  'Modelling Career Enquiries',
  'Model Booking Enquiry',
  'Casting & Auditions Enquiry',
  'General Studio Enquiry',
];

interface ContactEnquiryFormProps {
  defaultService?: string;
  defaultSubject?: string;
}

export function ContactEnquiryForm({
  defaultService = 'Modelling Portfolio Services',
  defaultSubject = '',
}: ContactEnquiryFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceInterest, setServiceInterest] = useState(
    SERVICE_OPTIONS.includes(defaultService) ? defaultService : SERVICE_OPTIONS[0]
  );
  const [message, setMessage] = useState(
    defaultSubject ? `Enquiry regarding: ${defaultSubject}\n\n` : ''
  );
  const [privacyConsent, setPrivacyConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanMsg = message.trim();

    if (cleanName.length < 2) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (cleanMsg.length < 5) {
      setErrorMessage('Please share a brief message detailing your enquiry.');
      return;
    }
    if (!privacyConsent) {
      setErrorMessage('Please confirm privacy consent before submitting your enquiry.');
      return;
    }

    setSubmitting(true);
    try {
      const refId = await submitEnquiry({
        fullName: cleanName,
        email: cleanEmail,
        phone: phone.trim(),
        serviceInterest,
        subject: defaultSubject,
        message: cleanMsg,
        privacyConsent: true,
      });
      setSubmittedRef(refId);
      setFullName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setPrivacyConsent(false);
    } catch {
      setErrorMessage(
        'We could not record your enquiry right now. Please verify your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-7 sm:p-10">
        <div className="w-11 h-11 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] flex items-center justify-center mb-6">
          <Check className="w-5 h-5" />
        </div>
        <h3 className="font-editorial text-2xl font-bold uppercase tracking-tight mb-3 text-[var(--text-primary)]">
          Enquiry Received
        </h3>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
          Thank you for contacting ZSFilm Production. Your enquiry has been securely recorded for
          our studio team in Regent Park, Kolkata.
        </p>
        <p className="text-xs text-[var(--text-muted)] mb-8 tabular-nums">
          Reference ID: {submittedRef}
        </p>
        <button
          type="button"
          onClick={() => setSubmittedRef(null)}
          className="min-h-[44px] px-6 py-3 border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-primary)] hover:text-white transition-colors"
        >
          Send Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-10 space-y-6"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="enquiry-full-name"
            className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)] mb-2"
          >
            Full Name *
          </label>
          <input
            id="enquiry-full-name"
            type="text"
            required
            maxLength={120}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="w-full min-h-[46px] px-4 py-3 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="enquiry-email"
            className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)] mb-2"
          >
            Email Address *
          </label>
          <input
            id="enquiry-email"
            type="email"
            required
            maxLength={160}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full min-h-[46px] px-4 py-3 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label
            htmlFor="enquiry-phone"
            className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)] mb-2"
          >
            Phone Number
          </label>
          <input
            id="enquiry-phone"
            type="tel"
            maxLength={30}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Optional contact number"
            className="w-full min-h-[46px] px-4 py-3 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="enquiry-service"
            className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)] mb-2"
          >
            Service Interested In *
          </label>
          <select
            id="enquiry-service"
            value={serviceInterest}
            onChange={(e) => setServiceInterest(e.target.value)}
            className="w-full min-h-[46px] px-4 py-3 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
          >
            {SERVICE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="enquiry-message"
          className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)] mb-2"
        >
          Message *
        </label>
        <textarea
          id="enquiry-message"
          rows={4}
          required
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your portfolio goals, modelling enquiry, or booking request."
          className="w-full px-4 py-3 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors resize-y"
        />
      </div>

      <label className="flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={privacyConsent}
          onChange={(e) => setPrivacyConsent(e.target.checked)}
          className="mt-1 w-4 h-4 accent-[var(--accent-primary)] shrink-0"
        />
        <span className="text-xs text-[var(--text-secondary)] leading-relaxed">
          I consent to ZSFilm Production storing my submitted contact details privately to respond
          to this enquiry in accordance with the{' '}
          <Link to="/privacy-policy" className="text-[var(--accent-primary)] underline">
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      {errorMessage && (
        <div
          role="alert"
          className="border border-[var(--accent-primary)] bg-[var(--bg-surface-soft)] px-4 py-3 text-xs text-[var(--text-primary)] font-medium"
        >
          {errorMessage}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto min-h-[48px] px-8 py-4 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>{submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}</span>
      </button>
    </form>
  );
}
