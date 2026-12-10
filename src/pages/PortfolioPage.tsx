import React from 'react';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useCmsRuntime } from '../context/CmsEditorContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { buildWhatsAppUrl } from '../data/siteSettings';
import { PortfolioGallerySection } from '../components/PortfolioGallerySection';
import {
  EditableCtaLink,
  EditableSection,
  EditableText,
} from '../components/cms/EditablePrimitives';

export function PortfolioPage() {
  const { settings, portfolio, usingDemoPortfolio } = useSite();
  const { cms, getOrderedPageSections, isEditor } = useCmsRuntime();

  useDocumentMeta({
    title: cms.seo.portfolio?.title || 'Portfolio | ZSFilm Production Kolkata',
    description:
      cms.seo.portfolio?.description ||
      'Selected editorial, fashion, portrait, and studio photography showcase from ZSFilm Production in Kolkata.',
  });

  const waUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.brandName}! I would like to enquire about booking a Modelling Portfolio Session.`
  );

  const sectionRenderers: Record<string, () => React.ReactNode> = {
    'portfolio-header': () => (
      <EditableSection
        key="portfolio-header"
        sectionId="portfolio-header"
        defaultBgClass="bg-[var(--bg-canvas)]"
        defaultSpacingClass="pt-14 pb-10 lg:pt-24 lg:pb-16"
        className="border-b border-[var(--border-subtle)]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <EditableText
              textKey="portfolio.header.kicker"
              fallback="SELECTED WORK"
              label="Portfolio Kicker"
              as="p"
              className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--accent-kicker)] mb-4"
            />
            <EditableText
              textKey="portfolio.header.headline"
              fallback="PORTFOLIO"
              label="Portfolio Headline"
              as="h1"
              className="font-editorial font-black uppercase text-4xl sm:text-6xl lg:text-7xl leading-[0.92] tracking-[-0.03em]"
            />
            <EditableText
              textKey="portfolio.header.body"
              fallback="A visual exploration of fashion, creativity and individuality. Tap any frame to inspect full-screen in our editorial lightbox."
              label="Portfolio Intro"
              as="p"
              className="text-sm sm:text-base text-[var(--text-secondary)] mt-5 max-w-xl leading-relaxed"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-end shrink-0">
            {waUrl && !isEditor && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] inline-flex items-center gap-2 px-6 py-4 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-hover)] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span>Portfolio Enquiry</span>
              </a>
            )}
            <EditableCtaLink
              sectionId="portfolio-header"
              slot="primary"
              fallbackLabel="Book Portfolio Session"
              fallbackLink="/contact?service=Modelling+Portfolio+Services"
              className="min-h-[48px] inline-flex items-center gap-2 px-7 py-4 border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-text-on-primary)] transition-colors"
            >
              {(label) => (
                <>
                  <span>{label}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </EditableCtaLink>
          </div>
        </div>
      </EditableSection>
    ),

    'portfolio-gallery': () => (
      <EditableSection
        key="portfolio-gallery"
        sectionId="portfolio-gallery"
        defaultBgClass="bg-[var(--bg-canvas)]"
        defaultSpacingClass="py-10 lg:py-20"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <PortfolioGallerySection items={portfolio} usingDemoPortfolio={usingDemoPortfolio} />
        </div>
      </EditableSection>
    ),
  };

  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-[80vh]">
      {getOrderedPageSections('portfolio').map((sec) => {
        const render = sectionRenderers[sec.id];
        return render ? render() : null;
      })}
    </div>
  );
}
