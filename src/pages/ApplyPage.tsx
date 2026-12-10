import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Loader2, MessageCircle, ShieldCheck, Upload } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { submitApplication } from '../lib/apiClient';
import { buildWhatsAppUrl } from '../data/siteSettings';

const EXPERIENCE_LEVELS = [
  'Aspiring / No Prior Experience',
  'Beginner (Portfolio / Student Projects)',
  'Intermediate (1–3 Years)',
  'Experienced (3+ Years)',
];

const CATEGORY_OPTIONS = [
  'Men',
  'Women',
  'New Faces',
  'Fashion',
  'Editorial',
  'Studio Portraits',
  'Runway',
  'Print',
];

const STEPS = [
  { id: 1, label: 'Personal' },
  { id: 2, label: 'Professional' },
  { id: 3, label: 'Portfolio' },
  { id: 4, label: 'Consent & Review' },
];

export function ApplyPage() {
  const { settings } = useSite();
  const whatsappApplicationUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.brandName}! I have a question regarding the Model Application process.`
  );
  useDocumentMeta({
    title: 'Become a Model | Model Application | ZSFilm Production Kolkata',
    description:
      'Submit a private modelling application to ZSFilm Production in Kolkata. Applications remain strictly confidential and are never published automatically.',
  });

  const [step, setStep] = useState(1);

  // Step 1
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [city, setCity] = useState('Kolkata');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  // Step 2
  const [experienceLevel, setExperienceLevel] = useState(EXPERIENCE_LEVELS[0]);
  const [categories, setCategories] = useState<string[]>(['New Faces']);
  const [portfolioLink, setPortfolioLink] = useState('');
  const [introduction, setIntroduction] = useState('');

  // Step 3 (validated file metadata + client-side preview URLs)
  const [headshotFile, setHeadshotFile] = useState<File | null>(null);
  const [headshotPreview, setHeadshotPreview] = useState<string | null>(null);
  const [fullLengthFile, setFullLengthFile] = useState<File | null>(null);
  const [fullLengthPreview, setFullLengthPreview] = useState<string | null>(null);
  const [existingPortfolioFile, setExistingPortfolioFile] = useState<File | null>(null);

  // Step 4
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [photoPermissionConsent, setPhotoPermissionConsent] = useState(false);
  const [guardianName, setGuardianName] = useState('');
  const [guardianContact, setGuardianContact] = useState('');
  const [guardianConsent, setGuardianConsent] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const numericAge = Number(age);
  const isUnder18 = Number.isFinite(numericAge) && numericAge > 0 && numericAge < 18;

  useEffect(() => {
    return () => {
      if (headshotPreview) URL.revokeObjectURL(headshotPreview);
      if (fullLengthPreview) URL.revokeObjectURL(fullLengthPreview);
    };
  }, [headshotPreview, fullLengthPreview]);

  const toggleCategory = (cat: string) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const handleImageSelect = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'headshot' | 'fullLength'
  ) => {
    setErrorMessage('');
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('Image file size must be 10 MB or smaller.');
      return;
    }
    const url = URL.createObjectURL(file);
    if (target === 'headshot') {
      if (headshotPreview) URL.revokeObjectURL(headshotPreview);
      setHeadshotFile(file);
      setHeadshotPreview(url);
    } else {
      if (fullLengthPreview) URL.revokeObjectURL(fullLengthPreview);
      setFullLengthFile(file);
      setFullLengthPreview(url);
    }
  };

  const validateStep = (targetStep: number): boolean => {
    setErrorMessage('');
    if (targetStep === 1) {
      if (fullName.trim().length < 2) {
        setErrorMessage('Please enter your full name.');
        return false;
      }
      if (!Number.isInteger(numericAge) || numericAge < 13 || numericAge > 80) {
        setErrorMessage('Please enter a valid age between 13 and 80.');
        return false;
      }
      if (city.trim().length < 2) {
        setErrorMessage('Please enter your city.');
        return false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setErrorMessage('Please enter a valid email address.');
        return false;
      }
      if (phone.trim().length < 7) {
        setErrorMessage('Please enter a valid contact phone number.');
        return false;
      }
    }

    if (targetStep === 2) {
      if (categories.length === 0) {
        setErrorMessage('Please select at least one modelling category.');
        return false;
      }
      if (portfolioLink.trim() && !/^https?:\/\//i.test(portfolioLink.trim())) {
        setErrorMessage('Portfolio link must start with https:// or http://.');
        return false;
      }
      if (introduction.trim().length < 10) {
        setErrorMessage('Please write a brief introduction (at least 10 characters).');
        return false;
      }
    }

    if (targetStep === 3) {
      if (!headshotFile) {
        setErrorMessage('Please attach a headshot photograph.');
        return false;
      }
      if (!fullLengthFile) {
        setErrorMessage('Please attach a full-length photograph.');
        return false;
      }
    }

    if (targetStep === 4) {
      if (!privacyConsent) {
        setErrorMessage('Please confirm privacy consent to submit your application.');
        return false;
      }
      if (!photoPermissionConsent) {
        setErrorMessage('Please confirm you have permission to submit these photographs.');
        return false;
      }
      if (isUnder18) {
        if (guardianName.trim().length < 2) {
          setErrorMessage('Parent or legal guardian full name is required for applicants under 18.');
          return false;
        }
        if (guardianContact.trim().length < 5) {
          setErrorMessage('Parent or legal guardian contact details are required for applicants under 18.');
          return false;
        }
        if (!guardianConsent) {
          setErrorMessage('Parent or legal guardian consent must be confirmed for applicants under 18.');
          return false;
        }
      }
    }

    return true;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(4, s + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(4)) return;

    setSubmitting(true);
    setErrorMessage('');
    try {
      const refId = await submitApplication({
        fullName: fullName.trim(),
        age: numericAge,
        city: city.trim(),
        email: email.trim(),
        phone: phone.trim(),
        experienceLevel,
        categories,
        portfolioLink: portfolioLink.trim(),
        introduction: introduction.trim(),
        headshotName: headshotFile?.name ?? 'headshot.jpg',
        fullLengthName: fullLengthFile?.name ?? 'full-length.jpg',
        existingPortfolioName: existingPortfolioFile?.name ?? '',
        headshotFile,
        fullLengthFile,
        existingPortfolioFile,
        privacyConsent: true,
        photoPermissionConsent: true,
        isUnder18,
        guardianName: isUnder18 ? guardianName.trim() : '',
        guardianContact: isUnder18 ? guardianContact.trim() : '',
        guardianConsent: isUnder18 ? guardianConsent : false,
      });
      setSubmittedRef(refId);
    } catch {
      setErrorMessage(
        'We could not record your application right now. Please verify all required fields and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    'w-full min-h-[46px] px-4 py-3 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] transition-colors';

  if (submittedRef) {
    return (
      <div className="min-h-[75vh] bg-[var(--bg-canvas)] text-[var(--text-primary)] py-16 sm:py-20 px-4 sm:px-6 flex items-center justify-center">
        <div className="max-w-xl w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-12">
          <div className="w-12 h-12 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] flex items-center justify-center mb-6">
            <Check className="w-6 h-6" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent-kicker)] mb-2">
            APPLICATION RECEIVED
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl font-black uppercase tracking-tight mb-4">
            THANK YOU FOR APPLYING.
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
            Your model application has been recorded privately for review by the ZSFilm Production
            team in Regent Park, Kolkata. Applicant details are never published publicly without
            separate written consent.
          </p>
          <p className="text-xs text-[var(--text-muted)] tabular-nums mb-8">
            Application Reference: {submittedRef}
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap gap-3">
            <Link
              to="/"
              className="min-h-[46px] px-7 py-3.5 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-hover)] transition-colors inline-flex items-center justify-center"
            >
              Return Home
            </Link>
            <Link
              to="/portfolio"
              className="min-h-[46px] px-7 py-3.5 border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-text-on-primary)] transition-colors inline-flex items-center justify-center"
            >
              Explore Portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-[85vh]">
      <section className="border-b border-[var(--border-subtle)] pt-12 pb-10 lg:pt-20 lg:pb-14">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--accent-kicker)] mb-3">
            JOIN ZSFILM PRODUCTION
          </p>
          <h1 className="font-editorial font-black uppercase text-4xl sm:text-5xl lg:text-6xl leading-[0.94] tracking-[-0.03em] mb-4">
            MODEL APPLICATION
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl leading-relaxed">
            Introduce yourself to our Kolkata agency and portfolio team. All applications remain
            strictly private and are never automatically published on the website.
          </p>
          {whatsappApplicationUrl && (
            <div className="mt-5">
              <a
                href={whatsappApplicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 border border-[var(--border-strong)] text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-text-on-primary)] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>Model Application Enquiry on WhatsApp</span>
              </a>
            </div>
          )}
        </div>
      </section>

      <section className="py-10 sm:py-12 lg:py-16">
        <div className="max-w-[1000px] mx-auto px-4 sm:px-6">
          {/* Progress Indicator */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 mb-8 sm:mb-10">
            {STEPS.map((item) => {
              const active = step === item.id;
              const completed = step > item.id;
              return (
                <div
                  key={item.id}
                  className={`border p-3.5 sm:p-4 transition-colors ${
                    active
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] border-[var(--accent-primary)]'
                      : completed
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-strong)]'
                        : 'bg-[var(--bg-surface-soft)] text-[var(--text-muted)] border-[var(--border-subtle)]'
                  }`}
                >
                  <p className="text-[10px] uppercase tracking-[0.22em] tabular-nums mb-1 opacity-80">
                    Step 0{item.id}
                  </p>
                  <p className="font-editorial text-xs font-bold uppercase tracking-[0.08em]">
                    {item.label}
                  </p>
                </div>
              );
            })}
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-10 lg:p-12"
          >
            {/* Step 1 — Personal Information */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="border-b border-[var(--border-subtle)] pb-4">
                  <h2 className="font-editorial text-xl sm:text-2xl font-bold uppercase">
                    Step 1 — Personal Information
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Provide accurate contact information so our studio team can follow up privately.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
                  <div>
                    <label
                      htmlFor="app-name"
                      className="block text-[11px] font-semibold uppercase tracking-[0.18em] mb-2"
                    >
                      Full Name *
                    </label>
                    <input
                      id="app-name"
                      type="text"
                      required
                      maxLength={120}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your legal or professional name"
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="app-age"
                      className="block text-[11px] font-semibold uppercase tracking-[0.18em] mb-2"
                    >
                      Age *
                    </label>
                    <input
                      id="app-age"
                      type="number"
                      min={13}
                      max={80}
                      required
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      placeholder="e.g. 22"
                      className={`${inputCls} tabular-nums`}
                    />
                    {isUnder18 && (
                      <p className="text-xs text-[var(--accent-kicker)] mt-2 font-medium">
                        Applicants under 18 require parent or legal guardian consent in Step 4.
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
                  <div>
                    <label
                      htmlFor="app-city"
                      className="block text-[11px] font-semibold uppercase tracking-[0.18em] mb-2"
                    >
                      City *
                    </label>
                    <input
                      id="app-city"
                      type="text"
                      required
                      maxLength={100}
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Kolkata"
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="app-email"
                      className="block text-[11px] font-semibold uppercase tracking-[0.18em] mb-2"
                    >
                      Email Address *
                    </label>
                    <input
                      id="app-email"
                      type="email"
                      required
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className={inputCls}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="app-phone"
                      className="block text-[11px] font-semibold uppercase tracking-[0.18em] mb-2"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="app-phone"
                      type="tel"
                      required
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className={inputCls}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2 — Professional Information */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="border-b border-[var(--border-subtle)] pb-4">
                  <h2 className="font-editorial text-xl sm:text-2xl font-bold uppercase">
                    Step 2 — Professional Information
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Tell us about your modelling background and areas of interest.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="app-exp"
                    className="block text-[11px] font-semibold uppercase tracking-[0.18em] mb-2"
                  >
                    Modelling Experience *
                  </label>
                  <select
                    id="app-exp"
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className={inputCls}
                  >
                    {EXPERIENCE_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] mb-3">
                    Interested Modelling Categories *
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORY_OPTIONS.map((cat) => {
                      const selected = categories.includes(cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => toggleCategory(cat)}
                          className={`min-h-[44px] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] border transition-colors ${
                            selected
                              ? 'bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] border-[var(--accent-primary)]'
                              : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="app-link"
                    className="block text-[11px] font-semibold uppercase tracking-[0.18em] mb-2"
                  >
                    Portfolio Link (Optional)
                  </label>
                  <input
                    id="app-link"
                    type="url"
                    maxLength={300}
                    value={portfolioLink}
                    onChange={(e) => setPortfolioLink(e.target.value)}
                    placeholder="https://..."
                    className={inputCls}
                  />
                </div>

                <div>
                  <label
                    htmlFor="app-intro"
                    className="block text-[11px] font-semibold uppercase tracking-[0.18em] mb-2"
                  >
                    Short Introduction *
                  </label>
                  <textarea
                    id="app-intro"
                    rows={4}
                    required
                    maxLength={1500}
                    value={introduction}
                    onChange={(e) => setIntroduction(e.target.value)}
                    placeholder="Share a short introduction, goals, and whether you are looking for representation or a professional portfolio session."
                    className={`${inputCls} resize-y`}
                  />
                </div>
              </div>
            )}

            {/* Step 3 — Portfolio Uploads */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="border-b border-[var(--border-subtle)] pb-4">
                  <h2 className="font-editorial text-xl sm:text-2xl font-bold uppercase">
                    Step 3 — Portfolio Photographs
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Attach clear, well-lit photographs with minimal editing. Maximum 10 MB per file.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Headshot Upload */}
                  <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] p-5 flex flex-col justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] mb-1">
                        Upload Headshot *
                      </p>
                      <p className="text-xs text-[var(--text-muted)] mb-4">
                        Front-facing natural portrait in clear lighting.
                      </p>
                      {headshotPreview && (
                        <div className="aspect-[3/4] max-h-60 overflow-hidden bg-[var(--bg-surface-alt)] mb-4">
                          <img
                            src={headshotPreview}
                            alt="Selected headshot preview"
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                      )}
                    </div>
                    <label className="cursor-pointer min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-3 border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-text-on-primary)] transition-colors">
                      <Upload className="w-4 h-4 shrink-0" />
                      <span className="truncate">{headshotFile ? headshotFile.name : 'Choose Headshot'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => handleImageSelect(e, 'headshot')}
                      />
                    </label>
                  </div>

                  {/* Full-Length Upload */}
                  <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] p-5 flex flex-col justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] mb-1">
                        Upload Full-Length Photograph *
                      </p>
                      <p className="text-xs text-[var(--text-muted)] mb-4">
                        Head-to-toe frame against a clean background.
                      </p>
                      {fullLengthPreview && (
                        <div className="aspect-[3/4] max-h-60 overflow-hidden bg-[var(--bg-surface-alt)] mb-4">
                          <img
                            src={fullLengthPreview}
                            alt="Selected full-length preview"
                            className="w-full h-full object-cover object-top"
                          />
                        </div>
                      )}
                    </div>
                    <label className="cursor-pointer min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-3 border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-text-on-primary)] transition-colors">
                      <Upload className="w-4 h-4 shrink-0" />
                      <span className="truncate">
                        {fullLengthFile ? fullLengthFile.name : 'Choose Full-Length Photo'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => handleImageSelect(e, 'fullLength')}
                      />
                    </label>
                  </div>
                </div>

                {/* Optional Existing Portfolio */}
                <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em]">
                      Upload Existing Portfolio (Optional)
                    </p>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      Optional PDF comp card or additional editorial frame.
                    </p>
                  </div>
                  <label className="cursor-pointer min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-text-on-primary)] transition-colors shrink-0">
                    <Upload className="w-4 h-4 shrink-0" />
                    <span className="max-w-[200px] truncate">
                      {existingPortfolioFile ? existingPortfolioFile.name : 'Attach File'}
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      className="sr-only"
                      onChange={(e) => setExistingPortfolioFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Step 4 — Consent & Review */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="border-b border-[var(--border-subtle)] pb-4">
                  <h2 className="font-editorial text-xl sm:text-2xl font-bold uppercase">
                    Step 4 — Consent &amp; Submission Review
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Review your details and confirm consent before submitting privately.
                  </p>
                </div>

                {/* Summary Box */}
                <div className="bg-[var(--bg-surface-soft)] border border-[var(--border-subtle)] p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <p className="uppercase tracking-[0.18em] text-[var(--text-muted)]">Applicant</p>
                    <p className="font-semibold text-[var(--text-primary)] mt-1">
                      {fullName} ({age} yrs) · {city}
                    </p>
                  </div>
                  <div>
                    <p className="uppercase tracking-[0.18em] text-[var(--text-muted)]">Contact</p>
                    <p className="font-semibold text-[var(--text-primary)] mt-1 break-all">
                      {email} · {phone}
                    </p>
                  </div>
                  <div>
                    <p className="uppercase tracking-[0.18em] text-[var(--text-muted)]">
                      Experience &amp; Categories
                    </p>
                    <p className="font-semibold text-[var(--text-primary)] mt-1">
                      {experienceLevel} · {categories.join(', ')}
                    </p>
                  </div>
                  <div>
                    <p className="uppercase tracking-[0.18em] text-[var(--text-muted)]">Attachments</p>
                    <p className="font-semibold text-[var(--text-primary)] mt-1 truncate">
                      {headshotFile?.name}, {fullLengthFile?.name}
                      {existingPortfolioFile ? `, ${existingPortfolioFile.name}` : ''}
                    </p>
                  </div>
                </div>

                {/* Parent / Guardian Consent Workflow for Under-18 Applicants */}
                {isUnder18 && (
                  <div className="border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] p-5 sm:p-6 space-y-4">
                    <div className="flex items-center gap-2 text-[var(--text-primary)]">
                      <ShieldCheck className="w-5 h-5 text-[var(--accent-primary)] shrink-0" />
                      <h3 className="font-editorial text-sm font-bold uppercase tracking-[0.12em]">
                        Parent or Legal Guardian Consent Required (Applicant Under 18)
                      </h3>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      Because the listed age is under 18, a parent or legal guardian must provide
                      their details and explicitly approve this application.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="guardian-name"
                          className="block text-[11px] font-semibold uppercase tracking-[0.16em] mb-1.5"
                        >
                          Parent / Guardian Full Name *
                        </label>
                        <input
                          id="guardian-name"
                          type="text"
                          required
                          maxLength={120}
                          value={guardianName}
                          onChange={(e) => setGuardianName(e.target.value)}
                          placeholder="Full name of parent or legal guardian"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="guardian-contact"
                          className="block text-[11px] font-semibold uppercase tracking-[0.16em] mb-1.5"
                        >
                          Parent / Guardian Phone or Email *
                        </label>
                        <input
                          id="guardian-contact"
                          type="text"
                          required
                          maxLength={120}
                          value={guardianContact}
                          onChange={(e) => setGuardianContact(e.target.value)}
                          placeholder="Direct parent/guardian contact"
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <label className="flex items-start gap-3 cursor-pointer pt-1 min-h-[44px]">
                      <input
                        type="checkbox"
                        checked={guardianConsent}
                        onChange={(e) => setGuardianConsent(e.target.checked)}
                        className="mt-1 w-4 h-4 accent-[var(--accent-primary)] shrink-0"
                      />
                      <span className="text-xs text-[var(--text-primary)] leading-relaxed">
                        I am the parent or legal guardian of this applicant and authorize submitting
                        this private modelling application to ZSFilm Production.
                      </span>
                    </label>
                  </div>
                )}

                {/* Standard Consent Checkboxes */}
                <div className="space-y-4 pt-2">
                  <label className="flex items-start gap-3 cursor-pointer min-h-[44px]">
                    <input
                      type="checkbox"
                      checked={privacyConsent}
                      onChange={(e) => setPrivacyConsent(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-[var(--accent-primary)] shrink-0"
                    />
                    <span className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      I agree to the{' '}
                      <Link
                        to="/privacy-policy"
                        className="text-[var(--text-primary)] font-medium underline"
                      >
                        Privacy Policy
                      </Link>{' '}
                      and understand that my application is kept private and will never be published
                      publicly without separate written consent.
                    </span>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer min-h-[44px]">
                    <input
                      type="checkbox"
                      checked={photoPermissionConsent}
                      onChange={(e) => setPhotoPermissionConsent(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-[var(--accent-primary)] shrink-0"
                    />
                    <span className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      I confirm that I own or hold full permission to submit the attached
                      photographs for internal review by ZSFilm Production.
                    </span>
                  </label>
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="mt-6 border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] px-4 py-3 text-xs font-medium text-[var(--text-primary)]"
              >
                {errorMessage}
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="mt-10 pt-6 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3 sm:gap-4">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setErrorMessage('');
                    setStep((s) => Math.max(1, s - 1));
                  }}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-text-on-primary)] transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
              ) : (
                <div />
              )}

              {step < 4 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-7 sm:px-8 py-3.5 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-hover)] transition-colors"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3.5 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-60"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
                </button>
              )}
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
