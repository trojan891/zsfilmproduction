import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useCmsRuntime } from '../context/CmsEditorContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import {
  BUSINESS_LISTING_STATS,
  buildMailtoUrl,
  buildTelUrl,
  buildWhatsAppUrl,
} from '../data/siteSettings';
import { ContactEnquiryForm } from '../components/ContactEnquiryForm';
import { StudioMap } from '../components/StudioMap';
import { EditableSection, EditableText } from '../components/cms/EditablePrimitives';

export function ContactPage() {
  const { settings } = useSite();
  const { cms, getOrderedPageSections, isEditor } = useCmsRuntime();
  const [searchParams] = useSearchParams();

  useDocumentMeta({
    title: cms.seo.contact?.title || 'Contact Us | ZSFilm Production Regent Park, Kolkata',
    description:
      cms.seo.contact?.description ||
      'Contact ZSFilm Production at 82, Regent Place, Regent Park, Kolkata – 700040 for modelling portfolios, agency services, and career enquiries.',
  });

  const preselectedService = searchParams.get('service') || 'Modelling Portfolio Services';
  const preselectedSubject = searchParams.get('subject') || '';

  const telHref = buildTelUrl(settings.phoneNumber);
  const waHref = buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappMessage);
  const mailHref = buildMailtoUrl(settings.email, `Studio Enquiry — ${settings.brandName}`);
  const mapsHref = settings.googleMapsUrl || BUSINESS_LISTING_STATS.googleMapsDirectionsUrl;

  const socialChannels = [
    { label: 'Instagram', url: settings.instagramUrl },
    { label: 'Facebook', url: settings.facebookUrl },
    { label: 'YouTube', url: settings.youtubeUrl },
  ];

  const sectionRenderers: Record<string, () => React.ReactNode> = {
    'contact-header': () => (
      <EditableSection
        key="contact-header"
        sectionId="contact-header"
        defaultBgClass="bg-[var(--bg-canvas)]"
        defaultSpacingClass="pt-12 pb-10 sm:pt-16 sm:pb-12 lg:pt-24 lg:pb-16"
        className="border-b border-[var(--border-subtle)]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <EditableText
            textKey="contact.header.kicker"
            fallback="CONTACT & STUDIO LOCATION"
            label="Contact Kicker"
            as="p"
            className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--accent-kicker)] mb-4"
          />
          <EditableText
            textKey="contact.header.headline"
            fallback="LET'S CREATE SOMETHING EXTRAORDINARY."
            label="Contact Headline"
            as="h1"
            className="font-editorial font-black uppercase text-4xl sm:text-6xl lg:text-7xl leading-[0.92] tracking-[-0.03em] max-w-4xl"
          />
        </div>
      </EditableSection>
    ),

    'contact-main': () => (
      <EditableSection
        key="contact-main"
        sectionId="contact-main"
        defaultBgClass="bg-[var(--bg-canvas)]"
        defaultSpacingClass="py-12 sm:py-14 lg:py-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Studio Information & Map */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-9 space-y-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-kicker)] mb-2">
                  STUDIO ADDRESS
                </p>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[var(--accent-primary)] mt-1 shrink-0" />
                  <div>
                    <p className="font-editorial text-sm font-bold uppercase tracking-[0.08em]">
                      {settings.brandName}
                    </p>
                    <p className="text-sm text-[var(--text-secondary)] mt-1 leading-relaxed">
                      {settings.address}
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-[var(--border-subtle)] pt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-kicker)] mb-2">
                  LISTED WORKING HOURS
                </p>
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                  <p className="text-sm text-[var(--text-secondary)]">{settings.workingHours}</p>
                </div>
              </div>

              {settings.phoneNumber && (
                <div className="border-t border-[var(--border-subtle)] pt-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-kicker)] mb-2">
                    PHONE &amp; WHATSAPP
                  </p>
                  <a
                    href={telHref}
                    className="inline-flex items-center gap-2 min-h-[40px] text-sm font-medium text-[var(--text-primary)] hover:underline"
                  >
                    <Phone className="w-4 h-4 shrink-0" />
                    <span>{settings.phoneNumber}</span>
                  </a>
                </div>
              )}

              {settings.email && (
                <div className="border-t border-[var(--border-subtle)] pt-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-kicker)] mb-2">
                    OFFICIAL EMAIL
                  </p>
                  <a
                    href={mailHref}
                    className="inline-flex items-center gap-2 min-h-[40px] text-sm text-[var(--text-primary)] hover:underline break-all"
                  >
                    <Mail className="w-4 h-4 shrink-0" />
                    <span>{settings.email}</span>
                  </a>
                </div>
              )}

              <div className="border-t border-[var(--border-subtle)] pt-5 flex flex-wrap gap-3">
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-hover)] transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                    <span>WhatsApp</span>
                  </a>
                )}

                {telHref && (
                  <a
                    href={telHref}
                    className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-text-on-primary)] transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call Now</span>
                  </a>
                )}

                {mailHref && (
                  <a
                    href={mailHref}
                    className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-text-on-primary)] transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email Us</span>
                  </a>
                )}

                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-text-on-primary)] transition-colors"
                >
                  <span>Get Directions</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Social Channels Block */}
              <div id="social" className="border-t border-[var(--border-subtle)] pt-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-kicker)] mb-3">
                  SOCIAL CHANNELS
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  {socialChannels.map((channel) => {
                    const hasUrl = channel.url && /^https?:\/\//i.test(channel.url);
                    return hasUrl ? (
                      <a
                        key={channel.label}
                        href={channel.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] inline-flex items-center gap-1 font-semibold uppercase tracking-[0.14em] text-[var(--text-primary)] hover:underline"
                      >
                        <span>{channel.label}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <span
                        key={channel.label}
                        className="uppercase tracking-[0.14em] text-[var(--text-muted)]"
                      >
                        {channel.label} (Configurable in Contact Settings)
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {!isEditor && <StudioMap address={settings.address} />}
          </div>

          {/* Enquiry Form */}
          <div className="lg:col-span-7">
            <ContactEnquiryForm
              defaultService={preselectedService}
              defaultSubject={preselectedSubject}
            />
          </div>
        </div>
      </EditableSection>
    ),
  };

  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {getOrderedPageSections('contact').map((sec) => {
        const render = sectionRenderers[sec.id];
        return render ? render() : null;
      })}
    </div>
  );
}
