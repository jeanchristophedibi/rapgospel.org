export type EntityId = string | number;

export type Cover = {
  small: string;
  medium: string;
  large: string;
};

export type UserRef = {
  username: string;
  name?: string;
  full_name?: string;
};

export type TrackSource = "hosted" | "external";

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
  redirect_url: string;
  external_links: ExternalTrackLink[];
  duration?: number | null;
  release_title?: string;
};
