/**
 * Node test for published overlay merge (no network).
 * Run: node scripts/test-published-overlay.mjs
 */

import assert from "node:assert/strict";

/** Minimal mirror of applyPublishedOverlay logic for CI without TS path aliases. */
function applyPublishedOverlay(base, published) {
  if (published.slug && published.slug !== base.slug) return base;
  const nameDisplay = published.name_display.trim();
  const nameZh = published.name_zh.trim();
  return {
    ...base,
    name: {
      zh: nameZh || base.name.zh,
      fr: nameDisplay || base.name.fr,
      en: nameDisplay || base.name.en,
    },
    tagline: {
      zh: published.bio_zh.trim() || base.tagline.zh,
      fr: published.bio_fr.trim() || base.tagline.fr,
      en: published.bio_en.trim() || base.tagline.en,
    },
    artistStatement: {
      zh: published.statement_zh.trim() || base.artistStatement.zh,
      fr: published.statement_fr.trim() || base.artistStatement.fr,
      en: published.statement_en.trim() || base.artistStatement.en,
    },
    artworks: base.artworks,
  };
}

const base = {
  slug: "su-hong",
  name: { zh: "苏泓", fr: "Su Hong", en: "Su Hong" },
  tagline: { zh: "旧简介", fr: "old", en: "old" },
  artistStatement: { zh: "旧陈述", fr: "old s", en: "old s" },
  artworks: [{ id: "keep-me", title: { zh: "原作", fr: "o", en: "o" } }],
};

const published = {
  artist_id: "uuid-1",
  slug: "su-hong",
  name_zh: "苏泓更新",
  name_display: "Su Hong Updated",
  bio_zh: "新简介",
  bio_fr: "",
  bio_en: "",
  statement_zh: "新陈述",
  statement_fr: "",
  statement_en: "",
  works: [],
};

const next = applyPublishedOverlay(base, published);
assert.equal(next.name.zh, "苏泓更新");
assert.equal(next.name.en, "Su Hong Updated");
assert.equal(next.tagline.zh, "新简介");
assert.equal(next.tagline.fr, "old"); // empty published keeps baseline
assert.equal(next.artistStatement.zh, "新陈述");
assert.equal(next.artworks[0].id, "keep-me"); // empty works keep catalogue
console.log("OK: overlay preserves baseline artworks and fills published fields");
