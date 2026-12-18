export type EntityId = string | number;

export type Cover = {
  small: string;
  medium: string;
  large: string;
  cropped_image?: string;
};

export type UserRef = {
  username: string;
  name?: string;
  full_name?: string;
  city?: string;
  country?: string;
  avatar_url: Cover;
};

export type Post = {
  id: EntityId;
  slug: string;
  title: string;
  excerpt: string;
  created_at: string;
  cover_url: Cover;
  category?: { name: string };
  author: UserRef;
};

export type Event = {
  id: EntityId;
  slug: string;
  title: string;
  description: string;
  online: boolean;
  event_start: string;
  venue?: string;
  city?: string;
  cover_url: Cover;
  author: UserRef;
};

export type Release = {
  id: EntityId;
  slug: string;
  title: string;
  cover_url: Cover;
  user: UserRef;
  kind?: string;
  release_date?: string;
};

export type Playlist = {
  id: EntityId;
  slug: string;
  title: string;
  tracks_count: number;
  cover_url: Cover;
  user: UserRef;
};

export type Artist = {
  id: EntityId;
  username: string;
  full_name?: string;
  tracks_count: number;
  followers_count: number;
  is_featured?: boolean;
  avatar_url: Cover;
  bibliography?: string;
  catalog_import_status?: string;
  bio_source_url?: string;
};

export type TrackSource = "hosted" | "external";
export type TrackPlaybackMode = "stream" | "redirect";

export type ExternalTrackLink = {
  platform: string;
  url: string;
  external_id?: string;
  is_primary: boolean;
};

export type Track = {
  id: EntityId;
  slug: string;
  title: string;
  cover_url: Cover;
  user: UserRef;
  audio_url: string;
  source: TrackSource;
  playback_mode: TrackPlaybackMode;
  redirect_url: string;
  external_links: ExternalTrackLink[];
  duration?: number | null;
  release_title?: string;
};

export const appName = "rapgospel.org";
export const displayHero = true;
