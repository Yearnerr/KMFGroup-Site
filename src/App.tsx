import { useEffect, useState } from 'react';
import { DEFAULT_SITE_CONTENT } from './data/siteData';
import { NewsPost, ProjectSlug, RoutePath, SiteContent } from './types';
import {
  buildSiteDataExport,
  migrateSiteContent,
  parseHashRoute,
  ParsedRoute,
  stripBlobUrls,
} from './utils/media';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { ProjectsHubPage } from './components/ProjectsHubPage';
import { HopesAndDreamsPage } from './components/HopesAndDreamsPage';
import { MinecraftersPage } from './components/MinecraftersPage';
import { UnitedLorePage } from './components/UnitedLorePage';
import { CentralProblemPage } from './components/CentralProblemPage';
import { YearnerrPage } from './components/YearnerrPage';
import { CoversPage } from './components/CoversPage';
import { PartnersPage } from './components/PartnersPage';
import { NewsPage } from './components/NewsPage';
import { MembersPage } from './components/MembersPage';
import { GitHubGuideModal } from './components/GitHubGuideModal';
import { ExportModal } from './components/MediaSlots';
import {
  AdminBar,
  AdminExitModal,
  AdminLoginModal,
  LogoEditorModal,
} from './components/AdminModals';

const STORAGE_KEY_V4 = 'kmfgroup-site-content-v4';
const STORAGE_KEY_V3 = 'kmfgroup-site-content-v3';
const STORAGE_KEY_V2 = 'kmfgroup-site-content-v2';
const STORAGE_KEY_V1 = 'kmfgroup-site-content-v1';
const ADMIN_SESSION_KEY = 'kmfgroup-admin-session';

function loadInitialContent(): { data: SiteContent; customized: boolean } {
  try {
    const rawV4 = window.localStorage.getItem(STORAGE_KEY_V4);
    if (rawV4) {
      return {
        data: migrateSiteContent(JSON.parse(rawV4), DEFAULT_SITE_CONTENT),
        customized: true,
      };
    }

    // Автоматический перенос ранее сохранённых пользователем данных из v3, v2 или v1
    const legacyRaw =
      window.localStorage.getItem(STORAGE_KEY_V3) ??
      window.localStorage.getItem(STORAGE_KEY_V2) ??
      window.localStorage.getItem(STORAGE_KEY_V1);
    if (legacyRaw) {
      const migrated = migrateSiteContent(
        JSON.parse(legacyRaw),
        DEFAULT_SITE_CONTENT
      );
      window.localStorage.setItem(
        STORAGE_KEY_V4,
        JSON.stringify(stripBlobUrls(migrated))
      );
      return {
        data: migrated,
        customized: true,
      };
    }
  } catch {
    // Игнорируем некорректные данные в localStorage
  }
  return { data: DEFAULT_SITE_CONTENT, customized: false };
}

