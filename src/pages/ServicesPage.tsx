import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, MessageCircle } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useCmsRuntime } from '../context/CmsEditorContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { buildWhatsAppUrl } from '../data/siteSettings';
import { EditorialImage } from '../components/EditorialImage';
import { EditableSection, EditableText } from '../components/cms/EditablePrimitives';

export function ServicesPage() {
  const { settings, services } = useSite();
  const { cms, getOrderedPageSections, isEditor } = useCmsRuntime();

  useDocumentMeta({
    title: cms.seo.services?.title || 'Services | ZSFilm Production Kolkata',
    description:
      cms.seo.services?.description ||
      'Modelling portfolio services, modelling agency services, professional portfolio photography, and career enquiries in Regent Park, Kolkata.',
  });

  const sectionRenderers: Record<string, () => React.ReactNode> = {
    'services-header': () => (
      <EditableSection
        key="services-header"
        sectionId="services-header"
        defaultBgClass="bg-[var(--bg-canvas)]"
        defaultSpacingClass="pt-14 pb-12 lg:pt-24 lg:pb-20"
        className="border-b border-[var(--border-subtle)]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <EditableText
            textKey="services.header.kicker"
            fallback="WHAT WE DO"
            label="Services Kicker"
            as="p"
            className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--accent-kicker)] mb-4"
          />
          <EditableText
            textKey="services.header.headline"
            fallback="SERVICES"
            label="Services Headline"
            as="h1"
            className="font-editorial font-black uppercase text-4xl sm:text-6xl lg:text-7xl leading-[0.92] tracking-[-0.03em]"
          />
          <EditableText
            textKey="services.header.body"
            fallback="Focused modelling agency and portfolio photography services delivered from our studio in Regent Park, Kolkata."
            label="Services Intro"
            as="p"
            className="text-sm sm:text-base text-[var(--text-secondary)] mt-6 max-w-2xl leading-relaxed"
          />
        </div>
      </EditableSection>
    ),

    'services-list': () => (
      <EditableSection
        key="services-list"
        sectionId="services-list"
        defaultBgClass="bg-[var(--bg-canvas)]"
        defaultSpacingClass="py-14 lg:py-24"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 space-y-12 lg:space-y-24">
          {services.map((service, idx) => {
            const waUrl = buildWhatsAppUrl(
              settings.whatsappNumber,
              `Hello ${settings.brandName}! I would like to book or enquire about ${service.title}.`
            );
            return (
              <article
                key={service.id}
                id={service.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-12 items-stretch bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden scroll-mt-24"
              >
                <div
                  className={`lg:col-span-5 min-h-[260px] bg-[var(--bg-surface-alt)] ${
                    idx % 2 === 1 ? 'lg:order-2' : ''
                  }`}
                >
                  <EditorialImage
                    src={service.imageUrl}
                    alt={service.title}
                    fallbackTitle={service.title}
                    className="w-full h-full object-cover object-top theme-photo"
                  />
                </div>

                <div className="lg:col-span-7 p-6 sm:p-10 lg:p-14 flex flex-col justify-between gap-8">
                  <div>
                    <p className="text-xs text-[var(--accent-kicker)] tabular-nums font-medium mb-3">
                      {service.index}. {service.isOptional ? 'Additional Service' : 'Core Studio Service'}
                    </p>
                    <h2 className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-black uppercase tracking-[-0.02em] mb-4">
                      {service.title}
                    </h2>
                    <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed mb-6">
                      {service.details}
                    </p>

                    <div className="border-t border-[var(--border-subtle)] pt-6">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)] mb-4">
                        KEY FOCUS AREAS
                      </p>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {service.deliverables.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
                          >
                            <Check className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
                    {waUrl && !isEditor ? (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[46px] inline-flex items-center gap-2 px-7 py-3.5 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-hover)] transition-colors"
                      >
                        <MessageCircle className="w-4 h-4 text-[#25D366]" />
                        <span>Book a Session on WhatsApp</span>
                      </a>
                    ) : (
                      <Link
                        to={`/contact?service=${encodeURIComponent(service.title)}`}
                        onClick={(e) => isEditor && e.preventDefault()}
                        className="min-h-[46px] inline-flex items-center gap-2 px-7 py-3.5 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-hover)] transition-colors"
                      >
                        <span>Enquire Now</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    )}
                    <Link
                      to={`/contact?service=${encodeURIComponent(service.title)}`}
                      onClick={(e) => isEditor && e.preventDefault()}
                      className="min-h-[46px] inline-flex items-center px-6 py-3.5 border border-[var(--border-strong)] text-[var(--text-primary)] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-primary)] hover:text-white transition-colors"
                    >
                      Send Enquiry Form
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </EditableSection>
    ),
  };

  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {getOrderedPageSections('services').map((sec) => {
        const render = sectionRenderers[sec.id];
        return render ? render() : null;
      })}
    </div>
  );
}
