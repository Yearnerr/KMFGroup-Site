export type RoutePath = '/' | '/projects' | '/news' | '/members' | '/partners';

export type ProjectSlug =
  | 'hopes-and-dreams'
  | 'united-lore'
  | 'the-central-problem'
  | 'yearnerr-pvp-2'
  | 'covers';

export interface StaffMember {
  id: string;
  role: string;
  name: string;
}

export interface HopesAndDreamsData {
  title: string;
  founded: string;
  bannerUrl: string;
  inviteUrl: string;
  descriptionParagraphs: string[];
  staff: StaffMember[];
}

export interface PartnersData {
  clownsProdPhotoUrl: string;
  clownsProdDescription: string;
  clownsProdWebsite: string;
  clownsProdDiscord: string;
  clownsProdMembers: string[];
  childFactoryText: string;
}

export interface UnitedLoreItem {
  id: string;
  label: string;
  title: string;
  description: string;
}

export interface UnitedLoreData {
  editionTitle: string;
  tagline: string;
  introNote: string;
  publisher: string;
  chiefEditor: string;
  releaseYear: string;
  expandedPdfUrl: string;
  expandedPdfName: string;
  highlights: Array<{
    title: string;
    text: string;
  }>;
  items: UnitedLoreItem[];
  upcomingTitle: string;
  upcomingParagraphs: string[];
}

export interface CentralProblemEpisode {
  id: number;
  title: string;
  summary: string;
  youtubeUrl: string;
  status: 'released' | 'planned';
}

export interface GalleryPhoto {
  id: string;
  url: string;
  caption: string;
}

export interface YearnerrProject {
  title: string;
  logoUrl: string;
  releaseDate: string;
  developer: string;
  descriptionParagraphs: string[];
  gallery: GalleryPhoto[];
}

export interface CoverTrack {
  id: string;
  title: string;
  description: string;
  credits: string;
  youtubeUrl: string;
}

export interface MemberLink {
  id: string;
  label: string;
  url: string;
}

export interface TeamMember {
  id: string;
  slug: string;
  name: string;
  shortInfo: string;
  fullBio: string;
  photoUrl: string;
  links: MemberLink[];
  media: GalleryPhoto[];
}

export interface NewsPost {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  excerpt: string;
  paragraphs: string[];
  category: string;
  author: string;
  coverUrl: string;
}

export interface SiteContent {
  hopesAndDreams: HopesAndDreamsData;
  unitedLore: UnitedLoreData;
  centralProblem: {
    coverUrl: string;
    description: string;
    episodes: CentralProblemEpisode[];
  };
  yearnerrPvp2: YearnerrProject;
  covers: CoverTrack[];
  partners: PartnersData;
  members: TeamMember[];
  news: NewsPost[];
}
