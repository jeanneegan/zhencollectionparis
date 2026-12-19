/**
 * Critical shell CSS inlined so the artist site remains usable if
 * `/_next/static/*.css` fails to load (slow network, WebView, blockers).
 * Mirrors the layout intent of ArtistSiteShell; Tailwind still provides full design.
 */
export const ARTIST_SITE_CRITICAL_CSS = `
.as-shell{min-height:100vh;background:#f6f4ef;color:#171717;}
.as-shell a{color:inherit;text-decoration:none;}
.as-mobile-bar{position:fixed;left:0;right:0;top:0;z-index:40;display:flex;align-items:center;justify-content:space-between;background:#ddd9d2;padding:1rem 1.25rem;}
.as-mobile-bar button,.as-aside button{background:none;border:0;padding:0;font:inherit;cursor:pointer;text-transform:uppercase;letter-spacing:0.2em;font-size:11px;color:#404040;}
.as-backdrop{position:fixed;inset:0;z-index:40;background:rgba(23,23,23,0.25);border:0;padding:0;}
.as-aside{position:fixed;inset:0 auto 0 0;z-index:50;display:flex;width:min(100vw,17.5rem);flex-direction:column;background:#ddd9d2;padding:2rem 1.5rem;box-sizing:border-box;transform:translateX(-100%);transition:transform 0.3s ease-out;}
.as-aside.is-open{transform:translateX(0);}
.as-aside nav ul{list-style:none;margin:3rem 0 0;padding:0;}
.as-aside nav li{margin:0;}
.as-aside nav a{display:block;padding:0.5rem 0;font-size:13px;line-height:1.35;color:#262626;}
.as-aside .as-locales{margin-top:auto;display:flex;flex-wrap:wrap;gap:0.25rem 0.75rem;padding-top:2rem;font-size:11px;letter-spacing:0.04em;color:#525252;}
.as-aside .as-locales button.is-active{color:#171717;text-decoration:underline;text-underline-offset:4px;}
.as-main-wrap{display:flex;min-height:100vh;flex-direction:column;}
.as-main-wrap main{flex:1;padding-top:3.25rem;}
@media (min-width:768px){
  .as-mobile-bar,.as-backdrop,.as-aside .as-close{display:none !important;}
  .as-aside{transform:none;}
  .as-main-wrap{padding-left:17.5rem;}
  .as-main-wrap main{padding-top:0;}
}
`.replace(/\s+/g, " ").trim();
