import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  Loader2,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  PhoneCall,
  Plus,
  RefreshCw,
  Settings,
  Shield,
  Sliders,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { ThemeSwitcher } from '../components/ThemeSwitcher';
import { WebsiteEditorModule } from '../components/admin/WebsiteEditorModule';
import { MediaLibraryModule, MediaPickerModal } from '../components/admin/MediaLibraryModule';
import { OffersPopupsModule } from '../components/admin/OffersPopupsModule';
import {
  ContactSettingsModule,
  ReviewsManagerModule,
  SecurityAccountModule,
  ServicesManagerModule,
} from '../components/admin/ServicesReviewsContactModules';
import {
  loadAdminActivityLogs,
  loadAdminApplications,
  loadAdminCastings,
  loadAdminEnquiries,
  loadAdminMedia,
  loadAdminModels,
  loadAdminPopups,
  loadAdminPortfolio,
  loadAdminReviews,
  loadAdminServices,
  patchAdminCasting,
  patchAdminModel,
  patchAdminPortfolio,
  phpInstallFirstAdmin,
  removeAdminCasting,
  removeAdminModel,
  removeAdminPortfolio,
  saveAdminCasting,
  saveAdminModel,
  saveAdminPortfolio,
  saveSiteAndContactSettings,
  slugifyText,
  updateAppStatus,
  updateEnquiry,
} from '../lib/apiClient';
import { computeEffectivePopupStatus } from '../lib/popupSchedule';
import { MEDIA_ASSETS } from '../data/siteSettings';
import type {
  AdminActivityLog,
  ApplicationStatus,
  CastingCall,
  ContactEnquiry,
  EnquiryStatus,
  MediaFileItem,
  ModelApplication,
  ModelCategory,
  ModelProfile,
  PortfolioCategory,
  PortfolioItem,
  PromotionalPopup,
  ReviewSummary,
  ServiceItem,
  SiteSettings,
} from '../types';

type AdminTab =
  | 'overview'
  | 'website-editor'
  | 'media-library'
  | 'models'
  | 'applications'
  | 'services'
  | 'portfolio'
  | 'castings'
  | 'offers-popups'
  | 'enquiries'
  | 'reviews'
  | 'contact-settings'
  | 'website-settings'
  | 'security';