function loadAdminSession(): boolean {
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const [route, setRoute] = useState<ParsedRoute>(() =>
    parseHashRoute(window.location.hash)
  );
  const [initial] = useState(() => loadInitialContent());
  const [savedContent, setSavedContent] = useState<SiteContent>(initial.data);
  const [draftContent, setDraftContent] = useState<SiteContent>(initial.data);
  const [isDirty, setIsDirty] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [hasLocalChanges, setHasLocalChanges] = useState<boolean>(
    initial.customized
  );

  const [isAdmin, setIsAdmin] = useState<boolean>(() => loadAdminSession());
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [adminExitOpen, setAdminExitOpen] = useState(false);

  const [githubGuideOpen, setGithubGuideOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [logoEditorOpen, setLogoEditorOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Предупреждение при закрытии вкладки с несохранёнными правками в режиме администратора
  useEffect(() => {
    if (!isAdmin || !isDirty) {
      return;
    }
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isAdmin, isDirty]);

  const navigate = (
    path: RoutePath,
    options?: {
      newsId?: string;
      projectSlug?: ProjectSlug;
      projectSubSlug?: string;
      memberSlug?: string;
    }
  ) => {
    let nextHash = `#${path}`;
    if (path === '/news' && options?.newsId) {
      nextHash = `#/news/${encodeURIComponent(options.newsId)}`;
    } else if (path === '/projects' && options?.projectSlug) {
      nextHash = options.projectSubSlug
        ? `#/projects/${options.projectSlug}/${encodeURIComponent(options.projectSubSlug)}`
        : `#/projects/${options.projectSlug}`;
    } else if (path === '/members' && options?.memberSlug) {
      nextHash = `#/members/${encodeURIComponent(options.memberSlug)}`;
    }

    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    } else {
      setRoute({
        path,
        newsId: options?.newsId ?? null,
        projectSlug: options?.projectSlug ?? null,
        projectSubSlug: options?.projectSubSlug ?? null,
        memberSlug: options?.memberSlug ?? null,
      });
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const updateDraft = (next: SiteContent) => {
    if (!isAdmin) {
      return;
    }
    setDraftContent(next);
    setIsDirty(true);
    setJustSaved(false);
  };

  const saveDraft = () => {
    setSavedContent(draftContent);
    setIsDirty(false);
    setHasLocalChanges(true);
    setJustSaved(true);
    try {
      window.localStorage.setItem(
        STORAGE_KEY_V4,
        JSON.stringify(stripBlobUrls(draftContent))
      );
    } catch {
      // Если localStorage переполнен или недоступен, изменения остаются в сессии
    }
    window.setTimeout(() => setJustSaved(false), 3000);
  };

  const discardDraft = () => {
    setDraftContent(savedContent);
    setIsDirty(false);
    setJustSaved(false);
  };

  const resetDefaults = () => {
    setSavedContent(DEFAULT_SITE_CONTENT);
    setDraftContent(DEFAULT_SITE_CONTENT);
    setIsDirty(false);
    setJustSaved(false);
    setHasLocalChanges(false);
    try {
      window.localStorage.removeItem(STORAGE_KEY_V4);
      window.localStorage.removeItem(STORAGE_KEY_V3);
      window.localStorage.removeItem(STORAGE_KEY_V2);
      window.localStorage.removeItem(STORAGE_KEY_V1);
    } catch {
      // noop
    }
  };

  const enterAdminMode = () => {
    setIsAdmin(true);
    setAdminLoginOpen(false);
    try {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
    } catch {
      // noop
    }
  };

  const exitAdminMode = (shouldSave: boolean) => {
    if (shouldSave) {
      saveDraft();
    } else if (isDirty) {
      setDraftContent(savedContent);
      setIsDirty(false);
    }
    setIsAdmin(false);
    setAdminExitOpen(false);
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // noop
    }
  };

  const activeContent = isAdmin ? draftContent : savedContent;

  const handleAddNewsPost = (post: NewsPost) => {
    updateDraft({
      ...activeContent,
      news: [post, ...activeContent.news],
    });
  };

  const handleUpdateNewsPost = (updated: NewsPost) => {
    updateDraft({
      ...activeContent,
      news: activeContent.news.map((p) => (p.id === updated.id ? updated : p)),
    });
  };

  const handleDeleteNewsPost = (postId: string) => {
    updateDraft({
      ...activeContent,
      news: activeContent.news.filter((p) => p.id !== postId),
    });
  };

  return (
    <div className="flex min-h-screen flex-col kmf-bg-canvas text-zinc-100">
      <Header
        currentPath={route.path}
        onNavigate={(path) => navigate(path)}
        siteLogoUrl={activeContent.siteLogoUrl}
        isAdmin={isAdmin}
        isDirty={isDirty}
        onLogoClick={() => setLogoEditorOpen(true)}
        onAdminBadgeClick={() => setAdminExitOpen(true)}
      />

      <main className="flex-1">
        {route.path === '/' && (
          <HomePage
            onNavigate={navigate}
            siteLogoUrl={activeContent.siteLogoUrl}
            isAdmin={isAdmin}
            onLogoClick={() => setLogoEditorOpen(true)}
          />
        )}

        {route.path === '/projects' && route.projectSlug === null && (
          <ProjectsHubPage
            content={activeContent}
            isAdmin={isAdmin}
            hasLocalChanges={hasLocalChanges}
            onOpenProject={(projectSlug) =>
              navigate('/projects', { projectSlug })
            }
            onOpenExport={() => setExportOpen(true)}
            onResetContent={resetDefaults}
          />
        )}

        {route.path === '/projects' &&
          route.projectSlug === 'hopes-and-dreams' && (
            <HopesAndDreamsPage
              data={activeContent.hopesAndDreams}
              isAdmin={isAdmin}
              onBack={() => navigate('/projects')}
              onUpdate={(hopesAndDreams) =>
                updateDraft({ ...activeContent, hopesAndDreams })
              }
            />
          )}

        {route.path === '/projects' && route.projectSlug === 'minecrafters' && (
          <MinecraftersPage
            data={activeContent.minecrafters}
            activeSubSlug={route.projectSubSlug}
            isAdmin={isAdmin}
            onBackToProjects={() => navigate('/projects')}
            onSelectFilm={(subSlug) =>
              navigate('/projects', {
                projectSlug: 'minecrafters',
                projectSubSlug: subSlug ?? undefined,
              })
            }
            onUpdate={(minecrafters) =>
              updateDraft({ ...activeContent, minecrafters })
            }
          />
        )}

        {route.path === '/projects' && route.projectSlug === 'united-lore' && (
          <UnitedLorePage
            data={activeContent.unitedLore}
            isAdmin={isAdmin}
            onBack={() => navigate('/projects')}
            onUpdate={(unitedLore) =>
              updateDraft({ ...activeContent, unitedLore })
            }
          />
        )}

        {route.path === '/projects' &&
          route.projectSlug === 'the-central-problem' && (
            <CentralProblemPage
              data={activeContent.centralProblem}
              isAdmin={isAdmin}
              onBack={() => navigate('/projects')}
              onUpdate={(centralProblem) =>
                updateDraft({ ...activeContent, centralProblem })
              }
            />
          )}

        {route.path === '/projects' && route.projectSlug === 'yearnerr-pvp-2' && (
          <YearnerrPage
            data={activeContent.yearnerrPvp2}
            isAdmin={isAdmin}
            onBack={() => navigate('/projects')}
            onUpdate={(yearnerrPvp2) =>
              updateDraft({ ...activeContent, yearnerrPvp2 })
            }
          />
        )}

        {route.path === '/projects' && route.projectSlug === 'covers' && (
          <CoversPage
            covers={activeContent.covers}
            isAdmin={isAdmin}
            onBack={() => navigate('/projects')}
            onUpdateCovers={(covers) =>
              updateDraft({ ...activeContent, covers })
            }
          />
        )}

        {route.path === '/partners' && (
          <PartnersPage
            data={activeContent.partners}
            isAdmin={isAdmin}
            onUpdate={(partners) => updateDraft({ ...activeContent, partners })}
          />
        )}

        {route.path === '/news' && (
          <NewsPage
            posts={activeContent.news}
            activeNewsId={route.newsId}
            isAdmin={isAdmin}
            onSelectPost={(postId) =>
              navigate('/news', { newsId: postId ?? undefined })
            }
            onAddPost={handleAddNewsPost}
            onUpdatePost={handleUpdateNewsPost}
            onDeletePost={handleDeleteNewsPost}
          />
        )}

        {route.path === '/members' && (
          <MembersPage
            members={activeContent.members}
            activeMemberSlug={route.memberSlug}
            isAdmin={isAdmin}
            onSelectMember={(memberSlug) =>
              navigate('/members', { memberSlug: memberSlug ?? undefined })
            }
            onUpdateMembers={(members) =>
              updateDraft({ ...activeContent, members })
            }
          />
        )}
      </main>

      <Footer
        onNavigate={(path) => navigate(path)}
        onOpenGitHubGuide={() => setGithubGuideOpen(true)}
        isAdmin={isAdmin}
        onOpenAdminLogin={() => setAdminLoginOpen(true)}
      />

      {isAdmin && (
        <AdminBar
          isDirty={isDirty}
          justSaved={justSaved}
          hasLocalChanges={hasLocalChanges}
          onSave={saveDraft}
          onDiscard={discardDraft}
          onResetDefaults={resetDefaults}
          onOpenExport={() => setExportOpen(true)}
          onOpenGitHubGuide={() => setGithubGuideOpen(true)}
        />
      )}

      <AdminLoginModal
        open={adminLoginOpen}
        onClose={() => setAdminLoginOpen(false)}
        onSuccess={enterAdminMode}
      />

      <AdminExitModal
        open={adminExitOpen}
        isDirty={isDirty}
        onClose={() => setAdminExitOpen(false)}
        onSaveAndExit={() => exitAdminMode(true)}
        onExitWithoutSave={() => exitAdminMode(false)}
      />

      <GitHubGuideModal
        open={githubGuideOpen}
        onClose={() => setGithubGuideOpen(false)}
      />

      <ExportModal
        open={exportOpen}
        code={buildSiteDataExport(activeContent)}
        onClose={() => setExportOpen(false)}
      />

      <LogoEditorModal
        open={logoEditorOpen}
        logoUrl={activeContent.siteLogoUrl ?? ''}
        onClose={() => setLogoEditorOpen(false)}
        onSave={(siteLogoUrl) => updateDraft({ ...activeContent, siteLogoUrl })}
      />
    </div>
  );
}
