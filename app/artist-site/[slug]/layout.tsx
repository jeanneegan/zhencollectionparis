import { headers } from "next/headers";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { getArtistBySlug } from "@/app/artists/[slug]/data";
import { resolveArtistProfileForSite } from "@/app/lib/artist-published";
import { ARTIST_SITE_SUBDOMAIN_TO_SLUG } from "@/app/lib/artist-site-host";
import { getArtistSiteLinkPrefix } from "@/app/lib/artist-site-routes";
import { ArtistSiteLayoutClient } from "./artist-site-layout-client";

export const dynamic = "force-dynamic";

type LayoutProps = {
  children: ReactNode;
  params: Promise<{ slug: string }>;
};

const enabledSlugs = new Set(Object.values(ARTIST_SITE_SUBDOMAIN_TO_SLUG));

export function generateStaticParams() {
  return [...enabledSlugs].map((slug) => ({ slug }));
}

export default async function ArtistSiteLayout({ children, params }: LayoutProps) {
  const { slug } = await params;

  if (!enabledSlugs.has(slug)) {
    notFound();
  }

  const baseline = getArtistBySlug(slug);
  const artist = await resolveArtistProfileForSite(slug, baseline);
  if (!artist) {
    notFound();
  }

  const host = (await headers()).get("host");
  const linkPrefix = getArtistSiteLinkPrefix(slug, host);

  return (
    <ArtistSiteLayoutClient artist={artist} linkPrefix={linkPrefix}>
      {children}
    </ArtistSiteLayoutClient>
  );
}
