import { ProjectSlug, RoutePath, SiteContent } from '../types';

const MONTHS_RU = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

const VALID_PROJECT_SLUGS: ProjectSlug[] = [
  'hopes-and-dreams',
  'minecrafters',
  'united-lore',
  'the-central-problem',
  'yearnerr-pvp-2',
  'covers',
];

// Солёный SHA-256 хеш кода доступа (исходный код в файлах сайта не хранится)
export const ADMIN_CODE_SALT = 'kmf_grp_2022_v1_salt';
export const ADMIN_CODE_HASH =
  '8f7fc9fa158ad8d761419490720fe436a32c5cfc1308e7521ab2642fdb64e977';

/**
 * Вычисляет SHA-256 в hex через Web Crypto API.
 */
export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Проверяет введённый код администратора по солёному SHA-256 хешу.
 */
export async function verifyAdminCode(
  code: string,
  salt: string = ADMIN_CODE_SALT,
  expectedHash: string = ADMIN_CODE_HASH
): Promise<boolean> {
  const trimmed = code.trim();
  if (!trimmed) {
    return false;
  }
  const actual = await sha256Hex(salt + trimmed);
  if (actual.length !== expectedHash.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < actual.length; i += 1) {
    diff |= actual.charCodeAt(i) ^ expectedHash.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Извлекает 11-символьный идентификатор видео из ссылок YouTube
 * (watch, youtu.be, embed, shorts) или возвращает null при ошибке.
 */
export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  if (YOUTUBE_ID_RE.test(trimmed)) {
    return trimmed;
  }

  let parsed: URL;
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    parsed = new URL(withProtocol);
  } catch {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
  let candidate = '';

  if (host === 'youtu.be') {
    candidate = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
  } else if (
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'youtube-nocookie.com'
  ) {
    if (parsed.pathname === '/watch') {
      candidate = parsed.searchParams.get('v') ?? '';
    } else {
      const parts = parsed.pathname.split('/').filter(Boolean);
      if (
        (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') &&
        parts[1]
      ) {
        candidate = parts[1];
      }
    }
  } else {
    return null;
  }

  return YOUTUBE_ID_RE.test(candidate) ? candidate : null;
}

/**
 * Возвращает безопасный адрес встроенного проигрывателя YouTube или null.
 */
export function getYouTubeEmbedUrl(input: string): string | null {
  const id = extractYouTubeId(input);
  if (!id) {
    return null;
  }
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
}

/**
 * Извлекает идентификатор файла Google Drive из ссылок view/open/uc/preview.
 */
export function extractGoogleDriveFileId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  let parsed: URL;
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    parsed = new URL(withProtocol);
  } catch {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
  if (host !== 'drive.google.com' && host !== 'docs.google.com') {
    return null;
  }

  const fileMatch = /\/file\/d\/([a-zA-Z0-9_-]{10,})/.exec(parsed.pathname);
  if (fileMatch) {
    return fileMatch[1];
  }

  const idParam = parsed.searchParams.get('id');
  if (idParam && /^[a-zA-Z0-9_-]{10,}$/.test(idParam)) {
    return idParam;
  }

  return null;
}

/**
 * Возвращает embed-URL для проигрывания видео из Google Drive или null.
 */
export function getGoogleDriveEmbedUrl(input: string): string | null {
  const fileId = extractGoogleDriveFileId(input);
  if (!fileId) {
    return null;
  }
  return `https://drive.google.com/file/d/${fileId}/preview`;
}

export type ResolvedVideoSource =
  | { kind: 'iframe'; src: string; provider: 'gdrive' | 'youtube' }
  | { kind: 'video'; src: string; provider: 'direct' };

/**
 * Определяет тип видео-источника: Google Drive, YouTube или прямой файл/ссылка.
 */
export function resolveVideoSource(input: string): ResolvedVideoSource | null {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  const gdriveEmbed = getGoogleDriveEmbedUrl(trimmed);
  if (gdriveEmbed) {
    return { kind: 'iframe', src: gdriveEmbed, provider: 'gdrive' };
  }

  const ytEmbed = getYouTubeEmbedUrl(trimmed);
  if (ytEmbed) {
    return { kind: 'iframe', src: ytEmbed, provider: 'youtube' };
  }

  const safeUrl = sanitizeExternalUrl(trimmed);
  if (safeUrl) {
    return { kind: 'video', src: safeUrl, provider: 'direct' };
  }

  return null;
}

/**
 * Простая проверка URL для внешних ссылок, изображений, видео и PDF-файлов.
 * Разрешает безопасные data:image/* (для локального сохранения небольших фото в localStorage).
 */
export function sanitizeExternalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  if (
    trimmed.startsWith('./') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed;
  }

  if (/^data:image\/(png|jpe?g|webp|gif|avif|svg\+xml);base64,/i.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Форматирует дату YYYY-MM-DD в русский формат с точностью до дня
 * без смещения часового пояса.
 */
export function formatDateRu(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    return isoDate;
  }
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthName = MONTHS_RU[monthIndex];
  if (!monthName || day < 1 || day > 31) {
    return isoDate;
  }
  return `${day} ${monthName} ${year}`;
}

export interface ParsedRoute {
  path: RoutePath;
  newsId: string | null;
  projectSlug: ProjectSlug | null;
  projectSubSlug: string | null;
  memberSlug: string | null;
}

/**
 * Разбирает hash-маршрут для совместимости с GitHub Pages (без 404 при перезагрузке).
 */
export function parseHashRoute(hash: string): ParsedRoute {
  const clean = hash.replace(/^#/, '') || '/';
  if (clean.startsWith('/projects')) {
    const segments = clean.split('/').filter(Boolean);
    const maybeSlug = segments[1] as ProjectSlug | undefined;
    const projectSlug =
      maybeSlug && VALID_PROJECT_SLUGS.includes(maybeSlug) ? maybeSlug : null;
    const projectSubSlug =
      projectSlug && segments.length > 2 ? decodeURIComponent(segments[2]) : null;
    return {
      path: '/projects',
      newsId: null,
      projectSlug,
      projectSubSlug,
      memberSlug: null,
    };
  }
  if (clean.startsWith('/partners')) {
    return {
      path: '/partners',
      newsId: null,
      projectSlug: null,
      projectSubSlug: null,
      memberSlug: null,
    };
  }
  if (clean.startsWith('/members')) {
    const segments = clean.split('/').filter(Boolean);
    return {
      path: '/members',
      newsId: null,
      projectSlug: null,
      projectSubSlug: null,
      memberSlug: segments.length > 1 ? decodeURIComponent(segments[1]) : null,
    };
  }
  if (clean.startsWith('/news')) {
    const segments = clean.split('/').filter(Boolean);
    return {
      path: '/news',
      newsId: segments.length > 1 ? decodeURIComponent(segments[1]) : null,
      projectSlug: null,
      projectSubSlug: null,
      memberSlug: null,
    };
  }
  return {
    path: '/',
    newsId: null,
    projectSlug: null,
    projectSubSlug: null,
    memberSlug: null,
  };
}

/**
 * Читает выбранный файл изображения как data URL (если он небольшой), чтобы он
 * сохранялся в localStorage даже после перезагрузки страницы.
 */
export function readImageFileAsPersistentUrl(file: File): Promise<string> {
  if (file.size > 1_200_000) {
    return Promise.resolve(URL.createObjectURL(file));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Не удалось прочитать файл'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('Ошибка чтения'));
    reader.readAsDataURL(file);
  });
}

function replaceLegacyBrandName(text: string): string {
  return text.replace(/\bKMFGroup\b/g, 'Hopes & Dreams');
}

/**
 * Переносит ранее сохранённые пользователем ссылки, фото и тексты (v1/v2/v3/v4 -> v5),
 * не теряя добавленные материалы и подставляя прикреплённый PDF для United Lore и раздел Minecrafters.
 */
export function migrateSiteContent(
  raw: unknown,
  defaults: SiteContent
): SiteContent {
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const input = raw as Record<string, unknown>;

  const siteLogoUrl =
    typeof input.siteLogoUrl === 'string'
      ? input.siteLogoUrl
      : defaults.siteLogoUrl ?? '';

  // Hopes & Dreams
  const rawHd = input.hopesAndDreams as Record<string, unknown> | undefined;
  const mergedHopesAndDreams = rawHd
    ? {
        ...defaults.hopesAndDreams,
        bannerUrl:
          typeof rawHd.bannerUrl === 'string'
            ? rawHd.bannerUrl
            : defaults.hopesAndDreams.bannerUrl,
        inviteUrl:
          typeof rawHd.inviteUrl === 'string' && rawHd.inviteUrl.trim()
            ? rawHd.inviteUrl
            : defaults.hopesAndDreams.inviteUrl,
        founded:
          typeof rawHd.founded === 'string' && rawHd.founded.trim()
            ? rawHd.founded
            : defaults.hopesAndDreams.founded,
        descriptionParagraphs:
          Array.isArray(rawHd.descriptionParagraphs) &&
          rawHd.descriptionParagraphs.length > 0
            ? rawHd.descriptionParagraphs
                .filter((p): p is string => typeof p === 'string')
                .map((p) => {
                  if (p.includes('одним из основателей KMFGroup')) {
                    return 'Hopes & Dreams был создан одним из основателей - Mr. Sneeze.';
                  }
                  if (p.includes('домашняя площадка для проектов KMFGroup')) {
                    return 'Сейчас это домашний сервер объединения и открытое сообщество для всех желающих - вход проходит через отбор модерации.';
                  }
                  return replaceLegacyBrandName(p);
                })
            : defaults.hopesAndDreams.descriptionParagraphs,
        staff:
          Array.isArray(rawHd.staff) && rawHd.staff.length > 0
            ? rawHd.staff.filter(
                (m): m is SiteContent['hopesAndDreams']['staff'][number] =>
                  Boolean(m) &&
                  typeof m === 'object' &&
                  typeof (m as Record<string, unknown>).id === 'string' &&
                  typeof (m as Record<string, unknown>).role === 'string' &&
                  typeof (m as Record<string, unknown>).name === 'string'
              )
            : defaults.hopesAndDreams.staff,
      }
    : defaults.hopesAndDreams;

  // Minecrafters
  const rawMc = input.minecrafters as Record<string, unknown> | undefined;
  const mergedMinecrafters: SiteContent['minecrafters'] =
    rawMc && Array.isArray(rawMc.films) && rawMc.films.length > 0
      ? {
          title:
            typeof rawMc.title === 'string' && rawMc.title.trim()
              ? rawMc.title
              : defaults.minecrafters.title,
          description:
            typeof rawMc.description === 'string' && rawMc.description.trim()
              ? rawMc.description
              : defaults.minecrafters.description,
          films: rawMc.films
            .filter(
              (f): f is SiteContent['minecrafters']['films'][number] =>
                Boolean(f) &&
                typeof f === 'object' &&
                typeof (f as Record<string, unknown>).slug === 'string' &&
                typeof (f as Record<string, unknown>).title === 'string'
            )
            .map((f) => ({
              ...f,
              posterUrl: typeof f.posterUrl === 'string' ? f.posterUrl : '',
              videoUrl: typeof f.videoUrl === 'string' ? f.videoUrl : '',
              media: Array.isArray(f.media) ? f.media : [],
              intro: replaceLegacyBrandName(f.intro || ''),
            })),
        }
      : defaults.minecrafters;

  // United Lore: всегда подставляем прикреплённый PDF, если поле пустое
  const rawLore = input.unitedLore as Record<string, unknown> | undefined;
  let expandedPdfUrl = defaults.unitedLore.expandedPdfUrl;
  if (
    rawLore &&
    typeof rawLore.expandedPdfUrl === 'string' &&
    rawLore.expandedPdfUrl.trim() &&
    !rawLore.expandedPdfUrl.startsWith('blob:')
  ) {
    expandedPdfUrl = rawLore.expandedPdfUrl;
  }

  const mergedUnitedLore = {
    ...defaults.unitedLore,
    ...(rawLore
      ? {
          editionTitle:
            typeof rawLore.editionTitle === 'string' && rawLore.editionTitle.trim()
              ? rawLore.editionTitle
              : defaults.unitedLore.editionTitle,
          tagline:
            typeof rawLore.tagline === 'string' && rawLore.tagline.trim()
              ? rawLore.tagline
              : defaults.unitedLore.tagline,
          introNote:
            typeof rawLore.introNote === 'string'
              ? rawLore.introNote
              : defaults.unitedLore.introNote,
          publisher:
            typeof rawLore.publisher === 'string' && rawLore.publisher.trim()
              ? replaceLegacyBrandName(rawLore.publisher)
              : defaults.unitedLore.publisher,
          chiefEditor:
            typeof rawLore.chiefEditor === 'string' && rawLore.chiefEditor.trim()
              ? rawLore.chiefEditor
              : defaults.unitedLore.chiefEditor,
          releaseYear:
            typeof rawLore.releaseYear === 'string' && rawLore.releaseYear.trim()
              ? rawLore.releaseYear
              : defaults.unitedLore.releaseYear,
          expandedPdfName:
            typeof rawLore.expandedPdfName === 'string' && rawLore.expandedPdfName.trim()
              ? rawLore.expandedPdfName
              : defaults.unitedLore.expandedPdfName,
          upcomingTitle:
            typeof rawLore.upcomingTitle === 'string' && rawLore.upcomingTitle.trim()
              ? rawLore.upcomingTitle
              : defaults.unitedLore.upcomingTitle,
          upcomingParagraphs:
            Array.isArray(rawLore.upcomingParagraphs) &&
            rawLore.upcomingParagraphs.length > 0
              ? rawLore.upcomingParagraphs.filter(
                  (p): p is string => typeof p === 'string'
                )
              : defaults.unitedLore.upcomingParagraphs,
        }
      : {}),
    expandedPdfUrl,
  };

  // The Central Problem
  const rawCp = input.centralProblem as Record<string, unknown> | undefined;
  const mergedEpisodes = defaults.centralProblem.episodes.map((defaultEp) => {
    if (!rawCp || !Array.isArray(rawCp.episodes)) {
      return defaultEp;
    }
    const savedEp = rawCp.episodes.find(
      (e) => e && typeof e === 'object' && (e as Record<string, unknown>).id === defaultEp.id
    ) as Record<string, unknown> | undefined;
    if (!savedEp) {
      return defaultEp;
    }
    return {
      ...defaultEp,
      title: typeof savedEp.title === 'string' ? savedEp.title : defaultEp.title,
      summary:
        typeof savedEp.summary === 'string' ? savedEp.summary : defaultEp.summary,
      youtubeUrl:
        typeof savedEp.youtubeUrl === 'string'
          ? savedEp.youtubeUrl
          : defaultEp.youtubeUrl,
    };
  });

  // Yearnerr PVP 2 (обновляем до новой структуры с лого и галереей)
  const rawYp = input.yearnerrPvp2 as Record<string, unknown> | undefined;
  const mergedYearnerr = {
    ...defaults.yearnerrPvp2,
    ...(rawYp
      ? {
          logoUrl:
            typeof rawYp.logoUrl === 'string'
              ? rawYp.logoUrl
              : defaults.yearnerrPvp2.logoUrl,
          releaseDate:
            typeof rawYp.releaseDate === 'string' && rawYp.releaseDate.trim()
              ? rawYp.releaseDate
              : defaults.yearnerrPvp2.releaseDate,
          developer:
            typeof rawYp.developer === 'string' && rawYp.developer.trim()
              ? rawYp.developer
              : defaults.yearnerrPvp2.developer,
          descriptionParagraphs:
            Array.isArray(rawYp.descriptionParagraphs) &&
            rawYp.descriptionParagraphs.length > 0
              ? rawYp.descriptionParagraphs.filter(
                  (p): p is string => typeof p === 'string'
                )
              : defaults.yearnerrPvp2.descriptionParagraphs,
          gallery: Array.isArray(rawYp.gallery)
            ? rawYp.gallery.filter(
                (g): g is SiteContent['yearnerrPvp2']['gallery'][number] =>
                  Boolean(g) &&
                  typeof g === 'object' &&
                  typeof (g as Record<string, unknown>).id === 'string' &&
                  typeof (g as Record<string, unknown>).url === 'string'
              )
            : defaults.yearnerrPvp2.gallery,
        }
      : {}),
  };

  // Covers
  let mergedCovers = defaults.covers;
  if (Array.isArray(input.covers) && input.covers.length > 0) {
    mergedCovers = input.covers.filter(
      (c): c is SiteContent['covers'][number] =>
        Boolean(c) &&
        typeof c === 'object' &&
        typeof (c as Record<string, unknown>).id === 'string' &&
        typeof (c as Record<string, unknown>).title === 'string'
    );
    if (mergedCovers.length === 0) {
      mergedCovers = defaults.covers;
    }
  }

  // Partners (сохраняем фото ClownsProd и правки)
  const rawPartners = input.partners as Record<string, unknown> | undefined;
  const mergedPartners = {
    ...defaults.partners,
    ...(rawPartners
      ? {
          clownsProdPhotoUrl:
            typeof rawPartners.clownsProdPhotoUrl === 'string'
              ? rawPartners.clownsProdPhotoUrl
              : defaults.partners.clownsProdPhotoUrl,
          clownsProdDescription:
            typeof rawPartners.clownsProdDescription === 'string' &&
            rawPartners.clownsProdDescription.trim()
              ? rawPartners.clownsProdDescription
              : defaults.partners.clownsProdDescription,
          clownsProdWebsite:
            typeof rawPartners.clownsProdWebsite === 'string' &&
            rawPartners.clownsProdWebsite.trim()
              ? rawPartners.clownsProdWebsite
              : defaults.partners.clownsProdWebsite,
          clownsProdDiscord:
            typeof rawPartners.clownsProdDiscord === 'string' &&
            rawPartners.clownsProdDiscord.trim()
              ? rawPartners.clownsProdDiscord
              : defaults.partners.clownsProdDiscord,
          clownsProdMembers:
            Array.isArray(rawPartners.clownsProdMembers) &&
            rawPartners.clownsProdMembers.length > 0
              ? rawPartners.clownsProdMembers.filter(
                  (m): m is string => typeof m === 'string'
                )
              : defaults.partners.clownsProdMembers,
          childFactoryText:
            typeof rawPartners.childFactoryText === 'string' &&
            rawPartners.childFactoryText.trim()
              ? rawPartners.childFactoryText
              : defaults.partners.childFactoryText,
        }
      : {}),
  };

  // Members
  const mergedMembers =
    Array.isArray(input.members) && input.members.length > 0
      ? (input.members as SiteContent['members'])
          .filter(
            (m) => m && typeof m.slug === 'string' && typeof m.name === 'string'
          )
          .map((m) => ({
            ...m,
            fullBio:
              typeof m.fullBio === 'string'
                ? replaceLegacyBrandName(m.fullBio)
                : m.fullBio,
          }))
      : defaults.members;

  // News
  const mergedNews =
    Array.isArray(input.news) && input.news.length > 0
      ? (input.news as SiteContent['news']).map((post) => ({
          ...post,
          title:
            typeof post.title === 'string'
              ? replaceLegacyBrandName(post.title)
              : post.title,
          author:
            typeof post.author === 'string'
              ? replaceLegacyBrandName(post.author)
              : post.author,
          paragraphs: Array.isArray(post.paragraphs)
            ? post.paragraphs.map((p) =>
                typeof p === 'string' ? replaceLegacyBrandName(p) : p
              )
            : [],
          media: Array.isArray(post.media) ? post.media : [],
        }))
      : defaults.news;

  return {
    siteLogoUrl,
    hopesAndDreams: mergedHopesAndDreams,
    minecrafters: mergedMinecrafters,
    unitedLore: mergedUnitedLore,
    centralProblem: {
      ...defaults.centralProblem,
      coverUrl:
        rawCp && typeof rawCp.coverUrl === 'string'
          ? rawCp.coverUrl
          : defaults.centralProblem.coverUrl,
      episodes: mergedEpisodes,
    },
    yearnerrPvp2: mergedYearnerr,
    covers: mergedCovers,
    partners: mergedPartners,
    members: mergedMembers.length > 0 ? mergedMembers : defaults.members,
    news: mergedNews,
  };
}

/**
 * Убирает временные blob:-ссылки перед сохранением в localStorage или экспортом.
 * Встроенные data:image/* остаются, чтобы загруженные фото сохранялись.
 */
export function stripBlobUrls(content: SiteContent): SiteContent {
  const cleanUrl = (url: string) => (url.startsWith('blob:') ? '' : url);
  return {
    ...content,
    siteLogoUrl: content.siteLogoUrl ? cleanUrl(content.siteLogoUrl) : '',
    hopesAndDreams: {
      ...content.hopesAndDreams,
      bannerUrl: cleanUrl(content.hopesAndDreams.bannerUrl),
    },
    minecrafters: {
      ...content.minecrafters,
      films: content.minecrafters.films.map((film) => ({
        ...film,
        posterUrl: cleanUrl(film.posterUrl),
        videoUrl: cleanUrl(film.videoUrl),
        media: film.media
          .map((item) => ({ ...item, url: cleanUrl(item.url) }))
          .filter((item) => Boolean(item.url)),
      })),
    },
    unitedLore: {
      ...content.unitedLore,
      expandedPdfUrl: cleanUrl(content.unitedLore.expandedPdfUrl),
    },
    centralProblem: {
      ...content.centralProblem,
      coverUrl: cleanUrl(content.centralProblem.coverUrl),
    },
    yearnerrPvp2: {
      ...content.yearnerrPvp2,
      logoUrl: cleanUrl(content.yearnerrPvp2.logoUrl),
      gallery: content.yearnerrPvp2.gallery
        .map((g) => ({ ...g, url: cleanUrl(g.url) }))
        .filter((g) => Boolean(g.url)),
    },
    partners: {
      ...content.partners,
      clownsProdPhotoUrl: cleanUrl(content.partners.clownsProdPhotoUrl),
    },
    members: content.members.map((m) => ({
      ...m,
      photoUrl: cleanUrl(m.photoUrl),
      media: m.media
        .map((item) => ({ ...item, url: cleanUrl(item.url) }))
        .filter((item) => Boolean(item.url)),
    })),
    news: content.news.map((post) => ({
      ...post,
      coverUrl: cleanUrl(post.coverUrl),
      media: (post.media ?? [])
        .map((item) => ({ ...item, url: cleanUrl(item.url) }))
        .filter((item) => Boolean(item.url)),
    })),
  };
}

/**
 * Генерирует готовый фрагмент файла src/data/siteData.ts для переноса изменений на GitHub.
 */
export function buildSiteDataExport(content: SiteContent): string {
  const serializable = stripBlobUrls(content);
  return `import { SiteContent } from '../types';\n\nexport const DEFAULT_SITE_CONTENT: SiteContent = ${JSON.stringify(serializable, null, 2)};\n`;
}

/**
 * Форматирует строку для безопасной сортировки новостей по дате (свежие сверху).
 */
export function sortNewsByDateDesc<T extends { date: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}
