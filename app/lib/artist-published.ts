import type { ArtistProfile, LocalizedText } from "@/app/artists/[slug]/data";
import { createZcpPublicSupabaseClient } from "@/app/lib/supabase/public-client";

export type PublishedArtistPayload = {
  artist_id: string;
  slug: string;
  name_zh: string;
  name_display: string;
  bio_zh: string;
  bio_fr: string;
  bio_en: string;
  cv_zh: string;
  cv_fr: string;
  cv_en: string;
  statement_zh: string;
  statement_fr: string;
  statement_en: string;
  public_website_url: string;
  works?: {
    id: string;
    title: string;
    year_text: string;
    dimensions: string;
    medium: string;
    description: string;
    image_url: string;
    for_sale: boolean;
    sort_order: number;
  }[];
};

function pickLocalized(
  zh: string,
  fr: string,
  en: string,
  fallback: LocalizedText,
): LocalizedText {
  return {
    zh: zh.trim() || fallback.zh,
    fr: fr.trim() || fallback.fr,
    en: en.trim() || fallback.en,
  };
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalizePublishedPayload(
  value: Record<string, unknown>,
  slug: string,
  artistId: unknown,
): PublishedArtistPayload {
  const works = Array.isArray(value.works)
    ? value.works
        .filter((work): work is Record<string, unknown> =>
          Boolean(work && typeof work === "object" && !Array.isArray(work)),
        )
        .map((work, index) => ({
          id: text(work.id),
          title: text(work.title),
          year_text: text(work.year_text),
          dimensions: text(work.dimensions),
          medium: text(work.medium),
          description: text(work.description),
          image_url: text(work.image_url),
          for_sale: work.for_sale === true,
          sort_order: typeof work.sort_order === "number" && Number.isFinite(work.sort_order)
            ? work.sort_order
            : index,
        }))
        .filter((work) => work.id || work.title)
        .sort((a, b) => a.sort_order - b.sort_order)
    : [];
  return {
    artist_id: text(value.artist_id) || text(artistId),
    slug,
    name_zh: text(value.name_zh),
    name_display: text(value.name_display),
    bio_zh: text(value.bio_zh),
    bio_fr: text(value.bio_fr),
    bio_en: text(value.bio_en),
    cv_zh: text(value.cv_zh),
    cv_fr: text(value.cv_fr),
    cv_en: text(value.cv_en),
    statement_zh: text(value.statement_zh),
    statement_fr: text(value.statement_fr),
    statement_en: text(value.statement_en),
    public_website_url: text(value.public_website_url),
    works,
  };
}

/**
 * Overlay AC-published public fields onto the static ArtistProfile baseline.
 * Preserves exhibitions, series, media paths, and other ZCP-only design data
 * when the published draft does not replace them.
 */
export function applyPublishedOverlay(
  base: ArtistProfile,
  published: PublishedArtistPayload,
): ArtistProfile {
  if (published.slug && published.slug !== base.slug) {
    return base;
  }

  const nameDisplay = published.name_display.trim();
  const nameZh = published.name_zh.trim();

  const next: ArtistProfile = {
    ...base,
    name: {
      zh: nameZh || base.name.zh,
      fr: nameDisplay || base.name.fr,
      en: nameDisplay || base.name.en,
    },
    tagline: pickLocalized(
      published.bio_zh,
      published.bio_fr,
      published.bio_en,
      base.tagline,
    ),
    artistStatement: pickLocalized(
      published.statement_zh,
      published.statement_fr,
      published.statement_en,
      base.artistStatement,
    ),
    contact: {
      ...base.contact,
      website:
        published.public_website_url.trim() || base.contact.website || "",
    },
  };

  // Only rewrite artworks when the published draft actually has works.
  // Empty AC works must not wipe the rich ZCP catalogue.
  const publishedWorks = published.works ?? [];
  if (publishedWorks.length > 0) {
    next.artworks = publishedWorks.map((work, index) => {
      const yearMatch = work.year_text.match(/\d{4}/);
      const year = yearMatch ? Number(yearMatch[0]) : base.artworks[index]?.year ?? 0;
      const existing = base.artworks.find((item) => item.id === work.id);
      const title = work.title.trim();
      return {
        id: work.id || existing?.id || `ac-work-${index + 1}`,
        title: {
          zh: title || existing?.title.zh || "",
          fr: title || existing?.title.fr || "",
          en: title || existing?.title.en || "",
        },
        description: work.description.trim()
          ? {
              zh: work.description,
              fr: work.description,
              en: work.description,
            }
          : existing?.description,
        year,
        medium: {
          zh: work.medium || existing?.medium.zh || "",
          fr: work.medium || existing?.medium.fr || "",
          en: work.medium || existing?.medium.en || "",
        },
        dimensions: work.dimensions || existing?.dimensions || "",
        image: work.image_url || existing?.image,
        seriesId: existing?.seriesId,
        imageAspect: existing?.imageAspect,
        views: existing?.views,
        layoutPair: existing?.layoutPair,
        displayLayout: existing?.displayLayout,
        viewsLayout: existing?.viewsLayout,
        titleDisplay: existing?.titleDisplay,
        passportImageStyle: existing?.passportImageStyle,
        hideOnPassport: existing?.hideOnPassport,
      };
    });
  }

  return next;
}

export async function fetchPublishedPayloadBySlug(
  slug: string,
): Promise<PublishedArtistPayload | null> {
  const supabase = createZcpPublicSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("artist_site_publications")
    .select("artist_id, slug, public_payload, published_at")
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) return null;

  const payload: unknown = data.public_payload;
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;
  const fields = payload as Record<string, unknown>;
  if (text(fields.slug) && text(fields.slug) !== slug) return null;
  return normalizePublishedPayload(fields, slug, data.artist_id);
}

export async function resolveArtistProfileForSite(
  slug: string,
  baseline: ArtistProfile | null,
): Promise<ArtistProfile | null> {
  if (!baseline) return null;
  const published = await fetchPublishedPayloadBySlug(slug);
  if (!published) return baseline;
  return applyPublishedOverlay(baseline, published);
}
