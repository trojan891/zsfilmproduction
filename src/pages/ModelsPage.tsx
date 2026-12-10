import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useCmsRuntime } from '../context/CmsEditorContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { EditorialImage } from '../components/EditorialImage';
import {
  EditableCtaLink,
  EditableSection,
  EditableText,
} from '../components/cms/EditablePrimitives';
import type { ModelCategory } from '../types';

const MODEL_FILTERS: Array<'All Models' | ModelCategory> = [
  'All Models',
  'Men',
  'Women',
  'New Faces',
];

export function ModelsPage() {
  const { models, usingDemoModels, loadingContent } = useSite();
  const { cms, getOrderedPageSections, isEditor } = useCmsRuntime();
  const [searchParams, setSearchParams] = useSearchParams();

  useDocumentMeta({
    title: cms.seo.models?.title || 'Models Directory | ZSFilm Production Kolkata',
    description:
      cms.seo.models?.description ||
      'Explore Men, Women, and New Faces modelling profiles curated by ZSFilm Production in Kolkata.',
  });

  const rawCategory = searchParams.get('category');
  const activeFilter: 'All Models' | ModelCategory =
    rawCategory === 'Men' || rawCategory === 'Women' || rawCategory === 'New Faces'
      ? rawCategory
      : 'All Models';

  const filteredModels = useMemo(() => {
    if (activeFilter === 'All Models') return models;
    return models.filter(
      (m) =>
        m.category === activeFilter ||
        (Array.isArray(m.categories) && m.categories.includes(activeFilter))
    );
  }, [models, activeFilter]);

  const handleFilterChange = (filter: 'All Models' | ModelCategory) => {
    if (filter === 'All Models') {
      setSearchParams({});
    } else {
      setSearchParams({ category: filter });
    }
  };

  const sectionRenderers: Record<string, () => React.ReactNode> = {
    'models-header': () => (
      <EditableSection
        key="models-header"
        sectionId="models-header"
        defaultBgClass="bg-[var(--bg-canvas)]"
        defaultSpacingClass="pt-14 pb-10 lg:pt-24 lg:pb-16"
        className="border-b border-[var(--border-subtle)]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <EditableText
              textKey="models.header.kicker"
              fallback="TALENT DIRECTORY"
              label="Models Kicker"
              as="p"
              className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--accent-kicker)] mb-4"
            />
            <EditableText
              textKey="models.header.headline"
              fallback="MODELS"
              label="Models Headline"
              as="h1"
              className="font-editorial font-black uppercase text-4xl sm:text-6xl lg:text-7xl leading-[0.92] tracking-[-0.03em]"
            />
            <EditableText
              textKey="models.header.body"
              fallback="Browse consent-verified modelling profiles across Men, Women, and New Faces. Private contact information is never published publicly."
              label="Models Intro"
              as="p"
              className="text-sm sm:text-base text-[var(--text-secondary)] mt-5 max-w-xl leading-relaxed"
            />
          </div>

          <EditableCtaLink
            sectionId="models-header"
            slot="primary"
            fallbackLabel="Apply to Join Roster"
            fallbackLink="/apply"
            className="min-h-[48px] inline-flex items-center gap-2 px-7 py-4 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.2em] hover:bg-[var(--accent-hover)] transition-colors self-start lg:self-end shrink-0"
          >
            {(label) => (
              <>
                <span>{label}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </EditableCtaLink>
        </div>
      </EditableSection>
    ),

    'models-grid': () => (
      <EditableSection
        key="models-grid"
        sectionId="models-grid"
        defaultBgClass="bg-[var(--bg-canvas)]"
        defaultSpacingClass="py-10 lg:py-16"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border-subtle)] mb-8 sm:mb-10">
            <div
              role="tablist"
              aria-label="Filter models by category"
              className="editorial-scroll-x flex items-center gap-2 pb-2 sm:pb-0"
            >
              {MODEL_FILTERS.map((filter) => {
                const isActive = activeFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleFilterChange(filter)}
                    className={`min-h-[44px] px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors border whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] border-[var(--accent-primary)]'
                        : 'bg-transparent text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>

            <p className="text-xs text-[var(--text-muted)] tabular-nums shrink-0">
              Showing {filteredModels.length}{' '}
              {filteredModels.length === 1 ? 'profile' : 'profiles'}
            </p>
          </div>

          {usingDemoModels && (
            <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 mb-8 text-xs text-[var(--text-secondary)] leading-relaxed">
              <strong className="text-[var(--accent-primary)] uppercase tracking-[0.14em] mr-2">
                Demonstration Directory:
              </strong>
              The entries below are clearly marked placeholder studies demonstrating ZSFilm
              Production&apos;s model directory layout. Real talent profiles are added exclusively
              through the protected admin dashboard once written model consent is verified.
            </div>
          )}

          {loadingContent ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {[1, 2, 3, 4].map((skeleton) => (
                <div
                  key={skeleton}
                  className="aspect-[3/4] bg-[var(--bg-surface-alt)] animate-pulse border border-[var(--border-subtle)]"
                />
              ))}
            </div>
          ) : filteredModels.length === 0 ? (
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-12 text-center">
              <p className="font-editorial text-xl font-bold uppercase mb-2">
                No Profiles in {activeFilter}
              </p>
              <p className="text-sm text-[var(--text-muted)] mb-6">
                No published profiles currently match this category.
              </p>
              <button
                type="button"
                onClick={() => handleFilterChange('All Models')}
                className="min-h-[44px] px-6 py-3 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.18em]"
              >
                View All Models
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6 lg:gap-7">
              {filteredModels.map((model) => (
                <Link
                  key={model.id}
                  to={`/models/${model.slug}`}
                  onClick={(e) => isEditor && e.preventDefault()}
                  className="group block bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-[var(--bg-surface-alt)]">
                    <EditorialImage
                      src={model.coverImage}
                      alt={`${model.name} — ${model.category} model`}
                      fallbackTitle={model.name}
                      className="w-full h-full object-cover object-top theme-photo group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 sm:p-5 text-white">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-white/80 mb-1">
                        {model.experience}
                      </p>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em]">
                        <span>View Profile</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                  <div className="p-3.5 sm:p-4 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="font-editorial text-sm sm:text-base font-bold uppercase text-[var(--text-primary)] truncate">
                        {model.name}
                      </h2>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                        {model.category}
                        {model.isDemo ? ' · Demonstration' : ''}
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] shrink-0" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </EditableSection>
    ),
  };

  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)] min-h-[75vh]">
      {getOrderedPageSections('models').map((sec) => {
        const render = sectionRenderers[sec.id];
        return render ? render() : null;
      })}
    </div>
  );
}
