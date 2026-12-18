import type { TStop } from "./TStop";
import type { TTourFlatPage } from "./TTourFlatPage";
import type { TTravelMode } from "./TTravelMode";

export type { TTourFlatPage };

export type TVoiceOver = {
  id: number;
  filename: string;
  language: string;
  source_url: string;
};

export type TTourMedium = {
  // Describes the image for screen readers; empty for decorative images.
  alt_text?: string | null;
  // Plays from here; set only for audio media.
  audio?: string;
  // The recording's WebVTT transcript, when the API knows it.
  transcript?: string;
  // IIIF manifest; an audio transcript is looked up here when not given.
  manifest?: string;
  decorative?: boolean;
  caption: string;
  desktop_width: number;
  embed: string | undefined;
  // Not sent for media from Open Geographies.
  filename: string | undefined;
  // A number for OpenTour media, the uuid for media from Open Geographies.
  // Links use it when there is no filename (see mediumLinkKey).
  id?: number | string | null;
  files: {
    lqip: string;
    mobile: string;
    tablet: string;
    desktop: string;
    original: string;
  };
  // Inline data URI of the lqip image; only sent for a gallery's first medium.
  lqip_data?: string;
  lqip_width: number | undefined;
  mobile_width: number;
  original_image: string;
  position: number;
  provider: string | undefined;
  tablet_width: undefined;
  title: string;
  video: string | undefined;
};

export type TTourStop = TStop & {
  next: { id: number; slug: string; title: string } | undefined;
  position: number;
  previous: { id: number; slug: string; title: string } | undefined;
};

export type TMapOverlay = {
  east: number;
  image_url: string;
  north: number;
  south: number;
  west: number;
  // Degrees clockwise about the center of the north/south/east/west box.
  rotation?: number | null;
};

export type TTour = {
  blank_map: boolean;
  bounds: {
    south: number;
    north: number;
    east: number;
    west: number;
    centerLat: number;
    centerLng: number;
  };
  default_lng: string;
  description: string;
  flat_pages: TTourFlatPage[];
  icon_color: string;
  is_geo: boolean;
  link_address: string | undefined;
  link_text: string | undefined;
  map_icon?: string;
  map_overlay: TMapOverlay | undefined;
  map_type: "satellite" | "road" | "hybrid";
  media: TTourMedium[];
  mode: TTravelMode;
  modes: TTravelMode[];
  published: boolean;
  read_duration: string | undefined;
  restrict_bounds: boolean;
  restrict_bounds_to_overlay: boolean;
  sanitized_description: string;
  splash: {
    title: string;
    caption: string;
    url: string;
  };
  slug: string;
  slugs: string[];
  stop_count: number;
  stops: TTourStop[];
  tenant: string;
  title: string;
  theme: { id: number; title: string };
  travel_duration: string | undefined;
  type: "tour";
  use_directions: boolean;
  voice_overs: TVoiceOver[];
};
