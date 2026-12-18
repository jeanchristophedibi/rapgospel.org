export const AUTH_COOKIE_NAME = "rg_session";
export const BACKEND_AUTH_COOKIE_NAME = "rg_backend_token";

export type ArtistProfile = {
  status: string;
  is_artist: boolean;
  is_beatmaker: boolean;
  is_event_organizer: boolean;
  manages_panel: boolean;
};

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  username: string;
  address: string;
  country: string;
  city: string;
  can_manage_artist_panel: boolean;
  artist_profile: ArtistProfile | null;
};

type RawArtistProfile = Partial<ArtistProfile> | null | undefined;
type RawSessionUser = {
  id: string | number;
  email: string;
  name: string;
  role: string;
  username?: string | null;
  address?: string | null;
  country?: string | null;
  city?: string | null;
  can_manage_artist_panel?: boolean | null;
  artist_profile?: RawArtistProfile;
};

export function normalizeArtistProfile(profile: RawArtistProfile): ArtistProfile | null {
  if (!profile || typeof profile !== "object") {
    return null;
  }

  return {
    status: typeof profile.status === "string" ? profile.status : "",
    is_artist: profile.is_artist === true,
    is_beatmaker: profile.is_beatmaker === true,
    is_event_organizer: profile.is_event_organizer === true,
    manages_panel: profile.manages_panel === true,
  };
}

export function normalizeSessionUser(user: RawSessionUser): SessionUser {
  return {
    id: String(user.id),
    email: user.email,
    name: user.name,
    role: user.role,
    username: user.username ?? "",
    address: user.address ?? "",
    country: user.country ?? "",
    city: user.city ?? "",
    can_manage_artist_panel: user.role === "admin" || user.can_manage_artist_panel === true,
    artist_profile: normalizeArtistProfile(user.artist_profile),
  };
}

export function canManageArtistPanel(user: Pick<SessionUser, "role" | "can_manage_artist_panel">): boolean {
  return user.role === "admin" || user.can_manage_artist_panel;
}

export function createSessionToken(user: SessionUser): string {
  return JSON.stringify(user);
}

export function readSessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;
  try {
    const parsed = JSON.parse(token);
    if (typeof parsed === "object" && parsed && "id" in parsed) return parsed as SessionUser;
  } catch {}
  return null;
}
