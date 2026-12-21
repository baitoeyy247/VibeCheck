export const eventStatuses = ["upcoming", "full", "closed", "past"] as const;

export type EventStatus = (typeof eventStatuses)[number];

export const eventCategories = ["live", "concert", "workshop", "community"] as const;

export type EventCategory = (typeof eventCategories)[number];

export type Event = {
  id: number;
  slug: string;
  category: EventCategory;
  title_th: string;
  title_en: string;
  excerpt_th: string;
  excerpt_en: string;
  description_th: string;
  description_en: string;
  cover_image: string;
  start_at: string;
  end_at: string;
  location_th: string;
  location_en: string;
  map_url: string;
  capacity: number;
  registered_count: number;
  registration_close_at: string;
  status: EventStatus;
  is_featured: boolean;
};
