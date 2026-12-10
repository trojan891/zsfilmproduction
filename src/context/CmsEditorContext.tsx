import React, { createContext, useContext } from 'react';
import { useSite } from './SiteContext';
import type {
  CmsImageEntry,
  CmsPageId,
  CmsSectionConfig,
  CmsSiteConfig,
  CmsTextEntry,
} from '../types';

export type SelectedCmsTarget =
  | { type: 'section'; id: string }
  | { type: 'text'; id: string; label?: string }
  | { type: 'image'; id: string; label?: string }
  | { type: 'nav'; id: string; label?: string }
  | { type: 'seo'; pageId: CmsPageId }
  | null;

interface CmsEditorContextValue {
  isEditor: boolean;
  cms: CmsSiteConfig;
  selectedTarget: SelectedCmsTarget;
  onSelectTarget: (target: SelectedCmsTarget) => void;
}

const CmsEditorContext = createContext<CmsEditorContextValue | null>(null);

export function CmsEditorProvider({
  cms,
  isEditor,
  selectedTarget,
  onSelectTarget,
  children,
}: {
  cms: CmsSiteConfig;
  isEditor: boolean;
  selectedTarget: SelectedCmsTarget;
  onSelectTarget: (target: SelectedCmsTarget) => void;
  children: React.ReactNode;
}) {
  return (
    <CmsEditorContext.Provider value={{ isEditor, cms, selectedTarget, onSelectTarget }}>
      {children}
    </CmsEditorContext.Provider>
  );
}

/**
 * Always safe to call on public pages AND inside the Visual Website Editor.
 * Outside the Visual Editor, returns isEditor: false and the live published CMS config.
 */
export function useCmsRuntime() {
  const editorCtx = useContext(CmsEditorContext);
  const { cmsConfig } = useSite();

  const isEditor = editorCtx?.isEditor ?? false;
  const cms = editorCtx?.cms ?? cmsConfig;
  const selectedTarget = editorCtx?.selectedTarget ?? null;
  const onSelectTarget = editorCtx?.onSelectTarget ?? (() => undefined);

  const getText = (key: string, fallback: string): CmsTextEntry => {
    const entry = cms.texts[key];
    if (!entry) return { value: fallback };
    return {
      value: entry.value !== undefined ? entry.value : fallback,
      style: entry.style,
    };
  };

  const getImage = (key: string, fallbackUrl: string, fallbackAlt: string): CmsImageEntry => {
    const entry = cms.images[key];
    if (!entry) {
      return {
        url: fallbackUrl,
        alt: fallbackAlt,
        focalX: 50,
        focalY: 50,
        opacity: 100,
        objectFit: 'cover',
        alignment: 'center',
      };
    }
    return {
      ...entry,
      url: entry.url || fallbackUrl,
      alt: entry.alt || fallbackAlt,
    };
  };

  const getSection = (sectionId: string): CmsSectionConfig | undefined => {
    return cms.sections.find((s) => s.id === sectionId);
  };

  const getOrderedPageSections = (pageId: CmsPageId): CmsSectionConfig[] => {
    return cms.sections
      .filter((s) => s.pageId === pageId)
      .sort((a, b) => a.order - b.order);
  };

  return {
    isEditor,
    cms,
    selectedTarget,
    onSelectTarget,
    getText,
    getImage,
    getSection,
    getOrderedPageSections,
  };
}
