// Mock of the current catalogue (hub demo seeders + track list in note.txt), used while the hub API is down.
// shortcut: static data, replace by the API fetches of the previous home page once hub.rapgospel.org answers.
export const mockTracks = [
  { slug: "hymne-rap-gospel", title: "Hymne Rap Gospel", artist: "Rap Gospel" },
  { slug: "street-psalms", title: "YA PAS FORT DEDANS", artist: "Golden 2KSI" },
  { slug: "kingdom-frequency", title: "Assurance", artist: "Mschimea feat Kanael" },
  { slug: "faith-over-fear", title: "MISSIONNAIRE", artist: "Doxa ft Atamar" },
  { slug: "lumiere-dans-la-rue", title: "DAV la melo", artist: "Holydav" },
  { slug: "praise-from-accra", title: "2 MINUTES EST DISPONIBLE", artist: "Othaka" },
  { slug: "ma-redemption", title: "On se lève", artist: "Divine Troupe" },
  { slug: "pulpit-to-the-streets", title: "HEIWA", artist: "SEISHIN" },
];

export const mockArtists = ["Golden 2KSI", "Mschimea", "Kanael", "Doxa", "Atamar", "Holydav", "Othaka", "Divine Troupe", "SEISHIN"];

export const mockEvent = {
  slug: "rf6-abidjan-session",
  title: "RF6 Republic Festival Abidjan",
  city: "Abidjan",
  venue: "Palais de la Culture",
  description: "Festival gospel urbain avec panels, networking et concert autour de la jeunesse, de la foi et de la culture.",
  highlights: ["Panels", "Networking", "Concert"],
  ticket: "Pass Standard · 15 USD",
};

export const mockPlaylists = [
  { title: "RapGospel Starter Playlist", description: "Entre gospel urbain, foi et culture." },
  { title: "Republic Festival RF6 Selection", description: "L'univers Republic Festival, couleur gospel urbaine d'Abidjan." },
  { title: "Rap Gospel Hymne A", description: "Hymne par défaut de la plateforme." },
  { title: "Rap Gospel Hymne B", description: "Second hymne pour les écoutes." },
];
