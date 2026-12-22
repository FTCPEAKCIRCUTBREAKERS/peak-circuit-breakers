import seedPublic from "./seedPublic.json";

export interface Season {
  id: string;
  slug?: string;
  name: string;
  year: string;
  is_current?: boolean;
  is_archived?: boolean;
  hero_title?: string;
  hero_subtitle?: string;
  hero_description?: string;
  display_order?: number;
}

export interface Member {
  id: string;
  name: string;
  role: string;
  bio?: string | null;
  photo_url?: string | null;
  display_order?: number;
  is_mentor?: boolean;
  is_active?: boolean;
}

export interface RobotSpec {
  id: string;
  season_id: string;
  label: string;
  value: string;
  icon?: string;
  display_order?: number;
  is_public?: boolean;
}

export interface Subsystem {
  id: string;
  season_id: string;
  title: string;
  description: string;
  icon?: string;
  display_order?: number;
  is_public?: boolean;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface Program {
  id: string;
  season_id?: string | null;
  title: string;
  filename?: string;
  description?: string;
  public_snippet?: string;
  is_featured?: boolean;
  is_public?: boolean;
  tag_ids?: string[];
  display_order?: number;
  public_line_start?: number;
  full_code?: string;
}

export interface Award {
  id: string;
  season_id?: string | null;
  name: string;
  event?: string;
  placement?: string;
  awarded_on?: string;
  photo_url?: string | null;
  ftc_events_url?: string | null;
  description?: string | null;
  display_order?: number;
}

export interface GalleryItem {
  id: string;
  season_id?: string | null;
  title?: string;
  caption?: string | null;
  url: string;
  thumb_url?: string | null;
  kind?: string;
  tag_ids?: string[];
  display_order?: number;
  created_at?: string;
}

export interface JournalPost {
  id: string;
  season_id?: string | null;
  slug: string;
  title: string;
  excerpt?: string | null;
  body_md?: string | null;
  cover_url?: string | null;
  tag_ids?: string[];
  author?: string;
  is_published?: boolean;
  published_at?: string;
}

export interface BuildLogItem {
  id: string;
  season_id?: string | null;
  title: string;
  body?: string | null;
  photo_url?: string | null;
  milestone_date?: string | null;
  tags?: string[];
  tag_ids?: string[];
  display_order?: number;
  is_public?: boolean;
}

export interface EventItem {
  id: string;
  title: string;
  event_type?: string;
  event_date: string;
  location?: string | null;
  description?: string | null;
  tag_ids?: string[];
  is_public?: boolean;
}

export interface MatchResult {
  id: string;
  event_label?: string;
  match_number?: string | number;
  our_alliance?: string;
  red_score?: number;
  blue_score?: number;
  result?: string;
  rp?: number;
  notes?: string;
}

export interface AlumniItem {
  id: string;
  name: string;
  grad_year?: string | number;
  current_position?: string;
  blurb?: string;
  linkedin_url?: string;
  photo_url?: string;
}

export interface OutreachItem {
  id: string;
  title: string;
  event_date?: string;
  type?: string;
  hours?: number;
  people_reached?: number;
  description?: string;
  photo_urls?: string[];
  is_public?: boolean;
  season_id?: string | null;
}

export interface SiteSetting {
  id: string;
  value: Record<string, any>;
}

export interface PublicContent {
  seasons: Season[];
  members: Member[];
  robot_specs: RobotSpec[];
  subsystems: Subsystem[];
  programs: Program[];
  tags: Tag[];
  site: SiteSetting[];
  awards: Award[];
  sponsors: any[];
  gallery: GalleryItem[];
  outreach: OutreachItem[];
  journal: JournalPost[];
  match_results: MatchResult[];
  build_log: BuildLogItem[];
  alumni: AlumniItem[];
  events: EventItem[];
}

export const fallbackContent = seedPublic as unknown as PublicContent;

export function settingValue<T = Record<string, any>>(content: PublicContent, id: string): T {
  return (content.site.find((row) => row.id === id)?.value ?? {}) as T;
}
