import React from 'react';
import { ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useCmsRuntime } from '../context/CmsEditorContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { BUSINESS_LISTING_STATS, MEDIA_ASSETS, buildWhatsAppUrl } from '../data/siteSettings';
import {
  EditableCtaLink,
  EditableImage,
  EditableSection,
  EditableText,
} from '../components/cms/EditablePrimitives';

export function AboutPage() {
  const { settings } = useSite();
  const { cms, getOrderedPageSections, isEditor } = useCmsRuntime();

  useDocumentMeta({
    title: cms.seo.about?.title || 'About Us | ZSFilm Production Kolkata',
    description:
      cms.seo.about?.description ||
      'Learn about ZSFilm Production, a Kolkata-based modelling agency and professional portfolio studio located in Regent Park, Kolkata.',
  });

  const waUrl = buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappMessage);

  const studioPillars = [
    {
      index: '01',
      title: 'Portfolio Craftsmanship',
      body: 'Every studio session is planned around disciplined lighting, authentic expression, and editorial framing that helps aspiring and established models present themselves clearly.',
    },
    {
      index: '02',
      title: 'Consent-First Representation',
      body: 'We publish model profiles and photography strictly with explicit consent. Private contact details, personal addresses, and applicant submissions are never made public.',
    },
    {
      index: '03',
      title: 'Transparent Communication',
      body: 'From initial modelling career enquiries to studio portfolio sessions in Regent Park, Kolkata, we prioritize clear communication without exaggerated guarantees.',
    },
  ];

  const sectionRenderers: Record<string, () => React.ReactNode> = {
    'about-header': () => (
      <EditableSection
        key="about-header"
        sectionId="about-header"
        defaultBgClass="bg-[var(--bg-canvas)]"
        defaultSpacingClass="pt-14 pb-12 lg:pt-24 lg:pb-20"
        className="border-b border-[var(--border-subtle)]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <EditableText
            textKey="about.header.kicker"
            fallback="ABOUT ZSFILM PRODUCTION"
            label="About Page Kicker"
            as="p"
            className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--accent-kicker)] mb-4"
          />
          <EditableText
            textKey="about.header.headline"
            fallback="EVERY FACE HAS A STORY."
            label="About Page Headline"
            as="h1"
            className="font-editorial font-black uppercase text-4xl sm:text-6xl lg:text-[82px] leading-[0.92] tracking-[-0.03em] text-[var(--text-primary)] max-w-4xl"
          />
          <EditableText
            textKey="about.header.body"
            fallback="ZSFilm Production is a Kolkata-based modelling agency and modelling portfolio studio located in Regent Park. We work with aspiring and professional models to create disciplined portfolios and support modelling enquiries with creative visual storytelling."
            label="About Intro Paragraph"
            as="p"
            className="text-sm sm:text-lg text-[var(--text-secondary)] max-w-2xl mt-6 leading-relaxed"
          />
        </div>
      </EditableSection>
    ),

    'about-identity': () => (
      <EditableSection
        key="about-identity"
        sectionId="about-identity"
        defaultBgClass="bg-[var(--bg-surface)]"
        className="border-b border-[var(--border-subtle)]"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-2 items-stretch">
          <div className="min-h-[320px] lg:min-h-[580px] bg-[var(--bg-surface-alt)]">
            <EditableImage
              imageKey="about.identity.studio"
              fallbackUrl={MEDIA_ASSETS.studioBts}
              fallbackAlt="Behind-the-scenes photography setup inside ZSFilm Production studio"
              fallbackTitle="ZSFILM STUDIO"
              label="Studio Identity Image"
              className="w-full h-full theme-photo"
            />
          </div>

          <div className="px-5 sm:px-10 lg:px-16 py-14 lg:py-24 flex flex-col justify-between gap-10">
            <div>
              <EditableText
                textKey="about.identity.kicker"
                fallback="STUDIO IDENTITY"
                label="Identity Kicker"
                as="p"
                className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent-kicker)] mb-4"
              />
              <EditableText
                textKey="about.identity.headline"
                fallback="BUILT FOR CLARITY, DISCIPLINE & VISUAL PRESENCE."
                label="Identity Headline"
                as="h2"
                className="font-editorial text-3xl sm:text-4xl font-black uppercase tracking-[-0.02em] mb-6"
              />
              <EditableText
                textKey="about.identity.body1"
                fallback="Based at 82, Regent Place, Regent Park, Kolkata, our studio approaches modelling portfolios with an editorial lens. Rather than overcrowded templates or over-edited visuals, we focus on clean silhouettes, strong portraiture, and natural poise."
                label="Identity Paragraph 1"
                as="p"
                className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-5"
              />
              <EditableText
                textKey="about.identity.body2"
                fallback="Whether you are preparing your first portfolio or updating your lookbook for new modelling enquiries, our team works closely with each individual to plan styling, lighting, and frame selection."
                label="Identity Paragraph 2"
                as="p"
                className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-2 gap-6 border-t border-[var(--border-subtle)] pt-8">
              <div>
                <p className="font-editorial text-3xl font-black tabular-nums text-[var(--accent-primary)]">
                  {BUSINESS_LISTING_STATS.rating}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  Listed rating ({BUSINESS_LISTING_STATS.totalRatings} ratings)
                </p>
              </div>
              <div>
                <p className="font-editorial text-3xl font-black">KOLKATA</p>
                <p className="text-xs text-[var(--text-muted)] mt-1">Regent Park Studio</p>
              </div>
            </div>
          </div>
        </div>
      </EditableSection>
    ),

    'about-pillars': () => (
      <EditableSection
        key="about-pillars"
        sectionId="about-pillars"
        id="team"
        defaultBgClass="bg-[var(--bg-canvas)]"
        defaultSpacingClass="py-16 lg:py-28"
        className="border-b border-[var(--border-subtle)]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[var(--border-subtle)] mb-12">
            <div>
              <EditableText
                textKey="about.pillars.kicker"
                fallback="OUR APPROACH & TEAM"
                label="Pillars Kicker"
                as="p"
                className="text-[11px] uppercase tracking-[0.24em] text-[var(--accent-kicker)] mb-2"
              />
              <EditableText
                textKey="about.pillars.headline"
                fallback="HOW WE WORK"
                label="Pillars Headline"
                as="h2"
                className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-[-0.02em]"
              />
            </div>
            <EditableText
              textKey="about.pillars.sub"
              fallback="Our studio team brings together photography direction, portfolio curation, and talent coordination under one roof in South Kolkata."
              label="Pillars Subtitle"
              as="p"
              className="text-sm text-[var(--text-secondary)] max-w-md leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {studioPillars.map((pillar) => (
              <div
                key={pillar.index}
                className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-7 sm:p-8 flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs tabular-nums text-[var(--accent-kicker)] font-semibold mb-4">
                    {pillar.index}.
                  </p>
                  <h3 className="font-editorial text-xl font-bold uppercase tracking-tight mb-4">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {pillar.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </EditableSection>
    ),

    'about-cta': () => (
      <EditableSection
        key="about-cta"
        sectionId="about-cta"
        defaultBgClass="bg-[var(--bg-dark-band)] text-white"
        defaultSpacingClass="py-16 lg:py-24"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <EditableText
              textKey="about.cta.kicker"
              fallback="REGENT PARK · KOLKATA"
              label="CTA Kicker"
              as="p"
              className="text-[11px] uppercase tracking-[0.24em] text-white/60 mb-3"
            />
            <EditableText
              textKey="about.cta.headline"
              fallback="READY TO START YOUR PORTFOLIO?"
              label="CTA Headline"
              as="h2"
              className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-[-0.02em]"
            />
            <p className="text-sm text-white/75 mt-4 max-w-xl leading-relaxed">
              {settings.address} · {settings.workingHours}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <EditableCtaLink
              sectionId="about-cta"
              slot="primary"
              fallbackLabel="Become a Model"
              fallbackLink="/apply"
              className="min-h-[48px] px-7 py-4 bg-white text-[#080808] text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#E5E4DF] transition-colors inline-flex items-center gap-2"
            >
              {(label) => (
                <>
                  <span>{label}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </EditableCtaLink>
            <EditableCtaLink
              sectionId="about-cta"
              slot="secondary"
              fallbackLabel="Contact Studio"
              fallbackLink="/contact"
              className="min-h-[48px] px-7 py-4 border border-white/35 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-white hover:text-[#080808] transition-colors inline-flex items-center gap-2"
            >
              {(label) => (
                <>
                  <span>{label}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </>
              )}
            </EditableCtaLink>
            {waUrl && !isEditor && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-6 py-4 border border-white/35 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-white hover:text-[#080808] transition-colors inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      </EditableSection>
    ),
  };

  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {getOrderedPageSections('about').map((sec) => {
        const render = sectionRenderers[sec.id];
        return render ? render() : null;
      })}
    </div>
  );
}
