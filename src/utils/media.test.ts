import test from 'node:test';
import assert from 'node:assert/strict';
import {
  verifyAdminCode,
  sha256Hex,
  extractYouTubeId,
  getYouTubeEmbedUrl,
  extractGoogleDriveFileId,
  getGoogleDriveEmbedUrl,
  resolveVideoSource,
  sanitizeExternalUrl,
  formatDateRu,
  parseHashRoute,
  migrateSiteContent,
  buildSiteDataExport,
  sortNewsByDateDesc,
} from './media';
import { DEFAULT_SITE_CONTENT } from '../data/siteData';

test('verifyAdminCode validates salted SHA-256 hashes securely', async () => {
  const testSalt = 'unit-test-salt';
  const testHash = await sha256Hex(testSalt + 'secret-value-123');
  assert.equal(await verifyAdminCode('secret-value-123', testSalt, testHash), true);
  assert.equal(await verifyAdminCode('wrong-value', testSalt, testHash), false);
  assert.equal(await verifyAdminCode('', testSalt, testHash), false);
});

test('extractYouTubeId parses watch, youtu.be, shorts, embed, and raw IDs', () => {
  assert.equal(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ?t=42'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://example.com/watch?v=dQw4w9WgXcQ'), null);
});

test('getYouTubeEmbedUrl produces privacy-enhanced embed URL or null', () => {
  assert.equal(
    getYouTubeEmbedUrl('https://youtu.be/dQw4w9WgXcQ'),
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0'
  );
  assert.equal(getYouTubeEmbedUrl('not-a-link'), null);
});

test('extractGoogleDriveFileId and getGoogleDriveEmbedUrl parse Drive share links', () => {
  assert.equal(
    extractGoogleDriveFileId('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view?usp=sharing'),
    '1AbCdEfGhIjKlMnOpQrStUvWx'
  );
  assert.equal(
    extractGoogleDriveFileId('https://drive.google.com/open?id=1AbCdEfGhIjKlMnOpQrStUvWx'),
    '1AbCdEfGhIjKlMnOpQrStUvWx'
  );
  assert.equal(
    extractGoogleDriveFileId('https://example.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view'),
    null
  );
  assert.equal(
    getGoogleDriveEmbedUrl('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view'),
    'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/preview'
  );
});

test('resolveVideoSource classifies Google Drive, YouTube, direct URLs, and rejects empty/unsafe values', () => {
  assert.deepEqual(
    resolveVideoSource('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/view'),
    {
      kind: 'iframe',
      src: 'https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWx/preview',
      provider: 'gdrive',
    }
  );
  assert.deepEqual(resolveVideoSource('https://youtu.be/dQw4w9WgXcQ'), {
    kind: 'iframe',
    src: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0',
    provider: 'youtube',
  });
  assert.deepEqual(resolveVideoSource('https://cdn.example.com/movie.mp4'), {
    kind: 'video',
    src: 'https://cdn.example.com/movie.mp4',
    provider: 'direct',
  });
  assert.equal(resolveVideoSource('   '), null);
  assert.equal(resolveVideoSource('javascript:alert(1)'), null);
});