function exportToCsv(filename: string, headers: string[], rows: Array<Array<string | number | boolean>>) {
  const escapeCell = (val: string | number | boolean) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join(
    '\n'
  );
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function AdminDashboardPage() {
  useDocumentMeta({
    title: 'Admin Dashboard | ZSFilm Production',
    description: 'Protected studio administration & visual CMS console for ZSFilm Production.',
  });

  const {
    backendMode,
    user,
    adminEmail,
    authReady,
    isAdmin,
    phpNeedsInstall,
    settings,
    cmsConfig,
    signInWithGoogle,
    signInWithCredentials,
    signOutUser,
    refreshPublicContent,
  } = useSite();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string>('');
  const [errorBanner, setErrorBanner] = useState<string>('');
  const [authLoading, setAuthLoading] = useState(false);

  // PHP Login / First-time Install Form
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [installDone, setInstallDone] = useState(false);

  // Admin Collections State
  const [adminModels, setAdminModels] = useState<ModelProfile[]>([]);
  const [applications, setApplications] = useState<ModelApplication[]>([]);
  const [adminPortfolio, setAdminPortfolio] = useState<PortfolioItem[]>([]);
  const [adminCastings, setAdminCastings] = useState<CastingCall[]>([]);
  const [enquiries, setEnquiries] = useState<ContactEnquiry[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaFileItem[]>([]);
  const [adminServices, setAdminServices] = useState<ServiceItem[]>([]);
  const [adminReviews, setAdminReviews] = useState<ReviewSummary[]>([]);
  const [adminPopups, setAdminPopups] = useState<PromotionalPopup[]>([]);
  const [activityLogs, setActivityLogs] = useState<AdminActivityLog[]>([]);

  // Media picker targets for Models & Portfolio forms
  const [mediaPickerTarget, setMediaPickerTarget] = useState<'model' | 'portfolio' | null>(null);

  // Application filters & detail modal
  const [appSearch, setAppSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState<'All' | ApplicationStatus>('All');
  const [selectedApplication, setSelectedApplication] = useState<ModelApplication | null>(null);

  // Model Form State
  const [editingModelId, setEditingModelId] = useState<string | null>(null);
  const [modelForm, setModelForm] = useState({
    name: '',
    category: 'Women' as ModelCategory,
    experience: '',
    height: '',
    location: 'Kolkata',
    bio: '',
    coverImage: MEDIA_ASSETS.campaignPortrait as string,
    isPublished: true,
    consentConfirmed: true,
  });

  // Portfolio Form State
  const [portfolioForm, setPortfolioForm] = useState({
    title: '',
    category: 'Editorial' as PortfolioCategory,
    imageUrl: MEDIA_ASSETS.studioBts as string,
    caption: '',
    credits: 'ZSFilm Production Studio',
    isPublished: true,
  });

  // Casting Form State
  const [editingCastingId, setEditingCastingId] = useState<string | null>(null);
  const [castingForm, setCastingForm] = useState({
    title: '',
    category: 'Editorial',
    description: '',
    requirements: '',
    location: 'Regent Park, Kolkata',
    deadline: '',
    status: 'Open' as 'Open' | 'Closed',
  });

  // Website Settings Form State
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const notify = useCallback((msg: string) => {
    setStatusBanner(msg);
    setErrorBanner('');
    setTimeout(() => setStatusBanner(''), 4200);
  }, []);

  const reportError = useCallback((msg: string) => {
    setErrorBanner(msg);
  }, []);

  const loadAllAdminData = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setLoadingData(true);
    setErrorBanner('');
    try {
      const [m, a, p, c, e, media, srv, rev, pop, logs] = await Promise.all([
        loadAdminModels().catch(() => []),
        loadAdminApplications().catch(() => []),
        loadAdminPortfolio().catch(() => []),
        loadAdminCastings().catch(() => []),
        loadAdminEnquiries().catch(() => []),
        loadAdminMedia().catch(() => []),
        loadAdminServices().catch(() => []),
        loadAdminReviews().catch(() => []),
        loadAdminPopups().catch(() => []),
        loadAdminActivityLogs().catch(() => []),
      ]);
      setAdminModels(m);
      setApplications(a);
      setAdminPortfolio(p);
      setAdminCastings(c);
      setEnquiries(e);
      setMediaItems(media);
      setAdminServices(srv);
      setAdminReviews(rev);
      setAdminPopups(pop);
      setActivityLogs(logs);
    } catch {
      setErrorBanner('Unable to load all admin records. Check connection and retry.');
    } finally {
      setLoadingData(false);
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    void loadAllAdminData();
  }, [loadAllAdminData]);

  const refreshEverything = useCallback(async () => {
    await Promise.all([loadAllAdminData(), refreshPublicContent()]);
  }, [loadAllAdminData, refreshPublicContent]);

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const matchesStatus = appStatusFilter === 'All' || app.status === appStatusFilter;
      const q = appSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        app.fullName.toLowerCase().includes(q) ||
        app.email.toLowerCase().includes(q) ||
        app.city.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [applications, appSearch, appStatusFilter]);

  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    setErrorBanner('');
    try {
      await signInWithGoogle();
    } catch {
      setErrorBanner('Sign-in was canceled or blocked. Please allow the sign-in popup and try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePhpLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setErrorBanner('');
    try {
      await signInWithCredentials(loginEmail.trim(), loginPassword);
      setLoginPassword('');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Invalid administrator credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePhpFirstInstall = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loginPassword.length < 10) {
      setErrorBanner('Administrator password must be at least 10 characters.');
      return;
    }
    setAuthLoading(true);
    setErrorBanner('');
    try {
      await phpInstallFirstAdmin(loginEmail.trim(), loginPassword);
      setInstallDone(true);
      await signInWithCredentials(loginEmail.trim(), loginPassword);
      setLoginPassword('');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'First-time admin setup failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Model Handlers
  const handleSaveModel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modelForm.name.trim() || !modelForm.coverImage.trim()) {
      setErrorBanner('Model name and cover image path/URL are required.');
      return;
    }
    if (!modelForm.consentConfirmed) {
      setErrorBanner('Written model consent must be confirmed before saving a profile.');
      return;
    }
    try {
      await saveAdminModel(
        {
          ...modelForm,
          slug: slugifyText(modelForm.name),
          categories: [modelForm.category],
          gallery: [modelForm.coverImage],
          isDemo: false,
        },
        editingModelId ?? undefined
      );
      notify(editingModelId ? 'Model profile updated.' : 'New model profile created.');
      setEditingModelId(null);
      setModelForm({
        name: '',
        category: 'Women',
        experience: '',
        height: '',
        location: 'Kolkata',
        bio: '',
        coverImage: MEDIA_ASSETS.campaignPortrait,
        isPublished: true,
        consentConfirmed: true,
      });
      await refreshEverything();
    } catch {
      setErrorBanner('Failed to save model profile.');
    }
  };

  const handleToggleModelPublish = async (model: ModelProfile) => {
    try {
      await patchAdminModel(model.id, { isPublished: !model.isPublished });
      notify(model.isPublished ? 'Model profile unpublished.' : 'Model profile published.');
      await refreshEverything();
    } catch {
      setErrorBanner('Failed to update model publication state.');
    }
  };

  const handleDeleteModel = async (id: string) => {
    try {
      await removeAdminModel(id);
      notify('Model profile deleted.');
      await refreshEverything();
    } catch {
      setErrorBanner('Failed to delete model profile.');
    }
  };

  // Portfolio Handlers
  const handleAddPortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!portfolioForm.title.trim() || !portfolioForm.imageUrl.trim()) {
      setErrorBanner('Title and image path/URL are required.');
      return;
    }
    try {
      const nextOrder =
        adminPortfolio.reduce((max, item) => Math.max(max, item.orderIndex ?? 0), 0) + 1;
      await saveAdminPortfolio({
        ...portfolioForm,
        orderIndex: nextOrder,
        isDemo: false,
      });
      setPortfolioForm({
        title: '',
        category: 'Editorial',
        imageUrl: MEDIA_ASSETS.studioBts,
        caption: '',
        credits: 'ZSFilm Production Studio',
        isPublished: true,
      });
      notify('Portfolio image added.');
      await refreshEverything();
    } catch {
      setErrorBanner('Failed to add portfolio item.');
    }
  };

  const handleReorderPortfolio = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= adminPortfolio.length) return;
    const current = adminPortfolio[index];
    const swap = adminPortfolio[targetIndex];
    try {
      await Promise.all([
        patchAdminPortfolio(current.id, { orderIndex: swap.orderIndex }),
        patchAdminPortfolio(swap.id, { orderIndex: current.orderIndex }),
      ]);
      notify('Portfolio order updated.');
      await refreshEverything();
    } catch {
      setErrorBanner('Failed to reorder portfolio items.');
    }
  };

  const handleTogglePortfolioPublish = async (item: PortfolioItem) => {
    try {
      await patchAdminPortfolio(item.id, { isPublished: !item.isPublished });
      notify(item.isPublished ? 'Portfolio item hidden.' : 'Portfolio item published.');
      await refreshEverything();
    } catch {
      setErrorBanner('Failed to update portfolio status.');
    }
  };

  const handleDeletePortfolio = async (id: string) => {
    try {
      await removeAdminPortfolio(id);
      notify('Portfolio entry deleted.');
      await refreshEverything();
    } catch {
      setErrorBanner('Failed to delete portfolio entry.');
    }
  };

  // Casting Handlers
  const handleSaveCasting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!castingForm.title.trim() || !castingForm.description.trim()) {
      setErrorBanner('Casting title and description are required.');
      return;
    }
    try {
      await saveAdminCasting(castingForm, editingCastingId ?? undefined);
      notify(editingCastingId ? 'Casting call updated.' : 'Casting call published.');
      setEditingCastingId(null);
      setCastingForm({
        title: '',
        category: 'Editorial',
        description: '',
        requirements: '',
        location: 'Regent Park, Kolkata',
        deadline: '',
        status: 'Open',
      });
      await refreshEverything();
    } catch {
      setErrorBanner('Failed to save casting call.');
    }
  };

  const handleToggleCastingStatus = async (call: CastingCall) => {
    const nextStatus = call.status === 'Open' ? 'Closed' : 'Open';
    try {
      await patchAdminCasting(call.id, { status: nextStatus });
      notify(`Casting call marked ${nextStatus}.`);
      await refreshEverything();
    } catch {
      setErrorBanner('Failed to update casting call.');
    }
  };

  const handleDeleteCasting = async (id: string) => {
    try {
      await removeAdminCasting(id);
      notify('Casting call removed.');
      await refreshEverything();
    } catch {
      setErrorBanner('Failed to delete casting call.');
    }
  };

  // Application & Enquiry Handlers
  const handleApplicationStatusChange = async (id: string, status: ApplicationStatus) => {
    try {
      await updateAppStatus(id, status);
      setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
      if (selectedApplication?.id === id) {
        setSelectedApplication((prev) => (prev ? { ...prev, status } : null));
      }
      notify(`Application marked as ${status}.`);
    } catch {
      setErrorBanner('Failed to update application status.');
    }
  };

  const handleEnquiryUpdate = async (
    id: string,
    patch: { status?: EnquiryStatus; isRead?: boolean }
  ) => {
    try {
      await updateEnquiry(id, patch);
      setEnquiries((prev) => prev.map((enq) => (enq.id === id ? { ...enq, ...patch } : enq)));
      notify('Enquiry updated.');
    } catch {
      setErrorBanner('Failed to update enquiry.');
    }
  };

  // Website Settings Save Handler
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveSiteAndContactSettings(settingsForm);
      notify('Website settings saved and synced.');
      await refreshPublicContent();
    } catch {
      setErrorBanner('Failed to save website settings.');
    }
  };

  const fieldCls =
    'w-full min-h-[44px] px-3 py-2.5 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:bg-[var(--bg-surface)] transition-colors';

  // Loading / Auth Gate Screens
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[var(--bg-dark-band)] text-[var(--text-on-dark)] flex items-center justify-center">
        <div className="flex items-center gap-3 text-xs uppercase tracking-[0.22em]">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Verifying Studio Session...</span>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[var(--bg-dark-band)] text-[var(--text-on-dark)] flex flex-col justify-between p-5 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-on-dark)] pb-5">
          <Link to="/" className="font-editorial text-xl font-black tracking-[0.14em]">
            ZSFILM
          </Link>
          <div className="flex items-center gap-4">
            <ThemeSwitcher variant="bar" />
            <Link
              to="/"
              className="min-h-[44px] inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[var(--text-on-dark-muted)] hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Website</span>
            </Link>
          </div>
        </div>

        <div className="max-w-md w-full mx-auto border border-[var(--border-on-dark)] bg-[var(--bg-dark-band-elevated)] p-7 sm:p-10 my-12">
          <div className="w-10 h-10 border border-white/25 flex items-center justify-center mb-6">
            <Shield className="w-5 h-5" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--text-on-dark-muted)] mb-2">
            PROTECTED CONSOLE
          </p>
          <h1 className="font-editorial text-2xl sm:text-3xl font-black uppercase tracking-tight mb-3">
            {backendMode === 'php' && phpNeedsInstall && !installDone
              ? 'INITIAL ADMIN SETUP'
              : 'ZSFILM ADMIN ACCESS'}
          </h1>
          <p className="text-xs text-[var(--text-on-dark-muted)] leading-relaxed mb-7">
            {backendMode === 'php'
              ? phpNeedsInstall && !installDone
                ? 'No administrator account exists yet in MySQL. Create your initial studio administrator account below (this setup locks automatically after completion).'
                : 'Sign in with your ZSFilm Production administrator email and password to access the Visual Website Editor, Media Library, Offers & Popups, and studio records.'
              : 'Sign in with an authorized ZSFilm Production administrator Google account to manage the Visual Website Editor, Media Library, Offers & Popups, models, applications, enquiries, and studio settings.'}
          </p>

          {backendMode === 'firebase' && user && !isAdmin && (
            <div className="border border-white/30 bg-white/5 p-4 mb-6 text-xs text-white/90">
              Signed in as <strong>{user.email}</strong>, which does not have administrator
              permissions. Sign out and use an authorized admin account.
            </div>
          )}

          {errorBanner && (
            <div className="border border-white/40 bg-white/10 p-3 mb-6 text-xs text-white">
              {errorBanner}
            </div>
          )}

          {backendMode === 'php' ? (
            <form
              onSubmit={phpNeedsInstall && !installDone ? handlePhpFirstInstall : handlePhpLogin}
              className="space-y-4"
            >
              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-white/70 mb-1.5">
                  Administrator Email
                </label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="zsfilmproduction@gmail.com"
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-white/5 border border-white/25 text-sm text-white placeholder:text-white/40 focus:border-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.18em] text-white/70 mb-1.5">
                  {phpNeedsInstall && !installDone ? 'Create Strong Password (min 10 chars)' : 'Password'}
                </label>
                <input
                  type="password"
                  required
                  minLength={phpNeedsInstall && !installDone ? 10 : 1}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-white/5 border border-white/25 text-sm text-white placeholder:text-white/40 focus:border-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full min-h-[48px] py-3.5 bg-white text-[#080808] text-xs font-bold uppercase tracking-[0.2em] hover:bg-[#E5E4DF] transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
              >
                {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {phpNeedsInstall && !installDone ? 'Create Admin & Sign In' : 'Sign In To Dashboard'}
                </span>
              </button>
            </form>
          ) : user && !isAdmin ? (
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="w-full min-h-[48px] py-3.5 border border-white text-white text-xs font-semibold uppercase tracking-[0.2em] hover:bg-white hover:text-[#080808] transition-colors"
            >
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              disabled={authLoading}
              onClick={handleGoogleLogin}
              className="w-full min-h-[48px] py-4 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-bold uppercase tracking-[0.2em] hover:bg-[var(--accent-hover)] transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
            >
              {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Sign In With Google</span>
            </button>
          )}
        </div>

        <p className="text-[11px] text-white/45 text-center">
          © ZSFilm Production · Private Administration
        </p>
      </div>
    );
  }

  // Exact 15-item Admin Sidebar Navigation (14 tabs + Logout action at item 15)
  const navItems: Array<{ id: AdminTab; label: string; icon: React.ElementType; count?: number }> = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'website-editor', label: 'Website Editor', icon: Layers },
    { id: 'media-library', label: 'Media Library', icon: FolderOpen, count: mediaItems.length },
    { id: 'models', label: 'Models Management', icon: Users, count: adminModels.length },
    { id: 'applications', label: 'Model Applications', icon: FileText, count: applications.length },
    { id: 'services', label: 'Services Management', icon: Sliders, count: adminServices.length },
    { id: 'portfolio', label: 'Portfolio Management', icon: ImageIcon, count: adminPortfolio.length },
    { id: 'castings', label: 'Casting & Opportunities', icon: Briefcase, count: adminCastings.length },
    { id: 'offers-popups', label: 'Offers & Popups', icon: Megaphone, count: adminPopups.length },
    { id: 'enquiries', label: 'Customer Enquiries', icon: Mail, count: enquiries.length },
    { id: 'reviews', label: 'Reviews & Testimonials', icon: Star, count: adminReviews.length },
    { id: 'contact-settings', label: 'Contact Settings', icon: PhoneCall },
    { id: 'website-settings', label: 'Website Settings', icon: Settings },
    { id: 'security', label: 'Security & Account', icon: Shield },
  ];

  const publishedModelCount = adminModels.filter((m) => m.isPublished).length;
  const openCastingsCount = adminCastings.filter((c) => c.status === 'Open').length;
  const activePopupsCount = adminPopups.filter(
    (p) => computeEffectivePopupStatus(p) === 'Active'
  ).length;
  const unreadEnquiriesCount = enquiries.filter((e) => !e.isRead).length;
  const activeLabel = navItems.find((n) => n.id === activeTab)?.label ?? 'Dashboard Overview';

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col lg:flex-row">
      {/* Mobile Admin Top Bar */}
      <div className="lg:hidden bg-[var(--bg-dark-band)] text-[var(--text-on-dark)] px-4 py-3 flex items-center justify-between border-b border-[var(--border-on-dark)]">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle admin menu"
            className="w-10 h-10 inline-flex items-center justify-center border border-white/20"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
          <div>
            <Link to="/" className="font-editorial text-base font-black tracking-[0.14em] block leading-none">
              ZSFILM
            </Link>
            <span className="text-[9px] uppercase tracking-[0.22em] text-white/60">
              {activeLabel}
            </span>
          </div>
        </div>
        <Link
          to="/"
          className="text-[10px] uppercase tracking-[0.16em] text-white/75 underline px-2 py-1"
        >
          View Site
        </Link>
      </div>

      {/* Collapsible Dark Editorial Sidebar Navigation */}
      <aside
        className={`${
          mobileMenuOpen ? 'flex' : 'hidden'
        } lg:flex flex-col justify-between bg-[var(--bg-dark-band)] text-[var(--text-on-dark)] shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--border-on-dark)] transition-all duration-200 ${
          sidebarCollapsed ? 'lg:w-[76px]' : 'w-full lg:w-[270px]'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          <div className="hidden lg:flex p-4 border-b border-[var(--border-on-dark)] items-center justify-between gap-2">
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <Link to="/" className="font-editorial text-lg font-black tracking-[0.14em] block">
                  ZSFILM
                </Link>
                <p className="text-[10px] uppercase tracking-[0.24em] text-[var(--text-on-dark-muted)] mt-0.5 truncate">
                  Studio CMS & Admin
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="w-9 h-9 inline-flex items-center justify-center border border-white/20 text-white/80 hover:text-white hover:border-white shrink-0 mx-auto lg:mx-0"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>

          <nav
            aria-label="Admin navigation"
            className="p-2.5 flex flex-col gap-1 overflow-y-auto flex-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={sidebarCollapsed ? item.label : undefined}
                  onClick={() => selectTab(item.id)}
                  className={`min-h-[40px] flex items-center ${
                    sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-3'
                  } gap-2.5 py-2 text-left text-[11px] uppercase tracking-[0.13em] transition-colors ${
                    active
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] font-bold'
                      : 'text-[var(--text-on-dark-muted)] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5 min-w-0">
                    <Icon className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!sidebarCollapsed && item.count !== undefined && (
                    <span className="tabular-nums text-[10px] opacity-80 shrink-0">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Item 15: Logout */}
            <button
              type="button"
              title={sidebarCollapsed ? 'Logout' : undefined}
              onClick={() => void signOutUser()}
              className={`mt-2 min-h-[40px] flex items-center ${
                sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-3'
              } gap-2.5 py-2 text-left text-[11px] uppercase tracking-[0.13em] border-t border-white/15 pt-3 text-white/75 hover:bg-white/10 hover:text-white transition-colors`}
            >
              <span className="inline-flex items-center gap-2.5">
                <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.6} />
                {!sidebarCollapsed && <span>Logout</span>}
              </span>
            </button>
          </nav>
        </div>

        {!sidebarCollapsed && (
          <div className="p-4 border-t border-[var(--border-on-dark)] hidden lg:flex items-center justify-between gap-2 text-[11px]">
            <span className="text-[var(--text-on-dark-muted)] truncate">
              {adminEmail || 'Administrator'}
            </span>
            <Link to="/" className="text-white/80 hover:text-white underline shrink-0">
              Live Site
            </Link>
          </div>
        )}
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="h-[3px] w-full theme-accent-bar" aria-hidden="true" />
        <header className="bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-editorial text-lg sm:text-2xl font-black uppercase tracking-tight">
              {activeLabel}
            </h1>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
              ZSFilm Production · Regent Park, Kolkata
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <ThemeSwitcher variant="surface" />
            <button
              type="button"
              onClick={() => void refreshEverything()}
              disabled={loadingData}
              className="min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 border border-[var(--border-subtle)] text-xs font-medium uppercase tracking-[0.14em] hover:border-[var(--border-strong)] transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
          </div>
        </header>

        <div
          className={`${
            activeTab === 'website-editor'
              ? 'p-3 sm:p-4 lg:p-5'
              : 'p-4 sm:p-6 lg:p-8'
          } space-y-6 flex-1 min-w-0`}
        >
          {statusBanner && (
            <div className="bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] px-5 py-3 text-xs font-medium flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" />
                <span>{statusBanner}</span>
              </span>
              <button type="button" onClick={() => setStatusBanner('')} aria-label="Dismiss">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {errorBanner && (
            <div className="border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] px-5 py-3 text-xs font-medium text-[var(--text-primary)] flex items-center justify-between gap-3">
              <span>{errorBanner}</span>
              <button type="button" onClick={() => setErrorBanner('')} aria-label="Dismiss">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
                {[
                  { label: 'Enquiries', value: enquiries.length, sub: `${unreadEnquiriesCount} unread` },
                  { label: 'Applications', value: applications.length, sub: 'Model submissions' },
                  { label: 'Models Live', value: publishedModelCount, sub: `${adminModels.length} total` },
                  { label: 'Portfolio', value: adminPortfolio.length, sub: 'Curated frames' },
                  { label: 'Open Castings', value: openCastingsCount, sub: `${adminCastings.length} total` },
                  { label: 'Media Assets', value: mediaItems.length, sub: 'Uploaded files' },
                  { label: 'Active Popups', value: activePopupsCount, sub: `${adminPopups.length} templates` },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-kicker)] mb-1.5">
                      {stat.label}
                    </p>
                    <p className="font-editorial text-2xl sm:text-3xl font-black tabular-nums">
                      {stat.value}
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)] mt-1">{stat.sub}</p>
                  </div>
                ))}
              </div>

              {/* Quick Studio Workspace Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    tab: 'website-editor' as AdminTab,
                    title: 'Open Visual Website Editor',
                    desc: 'Edit text, images, layout sections, draft & publish live.',
                    icon: Layers,
                  },
                  {
                    tab: 'media-library' as AdminTab,
                    title: 'Central Media Library',
                    desc: 'Upload, optimize, categorize and track image usage.',
                    icon: FolderOpen,
                  },
                  {
                    tab: 'offers-popups' as AdminTab,
                    title: 'Offers & Popups Engine',
                    desc: 'Schedule IST campaigns, countdowns, and view CTR analytics.',
                    icon: Megaphone,
                  },
                  {
                    tab: 'contact-settings' as AdminTab,
                    title: 'Contact Settings',
                    desc: 'Update +91 8910459607, WhatsApp message, and email globally.',
                    icon: PhoneCall,
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.tab}
                      type="button"
                      onClick={() => selectTab(card.tab)}
                      className="text-left bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] p-5 transition-colors group"
                    >
                      <Icon className="w-5 h-5 mb-3 text-[var(--accent-kicker)]" strokeWidth={1.6} />
                      <p className="font-editorial text-xs font-bold uppercase tracking-[0.14em] mb-1">
                        {card.title}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                        {card.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6">
                  <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)] mb-4">
                    <h2 className="font-editorial text-sm font-bold uppercase tracking-[0.14em]">
                      Recent Model Applications
                    </h2>
                    <button
                      type="button"
                      onClick={() => selectTab('applications')}
                      className="text-xs font-medium text-[var(--accent-kicker)] underline"
                    >
                      View All
                    </button>
                  </div>
                  {applications.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">
                      No applications submitted yet.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[var(--border-subtle)]">
                      {applications.slice(0, 5).map((app) => (
                        <li
                          key={app.id}
                          className="py-3 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold truncate">{app.fullName}</p>
                            <p className="text-[var(--text-muted)] truncate">
                              {app.city} · {app.categories.join(', ')}
                            </p>
                          </div>
                          <span className="uppercase tracking-[0.14em] text-[10px] text-[var(--text-secondary)] shrink-0">
                            {app.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6">
                  <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)] mb-4">
                    <h2 className="font-editorial text-sm font-bold uppercase tracking-[0.14em]">
                      Recent Contact Enquiries
                    </h2>
                    <button
                      type="button"
                      onClick={() => selectTab('enquiries')}
                      className="text-xs font-medium text-[var(--accent-kicker)] underline"
                    >
                      View All
                    </button>
                  </div>
                  {enquiries.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">
                      No customer enquiries submitted yet.
                    </p>
                  ) : (
                    <ul className="divide-y divide-[var(--border-subtle)]">
                      {enquiries.slice(0, 5).map((enq) => (
                        <li
                          key={enq.id}
                          className="py-3 flex items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold truncate">
                              {!enq.isRead ? '• ' : ''}
                              {enq.fullName}
                            </p>
                            <p className="text-[var(--text-muted)] truncate">
                              {enq.serviceInterest}
                            </p>
                          </div>
                          <span className="uppercase tracking-[0.14em] text-[10px] text-[var(--text-secondary)] shrink-0">
                            {enq.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: VISUAL WEBSITE EDITOR */}
          {activeTab === 'website-editor' && (
            <WebsiteEditorModule
              publishedCms={cmsConfig}
              settings={settings}
              adminEmail={adminEmail || 'admin@zsfilmproduction.com'}
              mediaItems={mediaItems}
              onRefreshAll={refreshEverything}
              onNotify={notify}
              onError={reportError}
            />
          )}

          {/* TAB 3: CENTRAL MEDIA LIBRARY */}
          {activeTab === 'media-library' && (
            <MediaLibraryModule
              mediaItems={mediaItems}
              cmsConfig={cmsConfig}
              models={adminModels}
              portfolio={adminPortfolio}
              services={adminServices}
              popups={adminPopups}
              onRefresh={refreshEverything}
              onNotify={notify}
              onError={reportError}
            />
          )}

          {/* TAB 4: MODELS MANAGEMENT */}
          {activeTab === 'models' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
              <form
                onSubmit={handleSaveModel}
                className="xl:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-4"
              >
                <h2 className="font-editorial text-base font-bold uppercase tracking-[0.1em] border-b border-[var(--border-subtle)] pb-3">
                  {editingModelId ? 'Edit Model Profile' : 'Add Verified Model Profile'}
                </h2>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                    Model Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={modelForm.name}
                    onChange={(e) => setModelForm({ ...modelForm, name: e.target.value })}
                    className={fieldCls}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                      Category *
                    </label>
                    <select
                      value={modelForm.category}
                      onChange={(e) =>
                        setModelForm({ ...modelForm, category: e.target.value as ModelCategory })
                      }
                      className={fieldCls}
                    >
                      <option value="Men">Men</option>
                      <option value="Women">Women</option>
                      <option value="New Faces">New Faces</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                      Height / Stature
                    </label>
                    <input
                      type="text"
                      value={modelForm.height}
                      onChange={(e) => setModelForm({ ...modelForm, height: e.target.value })}
                      placeholder="e.g. 5'10"
                      className={fieldCls}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                      Experience
                    </label>
                    <input
                      type="text"
                      value={modelForm.experience}
                      onChange={(e) => setModelForm({ ...modelForm, experience: e.target.value })}
                      placeholder="e.g. Editorial & Runway"
                      className={fieldCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      value={modelForm.location}
                      onChange={(e) => setModelForm({ ...modelForm, location: e.target.value })}
                      className={fieldCls}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                    Cover Photograph *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={modelForm.coverImage}
                      onChange={(e) => setModelForm({ ...modelForm, coverImage: e.target.value })}
                      className={fieldCls}
                    />
                    <button
                      type="button"
                      onClick={() => setMediaPickerTarget('model')}
                      className="px-3.5 border border-[var(--border-strong)] text-xs font-semibold uppercase tracking-[0.12em] shrink-0"
                    >
                      Library
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                    Biography
                  </label>
                  <textarea
                    rows={3}
                    value={modelForm.bio}
                    onChange={(e) => setModelForm({ ...modelForm, bio: e.target.value })}
                    className={fieldCls}
                  />
                </div>

                <label className="flex items-center gap-2.5 text-xs cursor-pointer min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={modelForm.consentConfirmed}
                    onChange={(e) =>
                      setModelForm({ ...modelForm, consentConfirmed: e.target.checked })
                    }
                    className="accent-[var(--accent-primary)] w-4 h-4"
                  />
                  <span>Model signed publishing consent verified</span>
                </label>

                <label className="flex items-center gap-2.5 text-xs cursor-pointer min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={modelForm.isPublished}
                    onChange={(e) => setModelForm({ ...modelForm, isPublished: e.target.checked })}
                    className="accent-[var(--accent-primary)] w-4 h-4"
                  />
                  <span>Publish immediately on public directory</span>
                </label>

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    type="submit"
                    className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.18em] hover:bg-[var(--accent-hover)] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{editingModelId ? 'Update Model' : 'Add Model'}</span>
                  </button>
                  {editingModelId && (
                    <button
                      type="button"
                      onClick={() => setEditingModelId(null)}
                      className="min-h-[44px] px-4 py-2.5 border border-[var(--border-subtle)] text-xs uppercase tracking-[0.16em]"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="xl:col-span-7 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6">
                <h2 className="font-editorial text-base font-bold uppercase tracking-[0.1em] border-b border-[var(--border-subtle)] pb-3 mb-4">
                  Database Model Profiles ({adminModels.length})
                </h2>
                {adminModels.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    No database model profiles added yet. Public pages currently display clearly
                    marked demonstration profiles until you add and publish verified talent here.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {adminModels.map((m) => (
                      <div
                        key={m.id}
                        className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <p className="font-editorial text-sm font-bold uppercase">{m.name}</p>
                          <p className="text-xs text-[var(--text-muted)] mt-0.5">
                            {m.category} · {m.isPublished ? 'Published' : 'Unpublished'}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingModelId(m.id);
                              setModelForm({
                                name: m.name,
                                category: m.category,
                                experience: m.experience || '',
                                height: m.height || '',
                                location: m.location || 'Kolkata',
                                bio: m.bio || '',
                                coverImage: m.coverImage,
                                isPublished: m.isPublished,
                                consentConfirmed: m.consentConfirmed,
                              });
                            }}
                            className="min-h-[38px] px-3.5 py-1.5 border border-[var(--border-subtle)] text-xs hover:border-[var(--border-strong)]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleToggleModelPublish(m)}
                            className="min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[var(--border-subtle)] text-xs hover:border-[var(--border-strong)]"
                          >
                            {m.isPublished ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                            <span>{m.isPublished ? 'Unpublish' : 'Publish'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteModel(m.id)}
                            aria-label={`Delete ${m.name}`}
                            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center p-2 border border-[var(--border-subtle)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-text-on-primary)] transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: MODEL APPLICATIONS */}
          {activeTab === 'applications' && (
            <div className="space-y-6">
              <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                  <input
                    type="search"
                    value={appSearch}
                    onChange={(e) => setAppSearch(e.target.value)}
                    placeholder="Search applicant name, city, or email..."
                    className="min-h-[44px] px-3.5 py-2 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] w-full sm:w-64"
                  />
                  <select
                    value={appStatusFilter}
                    onChange={(e) =>
                      setAppStatusFilter(e.target.value as 'All' | ApplicationStatus)
                    }
                    className="min-h-[44px] px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    exportToCsv(
                      'zsfilm-model-applications.csv',
                      [
                        'Name',
                        'Age',
                        'City',
                        'Email',
                        'Phone',
                        'Experience',
                        'Categories',
                        'Under18',
                        'Guardian',
                        'Status',
                      ],
                      filteredApplications.map((a) => [
                        a.fullName,
                        a.age,
                        a.city,
                        a.email,
                        a.phone,
                        a.experienceLevel,
                        a.categories.join('; '),
                        a.isUnder18,
                        a.guardianName || '',
                        a.status,
                      ])
                    )
                  }
                  className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.16em]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>

              <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] editorial-scroll-x">
                <table className="w-full min-w-[680px] text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                      <th className="p-4">Applicant</th>
                      <th className="p-4">Age / City</th>
                      <th className="p-4">Categories</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {filteredApplications.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-8 text-center text-[var(--text-muted)]">
                          No applications match your current filter.
                        </td>
                      </tr>
                    ) : (
                      filteredApplications.map((app) => (
                        <tr key={app.id} className="hover:bg-[var(--bg-surface-soft)]">
                          <td className="p-4">
                            <p className="font-semibold">{app.fullName}</p>
                            <p className="text-[var(--text-muted)]">
                              {app.email} · {app.phone}
                            </p>
                          </td>
                          <td className="p-4 tabular-nums">
                            {app.age} yrs · {app.city}
                            {app.isUnder18 ? ' (Minor / Guardian)' : ''}
                          </td>
                          <td className="p-4">{app.categories.join(', ')}</td>
                          <td className="p-4">
                            <select
                              value={app.status}
                              onChange={(e) =>
                                void handleApplicationStatusChange(
                                  app.id,
                                  e.target.value as ApplicationStatus
                                )
                              }
                              className="min-h-[36px] px-2.5 py-1 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Under Review">Under Review</option>
                              <option value="Shortlisted">Shortlisted</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedApplication(app)}
                              className="px-3 py-1.5 border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs"
                            >
                              Inspect
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {selectedApplication && (
                <div
                  className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
                  onClick={() => setSelectedApplication(null)}
                >
                  <div
                    className="bg-[var(--bg-surface)] border border-[var(--border-strong)] max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 space-y-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex items-start justify-between border-b border-[var(--border-subtle)] pb-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                          Private Model Application
                        </p>
                        <h3 className="font-editorial text-xl font-black uppercase mt-1">
                          {selectedApplication.fullName}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedApplication(null)}
                        className="p-1.5 border border-[var(--border-subtle)]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <p><strong>Age:</strong> {selectedApplication.age}</p>
                      <p><strong>City:</strong> {selectedApplication.city}</p>
                      <p><strong>Phone:</strong> {selectedApplication.phone}</p>
                      <p><strong>Email:</strong> {selectedApplication.email}</p>
                      <p><strong>Experience:</strong> {selectedApplication.experienceLevel}</p>
                      <p><strong>Portfolio Link:</strong> {selectedApplication.portfolioLink || '—'}</p>
                    </div>

                    {selectedApplication.isUnder18 && (
                      <div className="border border-[var(--border-strong)] bg-[var(--bg-surface-soft)] p-3 text-xs">
                        <strong>Minor Guardian Details:</strong> {selectedApplication.guardianName || '—'} ·{' '}
                        {selectedApplication.guardianContact || '—'} · Consent:{' '}
                        {selectedApplication.guardianConsent ? 'Confirmed' : 'Pending'}
                      </div>
                    )}

                    <div className="text-xs space-y-1.5">
                      <p className="font-semibold uppercase text-[10px] tracking-[0.16em] text-[var(--text-muted)]">
                        Applicant Introduction
                      </p>
                      <p className="leading-relaxed">{selectedApplication.introduction}</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-[var(--border-subtle)]">
                      <div>
                        <p className="text-[10px] uppercase text-[var(--text-muted)] mb-1">Headshot</p>
                        <p className="truncate">{selectedApplication.headshotName || 'Not attached'}</p>
                        {selectedApplication.headshotPreview && (
                          <img
                            src={selectedApplication.headshotPreview}
                            alt="Applicant headshot"
                            className="mt-2 w-full h-32 object-cover border border-[var(--border-subtle)]"
                          />
                        )}
                      </div>
                      <div>
                        <p className="text-[10px] uppercase text-[var(--text-muted)] mb-1">Full-Length</p>
                        <p className="truncate">{selectedApplication.fullLengthName || 'Not attached'}</p>
                        {selectedApplication.fullLengthPreview && (
                          <img
                            src={selectedApplication.fullLengthPreview}
                            alt="Applicant full length"
                            className="mt-2 w-full h-32 object-cover border border-[var(--border-subtle)]"
                          />
                        )}
                      </div>
                      <div>
                        <p className="text-[10px] uppercase text-[var(--text-muted)] mb-1">Existing Portfolio</p>
                        <p className="truncate">
                          {selectedApplication.existingPortfolioName || 'None'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 6: SERVICES MANAGEMENT */}
          {activeTab === 'services' && (
            <ServicesManagerModule
              services={adminServices}
              mediaItems={mediaItems}
              onRefresh={refreshEverything}
              onNotify={notify}
              onError={reportError}
            />
          )}

          {/* TAB 7: PORTFOLIO MANAGEMENT */}
          {activeTab === 'portfolio' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
              <form
                onSubmit={handleAddPortfolio}
                className="xl:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-4"
              >
                <h2 className="font-editorial text-base font-bold uppercase tracking-[0.1em] border-b border-[var(--border-subtle)] pb-3">
                  Add Portfolio Frame
                </h2>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={portfolioForm.title}
                    onChange={(e) => setPortfolioForm({ ...portfolioForm, title: e.target.value })}
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                    Category *
                  </label>
                  <select
                    value={portfolioForm.category}
                    onChange={(e) =>
                      setPortfolioForm({
                        ...portfolioForm,
                        category: e.target.value as PortfolioCategory,
                      })
                    }
                    className={fieldCls}
                  >
                    <option value="Fashion">Fashion</option>
                    <option value="Portraits">Portraits</option>
                    <option value="Studio">Studio</option>
                    <option value="Editorial">Editorial</option>
                    <option value="Behind the Scenes">Behind the Scenes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                    Image Path / URL *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={portfolioForm.imageUrl}
                      onChange={(e) =>
                        setPortfolioForm({ ...portfolioForm, imageUrl: e.target.value })
                      }
                      className={fieldCls}
                    />
                    <button
                      type="button"
                      onClick={() => setMediaPickerTarget('portfolio')}
                      className="px-3.5 border border-[var(--border-strong)] text-xs font-semibold uppercase tracking-[0.12em] shrink-0"
                    >
                      Library
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                    Caption
                  </label>
                  <textarea
                    rows={2}
                    value={portfolioForm.caption}
                    onChange={(e) => setPortfolioForm({ ...portfolioForm, caption: e.target.value })}
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                    Credits
                  </label>
                  <input
                    type="text"
                    value={portfolioForm.credits}
                    onChange={(e) => setPortfolioForm({ ...portfolioForm, credits: e.target.value })}
                    className={fieldCls}
                  />
                </div>
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={portfolioForm.isPublished}
                    onChange={(e) =>
                      setPortfolioForm({ ...portfolioForm, isPublished: e.target.checked })
                    }
                    className="accent-[var(--accent-primary)] w-4 h-4"
                  />
                  <span>Publish to gallery</span>
                </label>
                <button
                  type="submit"
                  className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.18em]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Frame</span>
                </button>
              </form>

              <div className="xl:col-span-7 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6">
                <h2 className="font-editorial text-base font-bold uppercase tracking-[0.1em] border-b border-[var(--border-subtle)] pb-3 mb-4">
                  Database Portfolio Frames ({adminPortfolio.length})
                </h2>
                {adminPortfolio.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    No database portfolio frames yet. Public gallery shows the default editorial
                    demonstration frames until you publish entries here.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {adminPortfolio.map((item, idx) => (
                      <div
                        key={item.id}
                        className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-12 h-14 object-cover border border-[var(--border-subtle)] shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-editorial font-bold uppercase truncate">
                              {item.title}
                            </p>
                            <p className="text-[var(--text-muted)]">
                              {item.category} · {item.isPublished ? 'Published' : 'Hidden'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleReorderPortfolio(idx, -1)}
                            disabled={idx === 0}
                            className="p-2 border border-[var(--border-subtle)] disabled:opacity-30"
                            aria-label="Move up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleReorderPortfolio(idx, 1)}
                            disabled={idx === adminPortfolio.length - 1}
                            className="p-2 border border-[var(--border-subtle)] disabled:opacity-30"
                            aria-label="Move down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleTogglePortfolioPublish(item)}
                            className="px-3 py-1.5 border border-[var(--border-subtle)]"
                          >
                            {item.isPublished ? 'Hide' : 'Publish'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeletePortfolio(item.id)}
                            className="p-2 border border-[var(--border-subtle)] hover:bg-[var(--accent-primary)] hover:text-white"
                            aria-label="Delete frame"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 8: CASTING & OPPORTUNITIES */}
          {activeTab === 'castings' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
              <form
                onSubmit={handleSaveCasting}
                className="xl:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-4"
              >
                <h2 className="font-editorial text-base font-bold uppercase tracking-[0.1em] border-b border-[var(--border-subtle)] pb-3">
                  {editingCastingId ? 'Edit Casting Call' : 'Publish Casting Call'}
                </h2>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={castingForm.title}
                    onChange={(e) => setCastingForm({ ...castingForm, title: e.target.value })}
                    className={fieldCls}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                      Category
                    </label>
                    <input
                      type="text"
                      value={castingForm.category}
                      onChange={(e) => setCastingForm({ ...castingForm, category: e.target.value })}
                      className={fieldCls}
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                      Deadline
                    </label>
                    <input
                      type="text"
                      value={castingForm.deadline}
                      onChange={(e) => setCastingForm({ ...castingForm, deadline: e.target.value })}
                      placeholder="e.g. 30 Nov 2025"
                      className={fieldCls}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={castingForm.location}
                    onChange={(e) => setCastingForm({ ...castingForm, location: e.target.value })}
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                    Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={castingForm.description}
                    onChange={(e) =>
                      setCastingForm({ ...castingForm, description: e.target.value })
                    }
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                    Requirements
                  </label>
                  <textarea
                    rows={2}
                    value={castingForm.requirements}
                    onChange={(e) =>
                      setCastingForm({ ...castingForm, requirements: e.target.value })
                    }
                    className={fieldCls}
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="min-h-[44px] px-5 py-2.5 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.18em]"
                  >
                    {editingCastingId ? 'Update Casting' : 'Publish Casting'}
                  </button>
                  {editingCastingId && (
                    <button
                      type="button"
                      onClick={() => setEditingCastingId(null)}
                      className="px-4 py-2 border border-[var(--border-subtle)] text-xs"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              <div className="xl:col-span-7 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6">
                <h2 className="font-editorial text-base font-bold uppercase tracking-[0.1em] border-b border-[var(--border-subtle)] pb-3 mb-4">
                  Managed Castings ({adminCastings.length})
                </h2>
                {adminCastings.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">
                    No active casting announcements yet. Publish verified studio calls here.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--border-subtle)]">
                    {adminCastings.map((c) => (
                      <div
                        key={c.id}
                        className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-editorial font-bold uppercase">{c.title}</p>
                          <p className="text-[var(--text-muted)] mt-0.5">
                            {c.category} · {c.location} · <strong>{c.status}</strong>
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCastingId(c.id);
                              setCastingForm({
                                title: c.title,
                                category: c.category,
                                description: c.description,
                                requirements: c.requirements || '',
                                location: c.location || 'Regent Park, Kolkata',
                                deadline: c.deadline || '',
                                status: c.status,
                              });
                            }}
                            className="px-3 py-1.5 border border-[var(--border-subtle)]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleToggleCastingStatus(c)}
                            className="px-3 py-1.5 border border-[var(--border-subtle)]"
                          >
                            {c.status === 'Open' ? 'Close' : 'Reopen'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteCasting(c.id)}
                            className="p-2 border border-[var(--border-subtle)] hover:bg-[var(--accent-primary)] hover:text-white"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 9: OFFERS & POPUPS */}
          {activeTab === 'offers-popups' && (
            <OffersPopupsModule
              popups={adminPopups}
              mediaItems={mediaItems}
              settings={settings}
              onRefresh={refreshEverything}
              onNotify={notify}
              onError={reportError}
            />
          )}

          {/* TAB 10: CUSTOMER ENQUIRIES */}
          {activeTab === 'enquiries' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    exportToCsv(
                      'zsfilm-customer-enquiries.csv',
                      ['Name', 'Phone', 'Email', 'Service', 'Status', 'Read', 'Message'],
                      enquiries.map((e) => [
                        e.fullName,
                        e.phone || '',
                        e.email,
                        e.serviceInterest,
                        e.status,
                        e.isRead,
                        e.message,
                      ])
                    )
                  }
                  className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.16em]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
              </div>
              <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                {enquiries.length === 0 ? (
                  <p className="p-8 text-center text-xs text-[var(--text-muted)]">
                    No customer enquiries yet.
                  </p>
                ) : (
                  enquiries.map((enq) => (
                    <div key={enq.id} className="p-5 flex flex-col md:flex-row justify-between gap-4 text-xs">
                      <div className="space-y-1.5 min-w-0">
                        <p className="font-bold text-sm">
                          {!enq.isRead && (
                            <span className="inline-block w-2 h-2 bg-[var(--accent-primary)] mr-2 align-middle" />
                          )}
                          {enq.fullName}
                        </p>
                        <p className="text-[var(--text-muted)]">
                          {enq.phone} · {enq.email} · <strong>{enq.serviceInterest}</strong>
                        </p>
                        <p className="text-[var(--text-secondary)] leading-relaxed pt-1">
                          {enq.message}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0 self-start">
                        <select
                          value={enq.status}
                          onChange={(e) =>
                            void handleEnquiryUpdate(enq.id, {
                              status: e.target.value as EnquiryStatus,
                              isRead: true,
                            })
                          }
                          className="min-h-[38px] px-3 py-1 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs"
                        >
                          <option value="New">New</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Responded">Responded</option>
                          <option value="Archived">Archived</option>
                        </select>
                        <button
                          type="button"
                          onClick={() =>
                            void handleEnquiryUpdate(enq.id, { isRead: !enq.isRead })
                          }
                          className="min-h-[38px] px-3 py-1 border border-[var(--border-subtle)]"
                        >
                          {enq.isRead ? 'Mark Unread' : 'Mark Read'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 11: REVIEWS & TESTIMONIALS */}
          {activeTab === 'reviews' && (
            <ReviewsManagerModule
              reviews={adminReviews}
              onRefresh={refreshEverything}
              onNotify={notify}
              onError={reportError}
            />
          )}

          {/* TAB 12: CONTACT SETTINGS */}
          {activeTab === 'contact-settings' && (
            <ContactSettingsModule
              settings={settings}
              onRefresh={refreshEverything}
              onNotify={notify}
              onError={reportError}
            />
          )}

          {/* TAB 13: WEBSITE SETTINGS */}
          {activeTab === 'website-settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="max-w-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-8 space-y-5"
            >
              <div className="border-b border-[var(--border-subtle)] pb-3">
                <h2 className="font-editorial text-base font-bold uppercase tracking-[0.1em]">
                  General Website & Brand Settings
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  Configure global brand labels, rating summary, and optional studio service
                  categories. For visual layout & page copy edits, open the Website Editor.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                    Brand Name
                  </label>
                  <input
                    type="text"
                    value={settingsForm.brandName}
                    onChange={(e) => setSettingsForm({ ...settingsForm, brandName: e.target.value })}
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                    Display Logo Wordmark
                  </label>
                  <input
                    type="text"
                    value={settingsForm.displayLogo}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, displayLogo: e.target.value })
                    }
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                    Hero Kicker Label
                  </label>
                  <input
                    type="text"
                    value={settingsForm.heroKicker}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, heroKicker: e.target.value })
                    }
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                    Reviews Listing URL
                  </label>
                  <input
                    type="url"
                    value={settingsForm.reviewsListingUrl}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, reviewsListingUrl: e.target.value })
                    }
                    placeholder="https://..."
                    className={fieldCls}
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                  Hero Fallback Tagline
                </label>
                <textarea
                  rows={2}
                  value={settingsForm.heroTagline}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, heroTagline: e.target.value })
                  }
                  className={fieldCls}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                    Default SEO Title
                  </label>
                  <input
                    type="text"
                    value={settingsForm.seoTitle}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, seoTitle: e.target.value })
                    }
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                    Default SEO Description
                  </label>
                  <input
                    type="text"
                    value={settingsForm.seoDescription}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, seoDescription: e.target.value })
                    }
                    className={fieldCls}
                  />
                </div>
              </div>

              <label className="flex items-center justify-between border border-[var(--border-subtle)] p-3.5 text-xs cursor-pointer">
                <div>
                  <p className="font-semibold">Display Optional Service Categories</p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Shows Commercial Campaigns & Lookbook Photography alongside the 4 core services.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settingsForm.enableOptionalServices}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, enableOptionalServices: e.target.checked })
                  }
                  className="w-4 h-4 accent-[var(--accent-primary)]"
                />
              </label>

              <button
                type="submit"
                className="min-h-[46px] px-7 py-3 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-bold uppercase tracking-[0.2em]"
              >
                Save Website Settings
              </button>
            </form>
          )}

          {/* TAB 14: SECURITY & ACCOUNT */}
          {activeTab === 'security' && (
            <SecurityAccountModule
              adminEmail={adminEmail || 'Administrator'}
              activityLogs={activityLogs}
              onNotify={notify}
              onError={reportError}
            />
          )}
        </div>
      </div>

      {/* Shared Media Picker Modal for Models & Portfolio forms */}
      <MediaPickerModal
        open={mediaPickerTarget !== null}
        mediaItems={mediaItems}
        onClose={() => setMediaPickerTarget(null)}
        onSelect={(item) => {
          if (mediaPickerTarget === 'model') {
            setModelForm((prev) => ({ ...prev, coverImage: item.url }));
          } else if (mediaPickerTarget === 'portfolio') {
            setPortfolioForm((prev) => ({ ...prev, imageUrl: item.url }));
          }
        }}
      />
    </div>
  );
}
