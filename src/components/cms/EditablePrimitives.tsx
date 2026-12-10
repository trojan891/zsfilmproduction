import React from 'react';
import { Link } from 'react-router-dom';
import { EyeOff, Image as ImageIcon, Pencil } from 'lucide-react';
import { useCmsRuntime } from '../../context/CmsEditorContext';
import { EditorialImage } from '../EditorialImage';
import { sanitizeHref } from '../../data/siteSettings';
import type {
  SectionBgToken,
  SectionSpacingToken,
  TextStyleConfig,
} from '../../types';

const FONT_SIZE_MAP: Record<NonNullable<TextStyleConfig['fontSize']>, string> = {
  xs: '0.75rem',
  sm: '0.875rem',
  base: '1rem',
  lg: '1.125rem',
  xl: '1.35rem',
  '2xl': '1.85rem',
  '3xl': '2.5rem',
  display: 'clamp(2.5rem, 5.5vw, 4.75rem)',
};

const FONT_WEIGHT_MAP: Record<NonNullable<TextStyleConfig['fontWeight']>, number> = {
  normal: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  black: 900,
};

const LETTER_SPACING_MAP: Record<NonNullable<TextStyleConfig['letterSpacing']>, string> = {
  tight: '-0.03em',
  normal: '0em',
  wide: '0.14em',
  editorial: '0.24em',
};

const LINE_HEIGHT_MAP: Record<NonNullable<TextStyleConfig['lineHeight']>, number> = {
  tight: 0.94,
  snug: 1.18,
  normal: 1.5,
  relaxed: 1.72,
};

const ALLOWED_SAFE_COLORS = new Set([
  '#080808',
  '#202020',
  '#555555',
  '#777777',
  '#FFFFFF',
  '#E5E4DF',
  '#D4D3CF',
  '#C9A227',
  '#E11D48',
  '#2563EB',
]);