test('sanitizeExternalUrl allows web, relative, blob, and safe image data URLs only', () => {
  assert.equal(sanitizeExternalUrl('https://clwn.org/'), 'https://clwn.org/');
  assert.equal(sanitizeExternalUrl('./assets/aistudio/file.pdf'), './assets/aistudio/file.pdf');
  assert.equal(sanitizeExternalUrl('data:image/png;base64,iVBORw0KGgo='), 'data:image/png;base64,iVBORw0KGgo=');
  assert.equal(sanitizeExternalUrl('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), null);
});

test('formatDateRu formats ISO date accurately without timezone drift', () => {
  assert.equal(formatDateRu('2026-12-30'), '30 декабря 2026');
  assert.equal(formatDateRu('2024-06-15'), '15 июня 2024');
});

test('parseHashRoute maps member personal pages, projects, nested minecrafters routes, and partners', () => {
  assert.deepEqual(parseHashRoute('#/members'), {
    path: '/members',
    newsId: null,
    projectSlug: null,
    projectSubSlug: null,
    memberSlug: null,
  });
  assert.deepEqual(parseHashRoute('#/members/yearnerr-nuclear-ant'), {
    path: '/members',
    newsId: null,
    projectSlug: null,
    projectSubSlug: null,
    memberSlug: 'yearnerr-nuclear-ant',
  });
  assert.deepEqual(parseHashRoute('#/projects/yearnerr-pvp-2'), {
    path: '/projects',
    newsId: null,
    projectSlug: 'yearnerr-pvp-2',
    projectSubSlug: null,
    memberSlug: null,
  });
  assert.deepEqual(parseHashRoute('#/projects/minecrafters/2023'), {
    path: '/projects',
    newsId: null,
    projectSlug: 'minecrafters',
    projectSubSlug: '2023',
    memberSlug: null,
  });
  assert.deepEqual(parseHashRoute('#/partners'), {
    path: '/partners',
    newsId: null,
    projectSlug: null,
    projectSubSlug: null,
    memberSlug: null,
  });
});

test('migrateSiteContent keeps saved links and photos and applies attached United Lore PDF when empty', () => {
  const legacyV3 = {
    unitedLore: { expandedPdfUrl: '' },
    partners: { clownsProdPhotoUrl: 'https://example.com/clowns-logo.png' },
    centralProblem: {
      coverUrl: '',
      episodes: [
        { id: 1, title: 'Эпизод 1', summary: 'Текст', youtubeUrl: 'https://youtu.be/dQw4w9WgXcQ', status: 'released' },
      ],
    },
    covers: [
      { id: 'c1', title: 'Love In A Bottle', description: 'Desc', credits: 'Yearner', youtubeUrl: 'https://youtu.be/abc123def45' },
    ],
    hopesAndDreams: {
      bannerUrl: 'https://example.com/hd-banner.jpg',
      inviteUrl: 'https://discord.gg/9bV3GugxAF',
    },
  };

  const migrated = migrateSiteContent(legacyV3, DEFAULT_SITE_CONTENT);
  assert.equal(
    migrated.unitedLore.expandedPdfUrl.includes('UNITED_LORE_EXPANDED_EDITION_1-6_f5747a58.pdf'),
    true
  );
  assert.equal(migrated.partners.clownsProdPhotoUrl, 'https://example.com/clowns-logo.png');
  assert.equal(migrated.hopesAndDreams.bannerUrl, 'https://example.com/hd-banner.jpg');
  assert.equal(migrated.centralProblem.episodes[0].youtubeUrl, 'https://youtu.be/dQw4w9WgXcQ');
  assert.equal(migrated.members.length, 4);
  assert.equal(migrated.yearnerrPvp2.releaseDate, '15 июня 2024');
  assert.equal(migrated.minecrafters.films[0].slug, '2023');
});

test('migrateSiteContent rebrands legacy KMFGroup strings to Hopes & Dreams and rewords server description', () => {
  const legacyV4 = {
    hopesAndDreams: {
      descriptionParagraphs: [
        'Hopes & Dreams был создан одним из основателей KMFGroup - Mr. Sneeze.',
        'Сейчас это домашняя площадка для проектов KMFGroup, а также открытый сервер для всех желающих - вход проходит через отбор модерации.',
      ],
    },
    unitedLore: {
      publisher: 'Творческое объединение KMFGroup',
    },
    members: [
      {
        id: 'm1',
        slug: 'm1',
        name: 'Test',
        shortInfo: 'Short',
        fullBio: 'Сооснователь KMFGroup',
        photoUrl: '',
        links: [],
        media: [],
      },
    ],
    news: [
      {
        id: 'n1',
        date: '2026-12-30',
        title: 'Запуск сайта KMFGroup',
        excerpt: 'Текст',
        paragraphs: ['Сегодня у KMFGroup появился сайт.'],
        category: 'Сайт',
        author: 'KMFGroup',
        coverUrl: '',
      },
    ],
  };

  const migrated = migrateSiteContent(legacyV4, DEFAULT_SITE_CONTENT);
  assert.equal(
    migrated.hopesAndDreams.descriptionParagraphs[0],
    'Hopes & Dreams был создан одним из основателей - Mr. Sneeze.'
  );
  assert.equal(
    migrated.hopesAndDreams.descriptionParagraphs[1].includes('KMFGroup'),
    false
  );
  assert.equal(migrated.unitedLore.publisher, 'Творческое объединение Hopes & Dreams');
  assert.equal(migrated.members[0].fullBio, 'Сооснователь Hopes & Dreams');
  assert.equal(migrated.news[0].author, 'Hopes & Dreams');
  assert.equal(migrated.news[0].title, 'Запуск сайта Hopes & Dreams');
  assert.deepEqual(migrated.news[0].media, []);
});

test('buildSiteDataExport keeps safe data URLs, strips blobs, and has no em dashes', () => {
  const modified = {
    ...DEFAULT_SITE_CONTENT,
    partners: {
      ...DEFAULT_SITE_CONTENT.partners,
      clownsProdPhotoUrl: 'data:image/png;base64,iVBORw0KGgo=',
    },
    yearnerrPvp2: {
      ...DEFAULT_SITE_CONTENT.yearnerrPvp2,
      logoUrl: 'blob:http://localhost:3000/temp',
    },
  };
  const exported = buildSiteDataExport(modified);
  assert.equal(exported.includes('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(exported.includes('blob:'), false);
  assert.equal(exported.includes('—'), false);
});

test('sortNewsByDateDesc puts newest posts first', () => {
  const sorted = sortNewsByDateDesc([
    { id: 'old', date: '2026-12-01' },
    { id: 'new', date: '2026-12-30' },
  ]);
  assert.deepEqual(sorted.map((s) => s.id), ['new', 'old']);
});
