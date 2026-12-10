import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, BOOTSTRAP_ADMIN_EMAIL, db, googleProvider } from '../lib/firebase';
import {
  BACKEND_MODE,
  fetchPublicBundle,
  phpCheckSession,
  phpLogin,
  phpLogout,
} from '../lib/apiClient';
import { DEFAULT_SITE_SETTINGS } from '../data/siteSettings';
import { DEFAULT_CMS_CONFIG, cloneCmsConfig } from '../data/defaultCmsConfig';
import { DEMO_MODELS } from '../data/models';
import { DEMO_PORTFOLIO } from '../data/portfolio';
import { CORE_SERVICES, OPTIONAL_SERVICES } from '../data/services';
import { LISTING_REVIEW_SUMMARIES } from '../data/reviews';
import type {
  CastingCall,
  CmsSiteConfig,
  ModelProfile,
  PortfolioItem,
  PromotionalPopup,
  ReviewSummary,
  ServiceItem,
  SiteSettings,
} from '../types';

interface SiteContextValue {
  backendMode: 'firebase' | 'php';
  user: User | null;
  adminEmail: string | null;
  authReady: boolean;
  isAdmin: boolean;
  phpNeedsInstall: boolean;
  settings: SiteSettings;
  cmsConfig: CmsSiteConfig;
  models: ModelProfile[];
  usingDemoModels: boolean;
  portfolio: PortfolioItem[];
  usingDemoPortfolio: boolean;
  castings: CastingCall[];
  services: ServiceItem[];
  reviews: ReviewSummary[];
  popups: PromotionalPopup[];
  loadingContent: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithCredentials: (email: string, password: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  refreshPublicContent: () => Promise<void>;
}

const SiteContext = createContext<SiteContextValue | undefined>(undefined);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [phpAdminEmail, setPhpAdminEmail] = useState<string | null>(null);
  const [phpNeedsInstall, setPhpNeedsInstall] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [cmsConfig, setCmsConfig] = useState<CmsSiteConfig>(() => cloneCmsConfig(DEFAULT_CMS_CONFIG));
  const [models, setModels] = useState<ModelProfile[]>(DEMO_MODELS);
  const [usingDemoModels, setUsingDemoModels] = useState(true);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(DEMO_PORTFOLIO);
  const [usingDemoPortfolio, setUsingDemoPortfolio] = useState(true);
  const [castings, setCastings] = useState<CastingCall[]>([]);
  const [services, setServices] = useState<ServiceItem[]>(CORE_SERVICES);
  const [reviews, setReviews] = useState<ReviewSummary[]>(LISTING_REVIEW_SUMMARIES);
  const [popups, setPopups] = useState<PromotionalPopup[]>([]);
  const [loadingContent, setLoadingContent] = useState(true);

  useEffect(() => {
    if (BACKEND_MODE === 'php') {
      void phpCheckSession()
        .then((session) => {
          setIsAdmin(session.authenticated);
          setPhpAdminEmail(session.email);
          setPhpNeedsInstall(session.needsInstall);
        })
        .catch(() => {
          setIsAdmin(false);
          setPhpAdminEmail(null);
        })
        .finally(() => setAuthReady(true));
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser || !nextUser.emailVerified) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      if (nextUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(adminSnap.exists());
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  const refreshPublicContent = useCallback(async () => {
    setLoadingContent(true);
    try {
      const bundle = await fetchPublicBundle();

      const mergedSettings: SiteSettings = {
        ...DEFAULT_SITE_SETTINGS,
        ...(bundle.settings ?? {}),
        // Ensure official preconfigured contact info remains intact if legacy settings doc stored empty strings
        phoneNumber: bundle.settings?.phoneNumber || DEFAULT_SITE_SETTINGS.phoneNumber,
        whatsappNumber: bundle.settings?.whatsappNumber || DEFAULT_SITE_SETTINGS.whatsappNumber,
        whatsappMessage: bundle.settings?.whatsappMessage || DEFAULT_SITE_SETTINGS.whatsappMessage,
        email: bundle.settings?.email || DEFAULT_SITE_SETTINGS.email,
        googleMapsUrl: bundle.settings?.googleMapsUrl || DEFAULT_SITE_SETTINGS.googleMapsUrl,
        showFloatingContactWidget:
          bundle.settings?.showFloatingContactWidget !== undefined
            ? bundle.settings.showFloatingContactWidget
            : DEFAULT_SITE_SETTINGS.showFloatingContactWidget,
      };
      setSettings(mergedSettings);
      setCmsConfig(bundle.cms);

      if (bundle.models.length > 0) {
        setModels(bundle.models);
        setUsingDemoModels(false);
      } else {
        setModels(DEMO_MODELS);
        setUsingDemoModels(true);
      }

      if (bundle.portfolio.length > 0) {
        setPortfolio(bundle.portfolio);
        setUsingDemoPortfolio(false);
      } else {
        setPortfolio(DEMO_PORTFOLIO);
        setUsingDemoPortfolio(true);
      }

      setCastings(bundle.castings);

      if (bundle.services.length > 0) {
        setServices(
          mergedSettings.enableOptionalServices
            ? bundle.services
            : bundle.services.filter((s) => !s.isOptional)
        );
      } else {
        setServices(
          mergedSettings.enableOptionalServices
            ? [...CORE_SERVICES, ...OPTIONAL_SERVICES]
            : CORE_SERVICES
        );
      }

      setReviews(bundle.reviews.length > 0 ? bundle.reviews : LISTING_REVIEW_SUMMARIES);
      setPopups(bundle.popups);
    } finally {
      setLoadingContent(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicContent();
  }, [refreshPublicContent]);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signInWithCredentials = useCallback(async (email: string, password: string) => {
    const admin = await phpLogin(email, password);
    setPhpAdminEmail(admin.email);
    setIsAdmin(true);
  }, []);

  const signOutUser = useCallback(async () => {
    if (BACKEND_MODE === 'php') {
      await phpLogout().catch(() => undefined);
      setPhpAdminEmail(null);
      setIsAdmin(false);
      return;
    }
    await signOut(auth);
  }, []);

  const adminEmail = BACKEND_MODE === 'php' ? phpAdminEmail : user?.email ?? null;

  return (
    <SiteContext.Provider
      value={{
        backendMode: BACKEND_MODE,
        user,
        adminEmail,
        authReady,
        isAdmin,
        phpNeedsInstall,
        settings,
        cmsConfig,
        models,
        usingDemoModels,
        portfolio,
        usingDemoPortfolio,
        castings,
        services,
        reviews,
        popups,
        loadingContent,
        signInWithGoogle,
        signInWithCredentials,
        signOutUser,
        refreshPublicContent,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used within SiteProvider');
  }
  return ctx;
}