function buildSafeTextInlineStyle(style?: TextStyleConfig): React.CSSProperties | undefined {
  if (!style) return undefined;
  const out: React.CSSProperties = {};
  if (style.fontSize && FONT_SIZE_MAP[style.fontSize]) {
    out.fontSize = FONT_SIZE_MAP[style.fontSize];
  }
  if (style.fontWeight && FONT_WEIGHT_MAP[style.fontWeight]) {
    out.fontWeight = FONT_WEIGHT_MAP[style.fontWeight];
  }
  if (style.textAlign) {
    out.textAlign = style.textAlign;
  }
  if (style.color && (ALLOWED_SAFE_COLORS.has(style.color.toUpperCase()) || /^#[0-9A-Fa-f]{6}$/.test(style.color))) {
    out.color = style.color;
  }
  if (style.letterSpacing && LETTER_SPACING_MAP[style.letterSpacing]) {
    out.letterSpacing = LETTER_SPACING_MAP[style.letterSpacing];
  }
  if (style.lineHeight && LINE_HEIGHT_MAP[style.lineHeight]) {
    out.lineHeight = LINE_HEIGHT_MAP[style.lineHeight];
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

export function getSectionBgClass(bg: SectionBgToken | undefined, defaultClass: string): string {
  switch (bg) {
    case 'canvas':
      return 'bg-[var(--bg-canvas)] text-[var(--text-primary)]';
    case 'surface':
      return 'bg-[var(--bg-surface)] text-[var(--text-primary)]';
    case 'banner':
      return 'bg-[var(--bg-banner)] text-[var(--text-primary)]';
    case 'dark':
      return 'bg-[var(--bg-dark-band)] text-white';
    default:
      return defaultClass;
  }
}

export function getSectionSpacingClass(
  spacing: SectionSpacingToken | undefined,
  defaultClass: string
): string {
  switch (spacing) {
    case 'compact':
      return 'py-8 lg:py-12';
    case 'spacious':
      return 'py-20 lg:py-32';
    default:
      return defaultClass;
  }
}

interface EditableSectionProps {
  sectionId: string;
  ariaLabel?: string;
  id?: string;
  defaultBgClass?: string;
  defaultSpacingClass?: string;
  className?: string;
  children: React.ReactNode;
}

export function EditableSection({
  sectionId,
  ariaLabel,
  id,
  defaultBgClass = '',
  defaultSpacingClass = '',
  className = '',
  children,
}: EditableSectionProps) {
  const { isEditor, getSection, selectedTarget, onSelectTarget } = useCmsRuntime();
  const sec = getSection(sectionId);

  // Public site: completely remove hidden section and its entire occupied space
  if (sec && !sec.visible && !isEditor) {
    return null;
  }

  const bgCls = sec ? getSectionBgClass(sec.background, defaultBgClass) : defaultBgClass;
  const spacingCls = sec ? getSectionSpacingClass(sec.spacing, defaultSpacingClass) : defaultSpacingClass;
  const isSelected = isEditor && selectedTarget?.type === 'section' && selectedTarget.id === sectionId;

  if (!isEditor) {
    return (
      <section id={id} aria-label={ariaLabel} className={`${bgCls} ${spacingCls} ${className}`}>
        {children}
      </section>
    );
  }

  return (
    <section
      id={id}
      aria-label={ariaLabel}
      onClick={(e) => {
        e.stopPropagation();
        onSelectTarget({ type: 'section', id: sectionId });
      }}
      className={`group/cms-sec relative transition-all ${bgCls} ${spacingCls} ${className} ${
        sec && !sec.visible ? 'opacity-40 grayscale' : ''
      } ${
        isSelected
          ? 'ring-2 ring-inset ring-blue-500'
          : 'hover:ring-1 hover:ring-inset hover:ring-blue-400/70'
      }`}
    >
      {/* Editor-only hover badge — NEVER rendered on public site */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelectTarget({ type: 'section', id: sectionId });
        }}
        className={`absolute top-2.5 right-3 z-40 inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] bg-[#080808] text-white border border-white/30 shadow transition-opacity ${
          isSelected ? 'opacity-100' : 'opacity-0 group-hover/cms-sec:opacity-100'
        }`}
      >
        {sec && !sec.visible ? (
          <EyeOff className="w-3 h-3 text-amber-300" />
        ) : (
          <Pencil className="w-3 h-3" />
        )}
        <span>{sec?.label || sectionId}</span>
        {sec && !sec.visible && <span className="text-amber-300">(Hidden)</span>}
      </button>
      {children}
    </section>
  );
}

interface EditableTextProps {
  textKey: string;
  fallback: string;
  label?: string;
  as?: 'p' | 'h1' | 'h2' | 'h3' | 'h4' | 'span' | 'div';
  className?: string;
}

export function EditableText({
  textKey,
  fallback,
  label,
  as: Tag = 'p',
  className = '',
}: EditableTextProps) {
  const { isEditor, getText, selectedTarget, onSelectTarget } = useCmsRuntime();
  const entry = getText(textKey, fallback);
  const inlineStyle = buildSafeTextInlineStyle(entry.style);
  const isSelected = isEditor && selectedTarget?.type === 'text' && selectedTarget.id === textKey;

  if (!isEditor) {
    return (
      <Tag className={className} style={inlineStyle}>
        {entry.value}
      </Tag>
    );
  }

  return (
    <Tag
      onClick={(e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onSelectTarget({ type: 'text', id: textKey, label: label || textKey });
      }}
      style={inlineStyle}
      title={`Click to edit ${label || textKey}`}
      className={`${className} cursor-pointer transition-all ${
        isSelected
          ? 'outline-2 outline-offset-2 outline-blue-500 bg-blue-500/5'
          : 'hover:outline-1 hover:outline-dashed hover:outline-blue-400/80'
      }`}
    >
      {entry.value}
    </Tag>
  );
}

interface EditableImageProps {
  imageKey: string;
  fallbackUrl: string;
  fallbackAlt: string;
  fallbackTitle: string;
  label?: string;
  priority?: boolean;
  className?: string;
  containerClassName?: string;
}

export function EditableImage({
  imageKey,
  fallbackUrl,
  fallbackAlt,
  fallbackTitle,
  label,
  priority = false,
  className = '',
  containerClassName = 'w-full h-full relative',
}: EditableImageProps) {
  const { isEditor, getImage, selectedTarget, onSelectTarget } = useCmsRuntime();
  const img = getImage(imageKey, fallbackUrl, fallbackAlt);
  const isSelected = isEditor && selectedTarget?.type === 'image' && selectedTarget.id === imageKey;

  if (img.removed && !isEditor) {
    return null;
  }

  const fitCls = img.objectFit === 'contain' ? 'object-contain' : 'object-cover';
  const alignCls =
    img.alignment === 'left'
      ? 'mr-auto'
      : img.alignment === 'right'
        ? 'ml-auto'
        : 'mx-auto';

  const imgStyle: React.CSSProperties = {
    objectPosition: `${img.focalX ?? 50}% ${img.focalY ?? 50}%`,
    opacity: Math.max(0.2, Math.min(1, (img.opacity ?? 100) / 100)),
  };

  if (!isEditor) {
    return (
      <div className={containerClassName}>
        <EditorialImage
          src={img.url}
          alt={img.alt}
          fallbackTitle={fallbackTitle}
          priority={priority}
          className={`${className} ${fitCls} ${alignCls}`}
          style={imgStyle}
        />
      </div>
    );
  }

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        onSelectTarget({ type: 'image', id: imageKey, label: label || imageKey });
      }}
      className={`group/cms-img cursor-pointer ${containerClassName} ${
        isSelected
          ? 'ring-2 ring-blue-500'
          : 'hover:ring-2 hover:ring-blue-400/80'
      }`}
    >
      {img.removed ? (
        <div className="w-full h-full min-h-[160px] bg-[var(--bg-surface-alt)] border border-dashed border-[var(--border-strong)] flex flex-col items-center justify-center p-4 text-center text-xs text-[var(--text-muted)]">
          <ImageIcon className="w-5 h-5 mb-2" />
          <span>Optional image removed — click to restore</span>
        </div>
      ) : (
        <EditorialImage
          src={img.url}
          alt={img.alt}
          fallbackTitle={fallbackTitle}
          priority={priority}
          className={`${className} ${fitCls} ${alignCls}`}
          style={imgStyle}
        />
      )}
      <span
        className={`absolute bottom-2.5 left-2.5 z-30 inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] bg-[#080808]/90 text-white border border-white/30 pointer-events-none transition-opacity ${
          isSelected ? 'opacity-100' : 'opacity-0 group-hover/cms-img:opacity-100'
        }`}
      >
        <ImageIcon className="w-3 h-3" />
        <span>Edit Image</span>
      </span>
    </div>
  );
}

