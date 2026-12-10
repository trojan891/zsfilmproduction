import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  Compass,
  Layers,
  Mail,
  MessageCircle,
  Phone,
  Star,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useTheme } from '../context/ThemeContext';
import { useCmsRuntime } from '../context/CmsEditorContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import {
  BUSINESS_LISTING_STATS,
  MEDIA_ASSETS,
  buildMailtoUrl,
  buildTelUrl,
  buildWhatsAppUrl,
} from '../data/siteSettings';
import { EditorialImage } from '../components/EditorialImage';
import { PortfolioGallerySection } from '../components/PortfolioGallerySection';
import { ContactEnquiryForm } from '../components/ContactEnquiryForm';
import { StudioMap } from '../components/StudioMap';
import {
  EditableCtaLink,
  EditableImage,
  EditableSection,
  EditableText,
} from '../components/cms/EditablePrimitives';

export function HomePage() {
  const {
    settings,
    models,
    usingDemoModels,
    portfolio,
    usingDemoPortfolio,
    castings,
    services,
    reviews,
  } = useSite();
  const { theme } = useTheme();
  const { cms, getOrderedPageSections, isEditor } = useCmsRuntime();

  useDocumentMeta({
    title: cms.seo.home?.title || settings.seoTitle,
    description: cms.seo.home?.description || settings.seoDescription,
  });

  const isDark = theme === 'dark-color';
  const isColorful = theme !== 'mono';

  const featuredModels = models.slice(0, 4);
  const telHref = buildTelUrl(settings.phoneNumber);
  const waHref = buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappMessage);
  const mailHref = buildMailtoUrl(settings.email);
  const mapsHref = settings.googleMapsUrl || BUSINESS_LISTING_STATS.googleMapsDirectionsUrl;

  const categoryCards = [
    {
      id: 'men',
      titleKey: 'home.cat.men.title',
      descKey: 'home.cat.men.desc',
      ctaKey: 'home.cat.men.cta',
      imgKey: 'home.cat.men',
      title: 'MEN',
      description: 'Discover male modelling portfolios.',
      cta: 'EXPLORE MEN',
      to: '/models?category=Men',
      image: MEDIA_ASSETS.menEditorial,
      alt: 'Male fashion model editorial portrait',
      accentClass: isColorful ? 'border-t-2 border-t-[#3B82F6] md:border-t-0' : '',
    },
    {
      id: 'women',
      titleKey: 'home.cat.women.title',
      descKey: 'home.cat.women.desc',
      ctaKey: 'home.cat.women.cta',
      imgKey: 'home.cat.women',
      title: 'WOMEN',
      description: 'Discover female modelling portfolios.',
      cta: 'EXPLORE WOMEN',
      to: '/models?category=Women',
      image: MEDIA_ASSETS.campaignPortrait,
      alt: 'Female fashion model editorial portrait',
      accentClass: isColorful ? 'border-t-2 border-t-[#F43F5E] md:border-t-0' : '',
    },
    {
      id: 'newfaces',
      titleKey: 'home.cat.newfaces.title',
      descKey: 'home.cat.newfaces.desc',
      ctaKey: 'home.cat.newfaces.cta',
      imgKey: 'home.cat.newfaces',
      title: 'NEW FACES',
      description: 'Discover emerging modelling talent.',
      cta: 'DISCOVER TALENT',
      to: '/models?category=New%20Faces',
      image: MEDIA_ASSETS.newFacesEditorial,
      alt: 'Emerging fashion model scouting portrait',
      accentClass: isColorful ? 'border-t-2 border-t-[#F59E0B] md:border-t-0' : '',
    },
  ];

  const highlights = [
    {
      icon: Camera,
      titleKey: 'home.highlights.1.title',
      subKey: 'home.highlights.1.sub',
      title: 'PROFESSIONAL PORTFOLIOS',
      subtitle: 'Showcase your talent.',
    },
    {
      icon: Layers,
      titleKey: 'home.highlights.2.title',
      subKey: 'home.highlights.2.sub',
      title: 'CREATIVE TEAM',
      subtitle: 'Bring your ideas to life.',
    },
    {
      icon: Compass,
      titleKey: 'home.highlights.3.title',
      subKey: 'home.highlights.3.sub',
      title: 'MODELLING OPPORTUNITIES',
      subtitle: 'Explore available opportunities.',
    },
    {
      icon: Star,
      titleKey: 'home.highlights.4.title',
      subKey: 'home.highlights.4.sub',
      title: 'CLIENT FEEDBACK',
      subtitle: '4.8/5 listed rating.',
    },
  ];

  const sectionRenderers: Record<string, () => React.ReactNode> = {
    'home-hero': () => (
      <EditableSection
        key="home-hero"
        sectionId="home-hero"
        ariaLabel="ZSFilm Production Hero"
        defaultBgClass="bg-[var(--bg-canvas)]"
        className="relative w-full overflow-hidden border-b border-[var(--border-subtle)]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 relative min-h-[560px] sm:min-h-[680px] lg:min-h-[780px] flex flex-col justify-between pt-6 pb-8 sm:pt-10 sm:pb-12">
          <motion.div
            initial={isEditor ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 flex items-start justify-between gap-4"
          >
            <EditableText
              textKey="home.hero.kicker"
              fallback={settings.heroKicker || 'WHERE TALENT\nMEETS\nOPPORTUNITY.'}
              label="Hero Kicker"
              as="p"
              className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.26em] leading-[1.7] text-[var(--accent-kicker)] whitespace-pre-line"
            />
            <EditableText
              textKey="home.hero.location"
              fallback="REGENT PARK · KOLKATA"
              label="Hero Location Label"
              as="p"
              className="hidden sm:block text-[10px] uppercase tracking-[0.26em] text-[var(--text-muted)] text-right"
            />
          </motion.div>

          <div className="relative flex-1 flex items-center justify-center my-4 sm:my-0 min-h-[360px] sm:min-h-[480px] lg:min-h-[560px]">
            <EditableText
              textKey="home.hero.headline"
              fallback={settings.displayLogo || 'ZSFILM'}
              label="Hero Display Wordmark"
              as="h1"
              className={`font-editorial font-black uppercase text-center leading-[0.82] tracking-[-0.045em] text-[22vw] sm:text-[21vw] xl:text-[295px] w-full z-10 ${
                isDark ? 'text-white/95' : 'text-[var(--text-primary)]'
              } ${isEditor ? '' : 'select-none pointer-events-none'}`}
            />

            <div className="absolute inset-x-0 bottom-[-28px] sm:bottom-[-48px] flex justify-center z-20 pointer-events-none">
              <div
                className={`w-[245px] sm:w-[360px] md:w-[410px] lg:w-[475px] aspect-[3/4] flex items-end justify-center relative overflow-hidden ${
                  isEditor ? 'pointer-events-auto' : ''
                } ${isDark ? 'border border-white/15 bg-[#E5E4DF] shadow-2xl' : ''}`}
              >
                <EditableImage
                  imageKey="home.hero.model"
                  fallbackUrl={settings.heroImage || MEDIA_ASSETS.heroModel}
                  fallbackAlt="Editorial fashion model in tailored black suit overlapping ZSFILM wordmark"
                  fallbackTitle="ZSFILM"
                  label="Hero Foreground Model"
                  priority
                  className={`w-full h-full ${
                    isDark ? 'theme-photo' : 'mix-blend-multiply theme-photo'
                  }`}
                />
                {isDark && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0A0B10] to-transparent pointer-events-none"
                  />
                )}
              </div>
            </div>
          </div>

          <div className="relative z-30 flex flex-col sm:flex-row sm:items-end justify-between gap-5 pt-4">
            <div className="flex flex-col xs:flex-row sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <EditableCtaLink
                sectionId="home-hero"
                slot="primary"
                fallbackLabel="EXPLORE PORTFOLIO"
                fallbackLink="/portfolio"
                className="min-h-[46px] px-6 sm:px-7 py-3.5 inline-flex items-center justify-center bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-[11px] font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap"
              />
              <EditableCtaLink
                sectionId="home-hero"
                slot="secondary"
                fallbackLabel="BECOME A MODEL"
                fallbackLink="/apply"
                className="min-h-[46px] px-6 sm:px-7 py-3.5 inline-flex items-center justify-center bg-[var(--bg-canvas)]/90 border border-[var(--border-strong)] text-[var(--text-primary)] text-[11px] font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-primary)] hover:text-white hover:border-[var(--accent-primary)] transition-colors whitespace-nowrap"
              />
            </div>

            <EditableText
              textKey="home.hero.tagline"
              fallback={settings.heroTagline || 'FASHION\nTALENT\nCREATIVITY'}
              label="Hero Tagline"
              as="p"
              className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.26em] leading-[1.7] text-[var(--text-secondary)] sm:text-right whitespace-pre-line"
            />
          </div>
        </div>
      </EditableSection>
    ),

    'home-categories': () => (
      <EditableSection
        key="home-categories"
        sectionId="home-categories"
        ariaLabel="Modelling Categories"
        defaultBgClass="bg-[var(--bg-dark-band)] text-white"
        className="w-full"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="editorial-scroll-x flex md:grid md:grid-cols-3 md:overflow-visible snap-x snap-mandatory gap-4 sm:gap-6 md:gap-0 md:divide-x md:divide-white/15 py-6 sm:py-8 md:py-0">
            {categoryCards.map((cat) => (
              <div
                key={cat.id}
                className={`group min-w-[82vw] sm:min-w-[58vw] md:min-w-0 snap-start flex items-stretch gap-4 sm:gap-5 md:gap-6 md:py-10 md:px-7 first:md:pl-0 last:md:pr-0 border border-white/15 md:border-0 p-4 md:p-0 ${cat.accentClass}`}
              >
                <div className="w-24 sm:w-28 lg:w-32 aspect-[3/4] shrink-0 overflow-hidden bg-white/10">
                  <EditableImage
                    imageKey={cat.imgKey}
                    fallbackUrl={cat.image}
                    fallbackAlt={cat.alt}
                    fallbackTitle={cat.title}
                    label={`${cat.title} Category Image`}
                    className="w-full h-full theme-photo group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-col justify-between py-1 min-w-0 flex-1">
                  <div>
                    <EditableText
                      textKey={cat.titleKey}
                      fallback={cat.title}
                      label={`${cat.title} Heading`}
                      as="h2"
                      className="font-editorial text-xl lg:text-2xl font-bold uppercase tracking-[0.06em] text-white"
                    />
                    <EditableText
                      textKey={cat.descKey}
                      fallback={cat.description}
                      label={`${cat.title} Description`}
                      as="p"
                      className="text-xs sm:text-sm text-white/70 mt-2 leading-relaxed"
                    />
                  </div>
                  {isEditor ? (
                    <EditableText
                      textKey={cat.ctaKey}
                      fallback={cat.cta}
                      label={`${cat.title} CTA`}
                      as="span"
                      className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white mt-5"
                    />
                  ) : (
                    <Link
                      to={cat.to}
                      className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white mt-5 group-hover:translate-x-1 transition-transform"
                    >
                      <span>{cms.texts[cat.ctaKey]?.value || cat.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </EditableSection>
    ),

    'home-campaign': () => (
      <EditableSection
        key="home-campaign"
        sectionId="home-campaign"
        ariaLabel="New Faces Campaign"
        defaultBgClass="bg-[var(--bg-banner)] text-[var(--text-primary)]"
        className="w-full border-b border-[var(--border-subtle)] overflow-hidden"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[500px] lg:min-h-[620px]">
            <div className="lg:col-span-7 py-12 sm:py-16 lg:py-24 lg:pr-12 flex flex-col justify-center">
              <EditableText
                textKey="home.campaign.kicker"
                fallback="DISCOVER YOUR POTENTIAL"
                label="Campaign Kicker"
                as="p"
                className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--accent-kicker)] mb-5"
              />
              <EditableText
                textKey="home.campaign.headline"
                fallback={'NEW\nFACES.\nNEW\nPOSSIBILITIES.'}
                label="Campaign Headline"
                as="h2"
                className="font-editorial font-black uppercase text-4xl sm:text-6xl lg:text-[74px] leading-[0.94] tracking-[-0.03em] text-[var(--text-primary)] mb-7 whitespace-pre-line"
              />
              <EditableText
                textKey="home.campaign.body"
                fallback="Explore your potential in modelling with professional portfolio services and a platform to showcase your talent."
                label="Campaign Description"
                as="p"
                className="text-sm sm:text-base text-[var(--text-secondary)] max-w-md leading-relaxed mb-9"
              />
              <div className="flex flex-wrap items-center gap-3">
                <EditableCtaLink
                  sectionId="home-campaign"
                  slot="primary"
                  fallbackLabel="START YOUR JOURNEY"
                  fallbackLink="/apply"
                  className="min-h-[48px] inline-flex items-center gap-3 px-8 py-4 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-hover)] transition-colors"
                >
                  {(label) => (
                    <>
                      <span>{label}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </EditableCtaLink>
                {waHref && !isEditor && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] inline-flex items-center gap-2 px-6 py-4 border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-primary)] hover:text-white transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    <span>Enquire on WhatsApp</span>
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 relative flex items-end justify-center lg:justify-end">
              <div className="w-full max-w-[460px] lg:max-w-none lg:h-full aspect-[3/4] lg:aspect-auto overflow-hidden">
                <EditableImage
                  imageKey="home.campaign.portrait"
                  fallbackUrl={settings.campaignImage || MEDIA_ASSETS.campaignPortrait}
                  fallbackAlt="Cinematic fashion model portrait for New Faces campaign"
                  fallbackTitle="NEW FACES"
                  label="Campaign Portrait Image"
                  className="w-full h-full theme-photo"
                />
              </div>
            </div>
          </div>
        </div>
      </EditableSection>
    ),

    'home-highlights': () => (
      <EditableSection
        key="home-highlights"
        sectionId="home-highlights"
        ariaLabel="Studio Highlights"
        defaultBgClass="bg-[var(--bg-canvas)]"
        defaultSpacingClass="py-12 lg:py-16"
        className="w-full border-b border-[var(--border-subtle)]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 lg:gap-10">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.titleKey}
                  className="flex items-start gap-4 border-t border-[var(--border-subtle)] pt-5"
                >
                  <Icon
                    className="w-5 h-5 text-[var(--accent-primary)] shrink-0 mt-0.5"
                    strokeWidth={1.5}
                  />
                  <div>
                    <EditableText
                      textKey={item.titleKey}
                      fallback={item.title}
                      label={`Highlight: ${item.title}`}
                      as="h3"
                      className="font-editorial text-xs font-bold uppercase tracking-[0.16em] text-[var(--text-primary)]"
                    />
                    <EditableText
                      textKey={item.subKey}
                      fallback={item.subtitle}
                      label={`Highlight Subtitle`}
                      as="p"
                      className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </EditableSection>
    ),

    'home-models': () => (
      <EditableSection
        key="home-models"
        sectionId="home-models"
        ariaLabel="Featured Models"
        defaultBgClass="bg-[var(--bg-surface)]"
        defaultSpacingClass="py-16 lg:py-28"
        className="w-full"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[var(--border-subtle)] mb-10">
            <div>
              <EditableText
                textKey="home.models.kicker"
                fallback="TALENT ROSTER"
                label="Models Kicker"
                as="p"
                className="text-[11px] uppercase tracking-[0.24em] text-[var(--accent-kicker)] mb-2"
              />
              <EditableText
                textKey="home.models.headline"
                fallback="THE FACES OF ZSFILM"
                label="Models Headline"
                as="h2"
                className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-[-0.02em] text-[var(--text-primary)]"
              />
            </div>
            <EditableCtaLink
              sectionId="home-models"
              slot="primary"
              fallbackLabel="VIEW ALL MODELS"
              fallbackLink="/models"
              className="inline-flex items-center gap-2 min-h-[44px] text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors whitespace-nowrap"
            >
              {(label) => (
                <>
                  <span>{label}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </EditableCtaLink>
          </div>

          {usingDemoModels && (
            <p className="text-xs text-[var(--text-muted)] mb-8 leading-relaxed">
              Demonstration profiles shown for layout preview. Verified ZSFilm Production talent
              profiles are published only with documented model consent.
            </p>
          )}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6 lg:gap-7">
            {featuredModels.map((model) => (
              <Link
                key={model.id}
                to={`/models/${model.slug}`}
                onClick={(e) => isEditor && e.preventDefault()}
                className="group block border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] overflow-hidden"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-[var(--bg-surface-alt)]">
                  <EditorialImage
                    src={model.coverImage}
                    alt={`${model.name} — ${model.category} model portfolio`}
                    fallbackTitle={model.name}
                    className="w-full h-full object-cover object-top theme-photo group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 sm:p-5 text-white">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-white/80 mb-1">
                      {model.category}
                      {model.height ? ` · ${model.height}` : ''}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em]">
                      <span>View Profile</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>

                <div className="p-3.5 sm:p-4 bg-[var(--bg-surface)] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-editorial text-sm sm:text-base font-bold uppercase tracking-[0.03em] text-[var(--text-primary)] truncate">
                      {model.name}
                    </h3>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                      <span>{model.category}</span>
                      {model.isDemo && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>Demo</span>
                        </>
                      )}
                    </p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] shrink-0 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </EditableSection>
    ),

    'home-about': () => (
      <EditableSection
        key="home-about"
        sectionId="home-about"
        ariaLabel="About ZSFilm Production"
        defaultBgClass="bg-[var(--bg-canvas)]"
        className="w-full border-y border-[var(--border-subtle)]"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-2 items-stretch">
          <div className="min-h-[320px] lg:min-h-[580px] bg-[var(--bg-surface-alt)] overflow-hidden">
            <EditableImage
              imageKey="home.about.studio"
              fallbackUrl={MEDIA_ASSETS.studioBts}
              fallbackAlt="Behind-the-scenes photography session inside a fashion studio"
              fallbackTitle="ZSFILM STUDIO"
              label="About Studio Image"
              className="w-full h-full theme-photo"
            />
          </div>

          <div className="px-5 sm:px-10 lg:px-16 xl:px-20 py-14 lg:py-24 flex flex-col justify-center">
            <EditableText
              textKey="home.about.kicker"
              fallback="ABOUT ZSFILM"
              label="About Kicker"
              as="p"
              className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--accent-kicker)] mb-5"
            />
            <EditableText
              textKey="home.about.headline"
              fallback={'EVERY FACE\nHAS A STORY.'}
              label="About Headline"
              as="h2"
              className="font-editorial font-black uppercase text-4xl sm:text-5xl lg:text-6xl leading-[0.95] tracking-[-0.03em] text-[var(--text-primary)] mb-7 whitespace-pre-line"
            />
            <EditableText
              textKey="home.about.body"
              fallback="ZSFilm Production is a Kolkata-based modelling agency and portfolio studio offering services for aspiring and professional models. Our focus is on helping talent present themselves through professional portfolios and creative visual storytelling."
              label="About Story Paragraph"
              as="p"
              className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-lg mb-10"
            />
            <div>
              <EditableCtaLink
                sectionId="home-about"
                slot="primary"
                fallbackLabel="DISCOVER OUR STORY"
                fallbackLink="/about"
                className="min-h-[48px] inline-flex items-center gap-3 px-8 py-4 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-hover)] transition-colors"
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
        </div>
      </EditableSection>
    ),

    'home-services': () => (
      <EditableSection
        key="home-services"
        sectionId="home-services"
        ariaLabel="Our Services"
        defaultBgClass="bg-[var(--bg-surface)]"
        defaultSpacingClass="py-16 lg:py-28"
        className="w-full"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[var(--border-subtle)] mb-12">
            <div>
              <EditableText
                textKey="home.services.kicker"
                fallback="STUDIO CAPABILITIES"
                label="Services Kicker"
                as="p"
                className="text-[11px] uppercase tracking-[0.24em] text-[var(--accent-kicker)] mb-2"
              />
              <EditableText
                textKey="home.services.headline"
                fallback="WHAT WE DO"
                label="Services Headline"
                as="h2"
                className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-[-0.02em] text-[var(--text-primary)]"
              />
            </div>
            <EditableCtaLink
              sectionId="home-services"
              slot="primary"
              fallbackLabel="ALL SERVICES"
              fallbackLink="/services"
              className="inline-flex items-center gap-2 min-h-[44px] text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors whitespace-nowrap"
            >
              {(label) => (
                <>
                  <span>{label}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </EditableCtaLink>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 lg:gap-10">
            {services.map((service) => {
              const serviceWaUrl = buildWhatsAppUrl(
                settings.whatsappNumber,
                `Hello ${settings.brandName}! I am interested in ${service.title}. Please share more details.`
              );
              return (
                <article
                  key={service.id}
                  className="group border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div className="aspect-[16/10] overflow-hidden bg-[var(--bg-surface-alt)]">
                      <EditorialImage
                        src={service.imageUrl}
                        alt={`${service.title} at ZSFilm Production`}
                        fallbackTitle={service.title}
                        className="w-full h-full object-cover object-top theme-photo group-hover:scale-105"
                      />
                    </div>
                    <div className="p-6 sm:p-8">
                      <p className="text-xs text-[var(--accent-kicker)] tabular-nums font-medium mb-2">
                        {service.index}. {service.isOptional ? 'Configurable Category' : 'Core Service'}
                      </p>
                      <h3 className="font-editorial text-xl sm:text-2xl font-bold uppercase tracking-[-0.01em] text-[var(--text-primary)] mb-3">
                        {service.title}
                      </h3>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {service.shortDescription}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 sm:px-8 pb-6 sm:pb-8 flex flex-wrap items-center gap-3">
                    <Link
                      to={`/services#${service.id}`}
                      onClick={(e) => isEditor && e.preventDefault()}
                      className="min-h-[44px] px-5 py-2.5 inline-flex items-center border border-[var(--border-strong)] text-[var(--text-primary)] text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-primary)] hover:text-white hover:border-[var(--accent-primary)] transition-colors"
                    >
                      Learn More
                    </Link>
                    {serviceWaUrl && !isEditor ? (
                      <a
                        href={serviceWaUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] px-5 py-2.5 inline-flex items-center gap-2 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-hover)] transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                        <span>Enquire Now</span>
                      </a>
                    ) : (
                      <Link
                        to={`/contact?service=${encodeURIComponent(service.title)}`}
                        onClick={(e) => isEditor && e.preventDefault()}
                        className="min-h-[44px] px-5 py-2.5 inline-flex items-center bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-hover)] transition-colors"
                      >
                        Enquire Now
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </EditableSection>
    ),

    'home-portfolio': () => (
      <EditableSection
        key="home-portfolio"
        sectionId="home-portfolio"
        ariaLabel="Selected Work Portfolio"
        defaultBgClass="bg-[var(--bg-canvas)]"
        defaultSpacingClass="py-16 lg:py-28"
        className="w-full border-t border-[var(--border-subtle)]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[var(--border-subtle)] mb-10">
            <div>
              <EditableText
                textKey="home.portfolio.kicker"
                fallback="VISUAL ARCHIVE"
                label="Portfolio Kicker"
                as="p"
                className="text-[11px] uppercase tracking-[0.24em] text-[var(--accent-kicker)] mb-2"
              />
              <EditableText
                textKey="home.portfolio.headline"
                fallback="SELECTED WORK"
                label="Portfolio Headline"
                as="h2"
                className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-[-0.02em] text-[var(--text-primary)]"
              />
              <EditableText
                textKey="home.portfolio.sub"
                fallback="A visual exploration of fashion, creativity and individuality."
                label="Portfolio Subtitle"
                as="p"
                className="text-sm text-[var(--text-secondary)] mt-3 max-w-xl"
              />
            </div>
            <EditableCtaLink
              sectionId="home-portfolio"
              slot="primary"
              fallbackLabel="FULL GALLERY"
              fallbackLink="/portfolio"
              className="inline-flex items-center gap-2 min-h-[44px] text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors whitespace-nowrap"
            >
              {(label) => (
                <>
                  <span>{label}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </EditableCtaLink>
          </div>

          <PortfolioGallerySection
            items={portfolio}
            usingDemoPortfolio={usingDemoPortfolio}
            compact
          />
        </div>
      </EditableSection>
    ),

    'home-casting': () => (
      <EditableSection
        key="home-casting"
        sectionId="home-casting"
        ariaLabel="Casting and Opportunities"
        defaultBgClass="bg-[var(--bg-dark-band)] text-white"
        defaultSpacingClass="py-16 lg:py-28"
        className="w-full"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <EditableText
                textKey="home.casting.kicker"
                fallback="CASTING & AUDITIONS"
                label="Casting Kicker"
                as="p"
                className="text-[11px] uppercase tracking-[0.26em] text-white/60 mb-5"
              />
              <EditableText
                textKey="home.casting.headline"
                fallback={'YOUR NEXT\nCHAPTER\nSTARTS HERE.'}
                label="Casting Headline"
                as="h2"
                className="font-editorial font-black uppercase text-4xl sm:text-5xl lg:text-6xl leading-[0.94] tracking-[-0.03em] text-white mb-6 whitespace-pre-line"
              />
              <EditableText
                textKey="home.casting.body"
                fallback="Interested in modelling or building your professional portfolio? Introduce yourself to ZSFilm Production."
                label="Casting Description"
                as="p"
                className="text-sm sm:text-base text-white/75 leading-relaxed mb-9 max-w-md"
              />
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <EditableCtaLink
                  sectionId="home-casting"
                  slot="primary"
                  fallbackLabel="APPLY NOW"
                  fallbackLink="/apply"
                  className="min-h-[48px] px-7 py-4 inline-flex items-center bg-white text-[#080808] text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#E5E4DF] transition-colors"
                />
                <EditableCtaLink
                  sectionId="home-casting"
                  slot="secondary"
                  fallbackLabel="ENQUIRE ABOUT CASTING"
                  fallbackLink="/contact?service=Casting+%26+Auditions+Enquiry"
                  className="min-h-[48px] px-7 py-4 inline-flex items-center border border-white/40 text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-white hover:text-[#080808] transition-colors"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="aspect-[16/9] overflow-hidden bg-white/5 border border-white/15">
                <EditableImage
                  imageKey="home.casting.banner"
                  fallbackUrl={MEDIA_ASSETS.castingBanner}
                  fallbackAlt="Runway casting editorial photograph with overhead spotlights"
                  fallbackTitle="ZSFILM CASTING"
                  label="Casting Banner Image"
                  className="w-full h-full theme-photo"
                />
              </div>
            </div>
          </div>

          <div className="mt-14 pt-10 border-t border-white/15">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <h3 className="font-editorial text-sm font-bold uppercase tracking-[0.2em] text-white">
                ACTIVE CASTING LISTINGS
              </h3>
              <Link
                to="/casting"
                onClick={(e) => isEditor && e.preventDefault()}
                className="text-xs uppercase tracking-[0.18em] text-white/75 hover:text-white transition-colors inline-flex items-center gap-1.5"
              >
                <span>View Casting Board</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {castings.length === 0 ? (
              <div className="border border-white/15 bg-white/[0.04] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-white/80">
                  No active casting calls at the moment. You can submit a general enquiry.
                </p>
                <Link
                  to="/contact?service=Casting+%26+Auditions+Enquiry"
                  onClick={(e) => isEditor && e.preventDefault()}
                  className="text-xs font-semibold uppercase tracking-[0.18em] text-white underline underline-offset-4 shrink-0"
                >
                  Submit General Enquiry
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {castings.slice(0, 4).map((call) => (
                  <div
                    key={call.id}
                    className="border border-white/15 p-6 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.2em] text-white/60 mb-2">
                        {call.category}
                        {call.deadline ? ` · Deadline: ${call.deadline}` : ''}
                      </p>
                      <h4 className="font-editorial text-xl font-bold uppercase text-white mb-2">
                        {call.title}
                      </h4>
                      <p className="text-sm text-white/75 leading-relaxed">{call.description}</p>
                    </div>
                    <Link
                      to="/apply"
                      onClick={(e) => isEditor && e.preventDefault()}
                      className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:opacity-75"
                    >
                      <span>Apply for Consideration</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </EditableSection>
    ),

    'home-reviews': () => (
      <EditableSection
        key="home-reviews"
        sectionId="home-reviews"
        ariaLabel="Reviews and Ratings"
        defaultBgClass="bg-[var(--bg-surface)]"
        defaultSpacingClass="py-16 lg:py-28"
        className="w-full"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-[var(--border-subtle)] mb-12 items-end">
            <div className="lg:col-span-5">
              <EditableText
                textKey="home.reviews.kicker"
                fallback="SUPPLIED LISTING FEEDBACK"
                label="Reviews Kicker"
                as="p"
                className="text-[11px] uppercase tracking-[0.24em] text-[var(--accent-kicker)] mb-3"
              />
              <div className="flex items-baseline gap-4">
                <span className="font-editorial text-5xl sm:text-6xl font-black tracking-tight tabular-nums text-[var(--text-primary)]">
                  {BUSINESS_LISTING_STATS.rating}
                </span>
                <div className="flex items-center gap-1" aria-label="4.8 out of 5 stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className="w-4 h-4 fill-[var(--accent-primary)] text-[var(--accent-primary)]"
                      strokeWidth={1.5}
                    />
                  ))}
                </div>
              </div>
              <p className="text-sm text-[var(--text-secondary)] mt-3 tabular-nums">
                Based on {BUSINESS_LISTING_STATS.totalRatings} ratings in the supplied business
                listing.
              </p>
            </div>

            <div className="lg:col-span-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <EditableText
                textKey="home.reviews.note"
                fallback="The excerpts below are paraphrased summaries of selected customer feedback from the supplied business listing and are not presented as verified first-party testimonials or a complete record of every review."
                label="Reviews Disclosure Note"
                as="p"
                className="text-xs text-[var(--text-muted)] leading-relaxed max-w-lg"
              />
              {settings.reviewsListingUrl && /^https?:\/\//i.test(settings.reviewsListingUrl) && (
                <a
                  href={settings.reviewsListingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-primary)] underline underline-offset-4 shrink-0"
                >
                  <span>Read All Reviews</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] p-6 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="flex items-center gap-1 mb-5" aria-hidden="true">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="w-3.5 h-3.5 fill-[var(--accent-primary)] text-[var(--accent-primary)]"
                        strokeWidth={1.5}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {review.summary}
                  </p>
                </div>

                <div className="border-t border-[var(--border-subtle)] pt-4">
                  <p className="font-editorial text-xs font-bold uppercase tracking-[0.12em] text-[var(--text-primary)]">
                    {review.author}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1">
                    {review.date} · Listing Summary
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </EditableSection>
    ),

    'home-contact': () => (
      <EditableSection
        key="home-contact"
        sectionId="home-contact"
        id="contact-section"
        ariaLabel="Contact and Studio Location"
        defaultBgClass="bg-[var(--bg-canvas)]"
        defaultSpacingClass="py-16 lg:py-28"
        className="w-full border-t border-[var(--border-subtle)]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5 space-y-8">
              <div>
                <EditableText
                  textKey="home.contact.kicker"
                  fallback="VISIT THE STUDIO"
                  label="Contact Kicker"
                  as="p"
                  className="text-[11px] uppercase tracking-[0.24em] text-[var(--accent-kicker)] mb-4"
                />
                <EditableText
                  textKey="home.contact.headline"
                  fallback={"LET'S CREATE\nSOMETHING\nEXTRAORDINARY."}
                  label="Contact Headline"
                  as="h2"
                  className="font-editorial font-black uppercase text-4xl sm:text-5xl leading-[0.95] tracking-[-0.03em] text-[var(--text-primary)] mb-6 whitespace-pre-line"
                />
                <p className="font-editorial text-sm font-bold uppercase tracking-[0.14em] text-[var(--text-primary)] mb-2">
                  {settings.brandName}
                </p>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-sm">
                  {settings.address}
                </p>
              </div>

              <div className="border-t border-[var(--border-subtle)] pt-6 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">
                  LISTED WORKING HOURS
                </p>
                <p className="text-sm text-[var(--text-primary)]">{settings.workingHours}</p>
                {settings.phoneNumber && (
                  <p className="text-xs text-[var(--text-secondary)]">
                    Phone / WhatsApp:{' '}
                    <a href={telHref} className="font-semibold text-[var(--text-primary)] hover:underline">
                      {settings.phoneNumber}
                    </a>
                  </p>
                )}
                {settings.email && (
                  <p className="text-xs text-[var(--text-secondary)]">
                    Email:{' '}
                    <a href={mailHref} className="font-semibold text-[var(--text-primary)] hover:underline">
                      {settings.email}
                    </a>
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 py-3 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-hover)] transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                    <span>WhatsApp</span>
                  </a>
                )}

                {telHref && (
                  <a
                    href={telHref}
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 py-3 border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-primary)] hover:text-white transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call Now</span>
                  </a>
                )}

                {mailHref && (
                  <a
                    href={mailHref}
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 py-3 border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-primary)] hover:text-white transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email Us</span>
                  </a>
                )}

                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-3 border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-primary)] hover:text-white transition-colors"
                >
                  <span>Get Directions</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>

              {!isEditor && <StudioMap address={settings.address} />}
            </div>

            <div className="lg:col-span-7">
              <ContactEnquiryForm />
            </div>
          </div>
        </div>
      </EditableSection>
    ),
  };

  const orderedSections = getOrderedPageSections('home');

  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {orderedSections.map((sec) => {
        const render = sectionRenderers[sec.id];
        return render ? render() : null;
      })}
    </div>
  );
}