interface EditableCtaLinkProps {
  sectionId: string;
  slot: 'primary' | 'secondary';
  fallbackLabel: string;
  fallbackLink: string;
  className: string;
  children?: (label: string) => React.ReactNode;
}

export function EditableCtaLink({
  sectionId,
  slot,
  fallbackLabel,
  fallbackLink,
  className,
  children,
}: EditableCtaLinkProps) {
  const { isEditor, getSection, onSelectTarget } = useCmsRuntime();
  const sec = getSection(sectionId);
  const label =
    slot === 'primary'
      ? sec?.primaryCtaLabel || fallbackLabel
      : sec?.secondaryCtaLabel || fallbackLabel;
  const rawLink =
    slot === 'primary'
      ? sec?.primaryCtaLink || fallbackLink
      : sec?.secondaryCtaLink || fallbackLink;
  const safeUrl = sanitizeHref(rawLink);

  if (isEditor) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onSelectTarget({ type: 'section', id: sectionId });
        }}
        className={`${className} hover:outline-2 hover:outline-dashed hover:outline-blue-400`}
        title="Click to edit button label & link in Section Inspector"
      >
        {children ? children(label) : label}
      </button>
    );
  }

  const isExternal = /^(https?:|mailto:|tel:)/i.test(safeUrl);
  if (isExternal) {
    return (
      <a
        href={safeUrl}
        target={safeUrl.startsWith('http') ? '_blank' : undefined}
        rel={safeUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
        className={className}
      >
        {children ? children(label) : label}
      </a>
    );
  }

  return (
    <Link to={safeUrl} className={className}>
      {children ? children(label) : label}
    </Link>
  );
}
