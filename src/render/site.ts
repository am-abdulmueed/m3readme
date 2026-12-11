import { projectList, projectView, socialLabel, SITE_URL } from "./blocks";
import { postSlug } from "./blog";
import { FONT } from "./fontdata";
import { esc } from "./kit";
import { palette } from "./palette";
import { analyticsSnippet, cleanDomain, cleanEmail, cleanHttps, siteOf, siteText, type SiteText } from "./sitetext";
import type { BlockId, Config, Data, Icons, Palette, Post, Repo, SiteConfig } from "./types";

export { analyticsDashboard, analyticsSnippet, cleanDomain, cleanEmail, cleanHttps, SITE_TEMPLATES, siteDefaults, siteOf, siteText, stripRisky } from "./sitetext";

interface Ctx {
  c: Config;
  d: Data;
  s: SiteConfig;
  t: SiteText;
  icons: Icons;
  base: string;
  name: string;
  posts: Post[];
  /** The file name of the in-site page of every post, in the same order as posts. */
  postFiles: string[];
}

type Page = "index" | "about" | "projects" | "blog" | "contact";

// Helpers
function link(u: string) {
  try {
    const url = new URL(u, "https://example.invalid/");
    if (url.protocol === "https:" || url.protocol === "http:" || url.protocol === "mailto:") return esc(u);
  } catch {}
  return "#";
}

function buttonHref(c: Config, url: string) {
  return url || `https://github.com/${c.login}?tab=repositories`;
}

function ico(icons: Icons, name: string, size = 20) {
  if (name.startsWith("brand:")) {
    const b = icons.brand[name.slice(6)];
    return b ? `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${b.d}"/></svg>` : "";
  }
  const d = icons.symbol[name];
  return d ? `<svg class="ico" width="${size}" height="${size}" viewBox="0 -960 960 960" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>` : "";
}

function baseUrl(c: Config, s: SiteConfig) {
  const domain = cleanDomain(s.domain);
  return domain ? `https://${domain}/` : `https://${c.login.toLowerCase()}.github.io/`;
}

function fmtDate(iso: string) {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00Z");
  if (Number.isNaN(d.getTime())) return esc(iso);
  try {
    return esc(new Intl.DateTimeFormat("en", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(d));
  } catch {
    return esc(iso);
  }
}

function number(n: number) {
  return new Intl.NumberFormat("en").format(n);
}

function vars(p: Palette) {
  return (
    `--p:${p.primary};--op:${p.onPrimary};--pc:${p.primaryContainer};--opc:${p.onPrimaryContainer};` +
    `--sc:${p.secondaryContainer};--osc:${p.onSecondaryContainer};--tc:${p.tertiaryContainer};--otc:${p.onTertiaryContainer};` +
    `--bg:${p.surface};--s1:${p.surfaceContainerLow};--s2:${p.surfaceContainer};--s3:${p.surfaceContainerHigh};--s4:${p.surfaceContainerHighest};` +
    `--on:${p.onSurface};--onv:${p.onSurfaceVariant};--ol:${p.outline};--olv:${p.outlineVariant}`
  );
}

// Style
const BASE_CSS = `
*{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
:root{--r:28px;--r-lg:20px;--r-md:14px;--w:1040px;--ease:cubic-bezier(.2,0,0,1)}
body{margin:0;background:var(--bg);color:var(--on);font-family:G,"Google Sans","Segoe UI",Roboto,system-ui,sans-serif;font-variation-settings:"ROND" 100;font-size:16px;line-height:1.6;-webkit-font-smoothing:antialiased;transition:background-color .5s var(--ease),color .5s var(--ease)}
a{color:var(--p);text-underline-offset:3px}
img,svg{max-width:100%}
h1,h2,h3{line-height:1.2;margin:0 0 .5em}
h1{font-size:clamp(2rem,5vw,3.4rem);font-weight:750;letter-spacing:-.02em}
h2{font-size:1.5rem;font-weight:700;letter-spacing:-.01em}
h3{font-size:1.1rem;font-weight:650}
p{margin:0 0 1em}
.skip{position:absolute;inset-inline-start:16px;top:-70px;background:var(--p);color:var(--op);padding:10px 18px;border-radius:999px;z-index:10;font-size:13px;font-weight:600}
.skip:focus{top:12px}
.wrap{width:100%;max-width:var(--w);margin:0 auto;padding:0 24px}
header.top{position:sticky;top:0;z-index:5;background:color-mix(in srgb,var(--bg) 82%,transparent);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border-bottom:1px solid var(--olv)}
header.top .wrap{position:relative;display:flex;align-items:center;gap:12px;min-height:68px}
.brand{font-weight:650;font-size:19px;letter-spacing:-.01em;text-decoration:none;color:var(--on);margin-inline-end:auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tools{display:flex;align-items:center;gap:8px;flex:none}
.theme{border:0;background:var(--s3);color:var(--onv);width:44px;height:44px;border-radius:50%;cursor:pointer;display:grid;place-items:center;transition:background-color .25s var(--ease)}
.theme:hover{background:var(--s4)}
.menu-btn{border:0;background:var(--s3);color:var(--onv);width:44px;height:44px;border-radius:50%;cursor:pointer;display:flex;flex-direction:column;justify-content:center;align-items:center;transition:background-color .25s var(--ease)}
.menu-btn:hover{background:var(--s4)}
.menu-btn i{display:block;width:18px;height:2px;border-radius:2px;background:currentColor;margin:2px 0;transition:transform .3s var(--ease),opacity .2s var(--ease)}
.menu-btn[aria-expanded=true] i:nth-child(1){transform:translateY(6px) rotate(45deg)}
.menu-btn[aria-expanded=true] i:nth-child(2){opacity:0}
.menu-btn[aria-expanded=true] i:nth-child(3){transform:translateY(-6px) rotate(-45deg)}
nav.menu{position:absolute;top:calc(100% + 4px);inset-inline-end:0;display:none;flex-direction:column;gap:2px;min-width:210px;background:var(--s2);border:1px solid var(--olv);border-radius:var(--r-md);padding:8px;box-shadow:0 18px 44px -14px rgba(0,0,0,.4)}
nav.menu.open{display:flex}
nav.menu a{padding:12px 16px;border-radius:10px;text-decoration:none;color:var(--onv);font-weight:550;font-size:15px;transition:background-color .25s var(--ease)}
nav.menu a:hover{background:color-mix(in srgb,var(--on) 8%,transparent)}
nav.menu a[aria-current=page]{background:var(--sc);color:var(--osc)}
main{padding:40px 0 64px}
section{margin:0 0 44px}
.hero{display:flex;gap:36px;align-items:center;flex-wrap:wrap;margin-bottom:44px}
.hero .txt{flex:1 1 320px;min-width:0}
.hero .greet{color:var(--onv);font-size:1.15rem;margin:0}
.hero .sub{font-size:1.2rem;color:var(--onv);max-width:34em}
.avatar{width:min(220px,50vw);aspect-ratio:1;object-fit:cover;background:var(--pc);border-radius:36% 64% 58% 42%/40% 45% 55% 60%;border:6px solid var(--pc)}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}
.chip{display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:999px;background:var(--sc);color:var(--osc);font-weight:550;font-size:.95rem;text-decoration:none}
.chip .ico{color:var(--p)}
.btns{display:flex;flex-wrap:wrap;gap:10px;margin:20px 0}
.btn{display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:12px 24px;border-radius:999px;font:inherit;font-weight:650;text-decoration:none;border:0;cursor:pointer;background:var(--sc);color:var(--osc);transition:filter .2s var(--ease),transform .2s var(--ease)}
.btn.filled{background:var(--p);color:var(--op)}
.btn:hover{filter:brightness(1.06);transform:translateY(-1px)}
.soc{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 0}
.soc a{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:var(--sc);color:var(--osc);transition:transform .25s var(--ease)}
.soc a:hover{transform:scale(1.1) rotate(-6deg)}
.card{background:var(--s2);border-radius:var(--r);padding:28px}
.grid{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}
.list{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.list li{display:flex;align-items:center;gap:14px;background:var(--s3);border-radius:var(--r-md);padding:14px 18px}
.list .ico{color:var(--p);flex:none}
.group{margin:0 0 18px}
.group h3{font-size:.8rem;text-transform:uppercase;letter-spacing:.1em;color:var(--onv)}
.proj{display:flex;flex-direction:column;gap:8px;text-decoration:none;color:var(--on);background:var(--s3);border-radius:var(--r);padding:24px;transition:transform .25s var(--ease),background .25s var(--ease);min-height:170px}
.proj:hover{transform:translateY(-3px);background:var(--s4)}
.proj .pi{width:48px;height:48px;border-radius:16px;background:var(--pc);color:var(--opc);display:grid;place-items:center}
.proj h3{margin:6px 0 0}
.proj p{color:var(--onv);margin:0;flex:1}
.meta{display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:.85rem;color:var(--onv)}
.tag{padding:4px 12px;border-radius:999px;background:var(--sc);color:var(--osc);font-weight:600;font-size:.8rem}
.stats{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))}
.stat{background:var(--s3);border-radius:var(--r-lg);padding:20px}
.stat b{display:block;font-size:1.9rem;line-height:1.1}
.stat span{color:var(--onv);font-size:.9rem}
.bar{display:flex;gap:3px;height:14px;border-radius:7px;overflow:hidden;margin:14px 0 8px}
.bar i{display:block;height:100%}
.legend{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:.88rem;color:var(--onv)}
.legend s{display:inline-block;width:10px;height:10px;border-radius:50%;margin-inline-end:6px;text-decoration:none}
.posts{display:grid;gap:14px}
.post{display:block;text-decoration:none;color:var(--on);background:var(--s3);border-radius:var(--r-lg);padding:20px 22px;transition:background .25s var(--ease)}
.post:hover{background:var(--s4)}
.post time{color:var(--onv);font-size:.85rem}
.post h3{margin:.2em 0}
.post p{color:var(--onv);margin:0}
.empty{color:var(--onv);padding:20px;border:1px dashed var(--ol);border-radius:var(--r-lg)}
.article{max-width:760px}
.crumb{margin:0 0 20px}
.crumb .btn{background:var(--s3);color:var(--onv);min-height:40px;padding:8px 18px;font-size:.95rem}
.prose{margin:26px 0 0;font-size:1.05rem}
.prose>:first-child{margin-top:0}
.prose h1{font-size:1.9rem;margin:1.6em 0 .5em}
.prose h2{font-size:1.4rem;margin:1.7em 0 .6em}
.prose h3{font-size:1.15rem;margin:1.5em 0 .5em}
.prose p{margin:0 0 1.15em}
.prose img{display:block;height:auto;border-radius:var(--r-md);margin:1.4em auto}
.prose figure{margin:1.5em 0}
.prose figcaption{color:var(--onv);font-size:.9rem;text-align:center;margin-top:.5em}
.prose ul,.prose ol{padding-inline-start:1.5em;margin:0 0 1.15em}
.prose li{margin:.35em 0}
.prose blockquote{margin:1.5em 0;padding:10px 20px;border-inline-start:4px solid var(--p);background:var(--s2);border-radius:0 var(--r-md) var(--r-md) 0;color:var(--onv)}
.prose blockquote p:last-child{margin:0}
.prose code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.9em;background:var(--s3);border-radius:6px;padding:.15em .4em}
.prose pre{background:var(--s3);border:1px solid var(--olv);border-radius:var(--r-md);padding:16px;overflow:auto;line-height:1.55;margin:0 0 1.15em}
.prose pre code{background:none;padding:0;font-size:.9rem}
.prose hr{border:0;border-top:1px solid var(--olv);margin:2em 0}
.prose table{display:block;width:100%;overflow-x:auto;border-collapse:collapse;margin:1.5em 0;font-size:.95rem}
.prose th,.prose td{border:1px solid var(--olv);padding:8px 12px;text-align:start}
.prose th{background:var(--s2)}
form.form{display:grid;gap:14px;max-width:560px}
.form label{display:grid;gap:6px;font-weight:600}
.form input,.form textarea{font:inherit;font-variation-settings:inherit;color:var(--on);background:var(--s1);border:1px solid var(--ol);border-radius:var(--r-md);padding:12px 14px;transition:border-color .2s var(--ease),box-shadow .2s var(--ease)}
.form input:focus,.form textarea:focus{outline:0;border-color:var(--p);box-shadow:inset 0 0 0 2px var(--p)}
.hp{position:absolute;left:-9999px;opacity:0;height:0;overflow:hidden}
footer{border-top:1px solid var(--olv);padding:28px 0;color:var(--onv);font-size:.9rem}
footer .wrap{display:flex;flex-direction:column;gap:4px}
footer a{color:inherit}
.readme{text-align:center}
.readme img{border-radius:0}
main{counter-reset:s}
section.num{counter-increment:s}
section.num>h2{display:flex;align-items:center;gap:.6em;flex-wrap:wrap}
section.num>h2::before{content:counter(s,decimal-leading-zero);flex:none;display:inline-flex;align-items:center;justify-content:center;font-size:.72rem;font-weight:700;letter-spacing:.08em;color:var(--op);background:var(--p);min-width:2.3em;height:2.3em;border-radius:999px}
section.hero.num>.txt::before{content:counter(s,decimal-leading-zero);display:inline-flex;align-items:center;justify-content:center;font-size:.78rem;font-weight:700;letter-spacing:.08em;color:var(--op);background:var(--p);min-width:2.6em;height:2.6em;border-radius:999px;margin:0 0 14px}
header.top{transition:transform .35s var(--ease),background-color .35s var(--ease)}
@media (max-width:720px){
header.top.hide{transform:translateY(-104%)}
.wrap{padding:0 18px}
.hero{flex-direction:column-reverse;text-align:center;align-items:center;gap:22px;margin-bottom:36px}
.hero .txt{flex:1 1 auto;width:100%}
.hero .sub{max-width:none;margin-inline:auto}
.chips,.btns,.soc{justify-content:center}
.avatar{margin-inline:auto}
main{padding:24px 0 48px}
section{margin:0 0 36px}
header.top .wrap{min-height:64px}
footer .wrap{align-items:center;text-align:center}
}
@media print{header.top,footer,.skip{display:none!important}body{background:#fff}main{padding:0}}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
`;

const TEMPLATE_CSS: Record<string, string> = {
  material: ``,
  classic: `body{--r:20px;--w:960px}.avatar{border-radius:50%}
.bw{display:contents}
.bw .bwd{display:none}
:root[data-theme=dark] .bw .bwl{display:none}
:root[data-theme=dark] .bw .bwd{display:inline-block}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]) .bw .bwl{display:none}:root:not([data-theme=light]) .bw .bwd{display:inline-block}}`,
  editorial: `
body{--r:2px;--r-lg:2px;--r-md:2px;--w:880px;font-family:Georgia,"Noto Serif","Times New Roman",serif}
h1{font-size:clamp(2.4rem,6vw,3.8rem);font-weight:700;letter-spacing:-.01em}
h2{font-size:1.55rem;padding-bottom:.35em;border-bottom:2px solid var(--on)}
.hero{display:block;padding-bottom:32px;border-bottom:1px solid var(--olv)}
.hero .avatar{width:128px;margin-bottom:18px;border-radius:50%;border:0}
.card,.stat,.proj,.post,.list li,.empty{background:none;border:0;border-top:1px solid var(--olv);border-radius:0;padding:22px 0}
.proj:hover,.post:hover{transform:none;background:none}
.proj:hover h3,.post:hover h3{text-decoration:underline}
.btn,.chip,.tag,.theme,.menu-btn,.soc a{border-radius:2px}
.btn{min-height:40px;background:none;color:var(--p);border:1px solid var(--p)}
.btn.filled{background:var(--on);color:var(--bg);border-color:var(--on)}
.chip,.tag{background:none;color:var(--onv);border:1px solid var(--olv)}
.soc a{background:none;color:var(--p)}
`,
  glass: `
body{--r:24px;--r-lg:20px;--r-md:14px;--w:1000px;background:linear-gradient(160deg,color-mix(in srgb,var(--p) 18%,transparent),transparent 45%),var(--bg);background-attachment:fixed}
header.top{background:color-mix(in srgb,var(--bg) 55%,transparent);border-bottom:1px solid color-mix(in srgb,var(--on) 12%,transparent)}
.card,.stat,.proj,.post,.list li,.empty{background:color-mix(in srgb,var(--s1) 55%,transparent);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid color-mix(in srgb,var(--on) 14%,transparent);box-shadow:0 22px 52px -32px color-mix(in srgb,var(--on) 65%,transparent)}
.proj:hover,.post:hover{transform:translateY(-3px);background:color-mix(in srgb,var(--s1) 76%,transparent)}
.btn{background:color-mix(in srgb,var(--p) 20%,transparent);color:var(--on);border:1px solid color-mix(in srgb,var(--p) 42%,transparent);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.btn.filled{background:var(--p);color:var(--op)}
.chip,.tag,.soc a{background:color-mix(in srgb,var(--on) 8%,transparent);color:var(--on);border:1px solid color-mix(in srgb,var(--on) 14%,transparent)}
.avatar{border-radius:50%;border:4px solid color-mix(in srgb,var(--on) 20%,transparent);box-shadow:0 22px 50px -24px color-mix(in srgb,var(--p) 80%,transparent)}
`,
  soft: `
body{--r:36px;--r-lg:30px;--r-md:22px;--w:960px;background:linear-gradient(170deg,color-mix(in srgb,var(--p) 12%,var(--bg)),var(--bg) 42%);background-attachment:fixed}
h1{font-weight:750}
.card,.stat,.proj,.post,.list li,.empty{background:color-mix(in srgb,var(--p) 8%,var(--s1));border:0;box-shadow:0 20px 46px -34px color-mix(in srgb,var(--p) 65%,transparent)}
.proj:hover,.post:hover{transform:translateY(-4px);border-radius:44px}
.btn,.chip,.tag,.soc a,.theme,.menu-btn{border-radius:999px}
.btn{background:color-mix(in srgb,var(--p) 14%,transparent);color:var(--p)}
.btn.filled{background:var(--p);color:var(--op)}
.chip,.tag{background:color-mix(in srgb,var(--p) 14%,transparent);color:var(--p)}
.soc a{background:color-mix(in srgb,var(--p) 12%,transparent);color:var(--p)}
.avatar{border-radius:46% 54% 52% 48%/48% 46% 54% 52%;border:5px solid color-mix(in srgb,var(--p) 28%,transparent)}
`,
  neon: `
body{--r:6px;--r-lg:8px;--r-md:6px;--w:1000px;background:radial-gradient(1100px 560px at 10% -12%,color-mix(in srgb,var(--p) 24%,transparent),transparent 70%),var(--bg);background-attachment:fixed}
header.top{border-bottom:1px solid color-mix(in srgb,var(--p) 38%,transparent);background:color-mix(in srgb,var(--bg) 74%,transparent)}
h1,h2,h3{font-weight:800;letter-spacing:-.03em}
h1{text-shadow:0 0 30px color-mix(in srgb,var(--p) 50%,transparent)}
.card,.stat,.proj,.post,.list li,.empty{background:color-mix(in srgb,var(--p) 7%,var(--s1));border:1px solid color-mix(in srgb,var(--p) 32%,transparent);box-shadow:0 12px 40px -20px color-mix(in srgb,var(--p) 60%,transparent)}
.proj:hover,.post:hover{border-color:var(--p);box-shadow:0 0 34px -8px color-mix(in srgb,var(--p) 70%,transparent);transform:translateY(-3px)}
.btn,.chip,.tag,.soc a,.theme,.menu-btn{border-radius:6px}
.btn{background:color-mix(in srgb,var(--p) 16%,transparent);color:var(--p);border:1px solid var(--p)}
.btn.filled{background:var(--p);color:var(--op);box-shadow:0 0 26px -6px color-mix(in srgb,var(--p) 75%,transparent)}
.chip,.tag{background:color-mix(in srgb,var(--p) 14%,transparent);color:var(--p);border:1px solid color-mix(in srgb,var(--p) 40%,transparent)}
.soc a{background:color-mix(in srgb,var(--p) 14%,transparent);color:var(--p)}
.avatar{border-radius:26px;border:2px solid var(--p);box-shadow:0 0 44px -12px color-mix(in srgb,var(--p) 75%,transparent)}
`,
  minimal: `
body{--r:0px;--w:700px;font-family:Georgia,"Noto Serif","Times New Roman",serif}
header.top{position:static;backdrop-filter:none;background:none;border:0}
nav a{border-radius:0;padding:4px 10px;background:none!important;color:var(--onv)}
nav a[aria-current=page]{color:var(--p);text-decoration:underline;font-weight:700}
.theme{background:none}
.card,.stat,.proj,.post,.list li,.empty{background:none;border:0;border-bottom:1px solid var(--olv);border-radius:0;padding-inline:0}
.proj:hover,.post:hover{background:none;transform:none}
.proj:hover h3,.post:hover h3{text-decoration:underline}
.avatar{border-radius:50%;width:132px;height:132px;aspect-ratio:1;object-fit:cover;border:6px solid var(--pc)}
.btn,.chip,.tag{border-radius:0}
.btn.filled{background:none;color:var(--p);border:1px solid var(--p)}
.soc a{border-radius:0;background:none}
h1{font-size:2.4rem}
`,
  terminal: `
body{--r:4px;--w:900px;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;font-size:15px}
h1,h2,h3{font-weight:700;letter-spacing:0}
h2::before{content:"## ";color:var(--p)}
h1::before{content:"> ";color:var(--p)}
.card,.stat,.proj,.post,.list li,.empty,.avatar,.btn,.chip,.tag,.soc a,.theme{border-radius:4px}
.card,.stat,.proj,.post,.list li{background:var(--s1);border:1px solid var(--olv)}
.proj:hover,.post:hover{border-color:var(--p);transform:none;background:var(--s1)}
.avatar{border:2px solid var(--p);width:150px}
nav a{border-radius:4px}
nav a::before{content:"./";opacity:.55}
header.top .brand::before{content:"$ ";color:var(--p)}
`,
};

const THEME_SCRIPT = `(function(){var r=document.documentElement;try{var s=localStorage.getItem("m3-theme");if(s)r.setAttribute("data-theme",s)}catch(e){}
function nav(){return document.getElementById("nav")}
function btn(){return document.querySelector("[data-toggle-menu]")}
function shut(){var n=nav(),b=btn();if(n)n.classList.remove("open");if(b)b.setAttribute("aria-expanded","false")}
document.addEventListener("click",function(e){var t=e.target;
var tm=t.closest&&t.closest("[data-toggle-theme]");
if(tm){var dark=r.getAttribute("data-theme")?r.getAttribute("data-theme")==="dark":matchMedia("(prefers-color-scheme: dark)").matches;var n=dark?"light":"dark";r.setAttribute("data-theme",n);try{localStorage.setItem("m3-theme",n)}catch(e){}return}
var mb=t.closest&&t.closest("[data-toggle-menu]");
if(mb){var n1=nav();if(n1){var o=n1.classList.toggle("open");mb.setAttribute("aria-expanded",o?"true":"false")}return}
if(t.closest&&t.closest("nav.menu a")){shut();return}
var n2=nav();if(n2&&n2.classList.contains("open")&&!n2.contains(t))shut()});
document.addEventListener("keydown",function(e){if(e.key==="Escape")shut()});
function ready(){var h=document.querySelector("header.top"),p=0;if(h){window.addEventListener("scroll",function(){var y=window.scrollY||0;if(y<90){h.classList.remove("hide")}else if(y>p+4){h.classList.add("hide")}else if(y<p-4){h.classList.remove("hide")}p=y},{passive:true})}}
if(document.readyState!=="loading")ready();else document.addEventListener("DOMContentLoaded",ready)})();`;

function css(c: Config, s: SiteConfig) {
  const light = palette(c.seed, c.scheme, false);
  const dark = palette(c.seed, c.scheme, true);
  const custom = s.customCss.replace(/<\/style/gi, "<\\/style");
  const font = `@font-face{font-family:G;src:url(data:font/woff2;base64,${FONT}) format('woff2');font-weight:400 800;font-display:swap}`;
  return (
    font +
    `:root{${vars(light)};color-scheme:light}` +
    `@media (prefers-color-scheme:dark){:root:not([data-theme=light]){${vars(dark)};color-scheme:dark}}` +
    `:root[data-theme=dark]{${vars(dark)};color-scheme:dark}` +
    `:root[data-theme=light]{${vars(light)};color-scheme:light}` +
    BASE_CSS.replace(/\n/g, "") +
    (TEMPLATE_CSS[s.template] ?? "").replace(/\n/g, "") +
    custom
  );
}

// Layout
function pagesOn(s: SiteConfig): Page[] {
  const out: Page[] = ["index"];
  if (s.pages.about) out.push("about");
  if (s.pages.projects) out.push("projects");
  if (s.pages.blog && s.blog.source !== "none") out.push("blog");
  if (s.pages.contact) out.push("contact");
  return out;
}

function fileOf(p: Page) {
  return p === "index" ? "index.html" : `${p}.html`;
}

function pageDescription(x: Ctx, page: Page, fallback: string) {
  const { c, s, t } = x;
  if (s.seo.description) return s.seo.description;
  if (page === "about") return c.about.items.map((i) => i.label).filter(Boolean).slice(0, 4).join(" · ") || fallback;
  if (page === "projects") return `${t.projects} — ${c.login}`;
  if (page === "blog") return t.latestPosts;
  if (page === "contact") return t.contactLead || fallback;
  return fallback;
}

function jsonLd(x: Ctx, page: Page, title: string, description: string, url: string, image: string) {
  const { c, s } = x;
  const sameAs = c.socials.items.map((i) => i.url).filter((u) => /^https?:\/\//i.test(u));
  const person: Record<string, unknown> = {
    "@type": "Person",
    name: x.name,
    url: x.base,
    image,
    sameAs: sameAs.length ? sameAs : undefined,
    jobTitle: c.hero.subtitle || undefined,
  };
  const website: Record<string, unknown> = {
    "@type": "WebSite",
    name: s.seo.title || x.name,
    url: x.base,
    description,
    inLanguage: "en",
    publisher: { "@type": "Person", name: x.name },
  };
  const pageNode: Record<string, unknown> = {
    "@type": page === "index" ? "ProfilePage" : "WebPage",
    name: title,
    description,
    url,
    isPartOf: { "@id": `${x.base}#website` },
    about: { "@id": `${x.base}#person` },
  };
  const graph = [
    { ...person, "@id": `${x.base}#person` },
    { ...website, "@id": `${x.base}#website` },
    pageNode,
  ];
  return `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>`;
}

function layout(x: Ctx, page: Page, title: string, description: string, body: string, rel = fileOf(page)) {
  const { c, s, t } = x;
  const pages = pagesOn(s);
  const nav = pages
    .map((p) => {
      const label = p === "index" ? t.home : t[p];
      return `<a href="${fileOf(p)}"${p === page ? ' aria-current="page"' : ""}>${esc(label)}</a>`;
    })
    .join("");
  const url = x.base + (page === "index" ? "" : rel);
  const image = `https://github.com/${encodeURIComponent(c.login)}.png?size=640`;
  const analytics = analyticsSnippet(s.analytics);
  const baseTitle = s.seo.title || `${x.name} — ${c.login}`;
  const full = page === "index" ? baseTitle : `${title} · ${x.name}`;
  const desc = pageDescription(x, page, description);
  const keywords = s.seo.keywords.trim();
  const twitter = s.seo.twitter.trim();
  const locale = "en_US";
  return `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
${keywords ? `<meta name="keywords" content="${esc(keywords)}">` : ""}
<meta name="author" content="${esc(x.name)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="${palette(c.seed, c.scheme, false).primary}">
<link rel="canonical" href="${esc(url)}">
<link rel="icon" href="${esc(image)}">
<meta property="og:type" content="${page === "index" ? "profile" : "website"}">
<meta property="og:site_name" content="${esc(baseTitle)}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:locale" content="${esc(locale)}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(full)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(image)}">
${twitter ? `<meta name="twitter:site" content="@${esc(twitter)}">
<meta name="twitter:creator" content="@${esc(twitter)}">` : ""}
${jsonLd(x, page, full, desc, url, image)}
<style>${css(c, s)}</style>
<script>${THEME_SCRIPT}</script>
${analytics}
</head>
<body class="t-${s.template}">
<a class="skip" href="#main">${esc(t.skip)}</a>
<header class="top"><div class="wrap">
<a class="brand" href="index.html">${esc(x.name)}</a>
<div class="tools">
<button class="theme" type="button" data-toggle-theme aria-label="${esc(t.theme)}" title="${esc(t.theme)}"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3a9 9 0 1 0 9 9c0-.5 0-.9-.1-1.4A5.5 5.5 0 0 1 13.4 3.1C13 3 12.5 3 12 3z"/></svg></button>
<button class="menu-btn" type="button" data-toggle-menu aria-expanded="false" aria-controls="nav" aria-label="${esc(t.menu)}" title="${esc(t.menu)}"><i></i><i></i><i></i></button>
</div>
<nav class="menu" id="nav" aria-label="Main">${nav}</nav>
</div></header>
<main id="main"><div class="wrap">
${body}
</div></main>
<footer><div class="wrap"><span>© ${new Date().getUTCFullYear()} ${esc(c.login)}</span><a href="${SITE_URL}?from=${encodeURIComponent(c.login)}">${esc(t.builtWith)}</a></div></footer>
</body>
</html>
`;
}

// Sections
function hero(x: Ctx, short = false) {
  const { c, t } = x;
  const chips = c.hero.chips.map((ch) => `<span class="chip">${ico(x.icons, ch.icon, 18)}${esc(ch.label)}</span>`).join("");
  return `<section class="hero num">
<div class="txt">
<p class="greet">${esc(c.hero.greeting)}</p>
<h1>${esc(x.name)}</h1>
${c.hero.subtitle ? `<p class="sub">${esc(c.hero.subtitle)}</p>` : ""}
${chips ? `<div class="chips">${chips}</div>` : ""}
${short ? "" : buttonsHtml(x, true) + socialsHtml(x, true)}
</div>
<img class="avatar" src="https://github.com/${encodeURIComponent(c.login)}.png?size=440" width="220" height="220" alt="${esc(x.name)}" loading="eager" referrerpolicy="no-referrer">
</section>`;
}

function buttonsHtml(x: Ctx, inHero = false) {
  const { c } = x;
  if (inHero && c.hidden.includes("buttons")) return "";
  if (!c.buttons.items.length) return "";
  return `<div class="btns">${c.buttons.items
    .map((b) => `<a class="btn${b.style === "filled" ? " filled" : ""}" href="${link(buttonHref(c, b.url))}" rel="noopener">${ico(x.icons, b.icon, 20)}${esc(b.label)}</a>`)
    .join("")}</div>`;
}

function socialsHtml(x: Ctx, inHero = false) {
  const { c } = x;
  if (inHero && c.hidden.includes("socials")) return "";
  if (!c.socials.items.length) return "";
  return `<div class="soc">${c.socials.items
    .map((it) => `<a href="${link(it.url)}" rel="me noopener" aria-label="${esc(socialLabel(x.icons, it))}" title="${esc(socialLabel(x.icons, it))}">${ico(x.icons, it.icon, 22) || esc(socialLabel(x.icons, it))}</a>`)
    .join("")}</div>`;
}

function aboutHtml(x: Ctx) {
  const { c } = x;
  if (!c.about.items.length) return "";
  return `<section class="num"><h2>${esc(c.about.title)}</h2><ul class="list">${c.about.items.map((i) => `<li>${ico(x.icons, i.icon, 22)}<span>${esc(i.label)}</span></li>`).join("")}</ul></section>`;
}

function stackHtml(x: Ctx) {
  const { c } = x;
  if (!c.stack.groups.length) return "";
  return `<section class="num"><h2>${esc(c.stack.title)}</h2>${c.stack.groups
    .map((g) => `<div class="group">${g.title ? `<h3>${esc(g.title)}</h3>` : ""}<div class="chips">${g.items.map((i) => `<span class="chip">${ico(x.icons, i.icon, 18)}${esc(i.label)}</span>`).join("")}</div></div>`)
    .join("")}</section>`;
}

function projectCard(x: Ctx, r: Repo, i: number) {
  const v = projectView(x.c, r, i);
  const tags = [...v.tags, ...(r.fork ? [x.c.projects.fork] : [])].map((tg) => `<span class="tag">${esc(tg)}</span>`).join("");
  return `<a class="proj" href="${link(r.url)}" rel="noopener"><span class="pi">${ico(x.icons, v.icon, 26)}</span><h3>${esc(v.title)}</h3><p>${esc(v.text)}</p><span class="meta">${tags}<span>★ ${number(r.stars)}</span></span></a>`;
}

function projectsHtml(x: Ctx, limit = 6) {
  const { c, d, t } = x;
  const list = projectList(c, d).slice(0, limit);
  return `<section class="num"><h2>${esc(t.projects)}</h2>${list.length ? `<div class="grid">${list.map((r, i) => projectCard(x, r, i)).join("")}</div>` : `<p class="empty">${esc(t.noProjects)}</p>`}${x.s.pages.projects ? `<p class="btns"><a class="btn" href="projects.html">${esc(t.allProjects)}</a></p>` : ""}</section>`;
}

const PALETTE_CYCLE = ["--p", "--tc", "--sc", "--ol", "--olv"];

function statsHtml(x: Ctx) {
  const { c, d } = x;
  const st = c.stats;
  const items: [string, number][] = [
    [st.stars, d.stars],
    [st.contributions, d.contributions],
    [st.repos, d.repos],
    [st.followers, d.followers],
  ];
  const total = d.languages.reduce((a, [, n]) => a + n, 0) || 1;
  const bar =
    st.showLanguages && d.languages.length
      ? `<h3>${esc(st.languages)}</h3><div class="bar" role="img" aria-label="${esc(st.languages)}">${d.languages.map(([n, v], i) => `<i style="width:${((v / total) * 100).toFixed(1)}%;background:var(${PALETTE_CYCLE[i % PALETTE_CYCLE.length]})" title="${esc(n)}"></i>`).join("")}</div><div class="legend">${d.languages.map(([n, v], i) => `<span><s style="background:var(${PALETTE_CYCLE[i % PALETTE_CYCLE.length]})"></s>${esc(n)} ${((v / total) * 100).toFixed(0)}%</span>`).join("")}</div>`
      : "";
  return `<section class="num"><h2>${esc(st.title)}</h2><div class="stats">${items.map(([l, n]) => `<div class="stat"><b>${number(n)}</b><span>${esc(l)}</span></div>`).join("")}</div>${bar}</section>`;
}

function streakHtml(x: Ctx) {
  const { c, d } = x;
  const k = c.streak;
  return `<section class="num"><h2>${esc(k.title)}</h2><div class="stats"><div class="stat"><b>${number(d.streak.current)} ${esc(k.days)}</b><span>${esc(k.current)}</span></div><div class="stat"><b>${number(d.streak.longest)} ${esc(k.days)}</b><span>${esc(k.longest)}</span></div></div></section>`;
}

function supportHtml(x: Ctx) {
  const { c } = x;
  if (!c.support.items.length) return "";
  return `<section class="num"><h2>${esc(c.support.title)}</h2><div class="btns">${c.support.items.map((b) => `<a class="btn${b.style === "filled" ? " filled" : ""}" href="${link(buttonHref(c, b.url))}" rel="noopener">${ico(x.icons, b.icon, 20)}${esc(b.label)}</a>`).join("")}</div></section>`;
}

function postsHtml(x: Ctx, limit: number, withTitle = true) {
  const { t } = x;
  const list = x.posts.slice(0, limit);
  const items = list.length
    ? `<div class="posts">${list
        .map((p, i) => {
          const local = x.postFiles[i];
          return `<a class="post" href="${local ? esc(local) : link(p.url)}"${local ? "" : ' rel="noopener"'}>${p.date ? `<time datetime="${esc(p.date)}">${fmtDate(p.date)}</time>` : ""}<h3>${esc(p.title)}</h3>${p.summary ? `<p>${esc(p.summary)}</p>` : ""}</a>`;
        })
        .join("")}</div>`
    : `<p class="empty">${esc(t.noPosts)}</p>`;
  return `<section${withTitle ? ' class="num"' : ""}>${withTitle ? `<h2>${esc(t.latestPosts)}</h2>` : ""}${items}</section>`;
}

function postPage(x: Ctx, p: Post) {
  const { t } = x;
  const body = p.content ? p.content : p.summary ? `<p>${esc(p.summary)}</p>` : "";
  return `<article class="article">
<p class="crumb"><a class="btn" href="blog.html">${ico(x.icons, "arrow_back", 20)}${esc(t.blog)}</a></p>
<h1>${esc(p.title)}</h1>
${p.date ? `<p class="meta"><time datetime="${esc(p.date)}">${fmtDate(p.date)}</time></p>` : ""}
<div class="prose">${body}</div>
<p class="btns"><a class="btn" href="${link(p.url)}" rel="noopener">${esc(t.readOriginal)}</a></p>
</article>`;
}

function custom(x: Ctx) {
  return x.s.customHtml.trim() ? `<section class="custom">${x.s.customHtml}</section>` : "";
}

// Pages
/**
 * The README uses <picture> so GitHub can follow the OS theme. The site follows the
 * data-theme attribute instead, so the dark source has to be picked with CSS to keep the
 * icons visible when the visitor toggles the theme.
 */
function classicReadme(markup: string) {
  return markup.replace(
    /<picture><source media="\(prefers-color-scheme: dark\)" srcset="assets\/([A-Za-z0-9_.-]+)-dark\.svg"><img src="assets\/\1-light\.svg"([^>]*)><\/picture>/g,
    (_m, name: string, rest: string) => `<span class="bw"><img class="bwl" src="assets/${name}-light.svg"${rest}><img class="bwd" src="assets/${name}-dark.svg"${rest}></span>`,
  );
}

function home(x: Ctx, readmeMarkup: string) {
  const { c, s } = x;
  if (s.template === "classic") {
    return `<div class="readme">${classicReadme(readmeMarkup)}</div>${custom(x)}`;
  }
  const parts: string[] = [hero(x)];
  const part: Partial<Record<BlockId, () => string>> = {
    about: () => aboutHtml(x),
    stack: () => stackHtml(x),
    projects: () => projectsHtml(x),
    stats: () => statsHtml(x),
    streak: () => streakHtml(x),
    support: () => supportHtml(x),
  };
  for (const id of c.order) {
    if (c.hidden.includes(id)) continue;
    const f = part[id];
    if (f) parts.push(f());
  }
  if (s.pages.blog && s.blog.source !== "none") parts.push(postsHtml(x, 3));
  parts.push(custom(x));
  return parts.join("\n");
}

function aboutPage(x: Ctx) {
  const { c } = x;
  const parts = [hero(x, true), aboutHtml(x), stackHtml(x)];
  if (!c.hidden.includes("stats")) parts.push(statsHtml(x));
  if (!c.hidden.includes("streak")) parts.push(streakHtml(x));
  return parts.join("\n");
}

function projectsPage(x: Ctx) {
  const { c, d, t } = x;
  const pinned = projectList(c, d);
  const names = new Set(pinned.map((r) => r.name));
  const rest = [...d.all].filter((r) => !names.has(r.name)).slice(0, 30);
  return `<section><h1>${esc(t.projects)}</h1>${pinned.length ? `<div class="grid">${pinned.map((r, i) => projectCard(x, r, i)).join("")}</div>` : ""}</section>
${rest.length ? `<section class="num"><h2>${esc(t.allProjects)}</h2><div class="grid">${rest.map((r, i) => projectCard(x, r, i + pinned.length)).join("")}</div></section>` : pinned.length ? "" : `<p class="empty">${esc(t.noProjects)}</p>`}`;
}

function blogPage(x: Ctx) {
  return `<h1>${esc(x.t.blog)}</h1>${postsHtml(x, 12, false)}`;
}

function contactPage(x: Ctx) {
  const { s, t } = x;
  const email = cleanEmail(s.contact.email);
  const endpoint = cleanHttps(s.contact.endpoint);
  const form = endpoint
    ? `<form class="form" action="${esc(endpoint)}" method="POST">
<label>${esc(t.name)}<input name="name" autocomplete="name" required maxlength="80"></label>
<label>${esc(t.email)}<input type="email" name="email" autocomplete="email" required maxlength="120"></label>
<label>${esc(t.message)}<textarea name="message" rows="6" required maxlength="4000"></textarea></label>
<div class="hp" aria-hidden="true"><label>Leave empty<input name="_gotcha" tabindex="-1" autocomplete="off"></label></div>
<button class="btn filled" type="submit">${esc(t.send)}</button>
</form>`
    : "";
  const mail = email ? `<p>${form ? esc(t.orEmail) + " " : ""}<a class="btn${form ? "" : " filled"}" href="mailto:${esc(email)}">${ico(x.icons, "mail", 20)}${esc(email)}</a></p>` : "";
  return `<h1>${esc(t.contact)}</h1><p class="sub">${esc(t.contactLead)}</p>${form}${mail}${socialsHtml(x)}`;
}

function notFound(x: Ctx) {
  return `<section style="text-align:center;padding:64px 0"><h1>404</h1><p>${esc(x.t.notFound)}</p><p><a class="btn filled" href="index.html">${esc(x.t.back)}</a></p></section>`;
}

// Entry
export interface SiteInput {
  c: Config;
  d: Data;
  icons: Icons;
  /** The README markup. The classic template shows it on the home page. */
  readme: string;
}

export function siteFiles({ c, d, icons, readme }: SiteInput): Record<string, string> {
  const s = siteOf(c);
  if (!s.enabled) return {};
  const t = siteText();
  const name = c.hero.name || c.login;
  const posts = (d.blog ?? []).slice(0, s.blog.limit);
  const used = new Set<string>();
  const postFiles = posts.map((p, i) => {
    let slug = postSlug(p);
    while (used.has(slug)) slug = `${slug}-${i}`;
    used.add(slug);
    return `blog-${slug}.html`;
  });
  const x: Ctx = { c, d, s, t, icons, base: baseUrl(c, s), name, posts, postFiles };
  const desc = c.hero.subtitle || `GitHub profile of ${c.login}`;
  const files: Record<string, string> = {};
  const pages = pagesOn(s);
  files["index.html"] = layout(x, "index", `${name} — ${c.login}`, desc, home(x, readme));
  if (pages.includes("about")) files["about.html"] = layout(x, "about", t.about, desc, aboutPage(x));
  if (pages.includes("projects")) files["projects.html"] = layout(x, "projects", t.projects, desc, projectsPage(x));
  if (pages.includes("blog")) {
    files["blog.html"] = layout(x, "blog", t.blog, desc, blogPage(x));
    posts.forEach((p, i) => (files[postFiles[i]] = layout(x, "blog", p.title, p.summary || desc, postPage(x, p), postFiles[i])));
  }
  if (pages.includes("contact")) files["contact.html"] = layout(x, "contact", t.contact, desc, contactPage(x));
  files["404.html"] = layout(x, "index", t.notFound, desc, notFound(x)).replace(/ aria-current="page"/, "");
  const today = new Date().toISOString().slice(0, 10);
  const priority = (p: Page) => (p === "index" ? "1.0" : p === "about" || p === "projects" ? "0.8" : "0.6");
  const changefreq = (p: Page) => (p === "blog" ? "daily" : p === "index" ? "weekly" : "monthly");
  const urls = [
    ...pages.map((p) => ({ loc: x.base + (p === "index" ? "" : fileOf(p)), freq: changefreq(p), pri: priority(p) })),
    ...(pages.includes("blog") ? postFiles.map((f) => ({ loc: x.base + f, freq: "monthly", pri: "0.5" })) : []),
  ];
  files["sitemap.xml"] =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls
      .map(
        (u) =>
          `  <url>\n    <loc>${esc(u.loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.freq}</changefreq>\n    <priority>${u.pri}</priority>\n  </url>`,
      )
      .join("\n") +
    `\n</urlset>\n`;
  files["robots.txt"] = `User-agent: *\nAllow: /\n\nSitemap: ${x.base}sitemap.xml\n`;
  const domain = cleanDomain(s.domain);
  if (domain) files["CNAME"] = domain + "\n";
  return files;
}

/** Legacy single page, kept for profiles that did not turn the website on. */
export function legacyIndex(c: Config, markup: string) {
  const esca = (v: string) => v.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!);
  const title = esca(c.hero.name || c.login);
  const desc = esca(c.hero.subtitle || `GitHub profile of ${c.login}`);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${desc}">
  <meta name="color-scheme" content="light dark">
  <title>${title} — GitHub Profile</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 32px 16px; background: #fff; color: #242424; font-family: Arial, Helvetica, sans-serif; }
    main { width: 100%; max-width: 960px; margin: 0 auto; }
    img { max-width: 100%; height: auto; }
    @media (prefers-color-scheme: dark) { body { background: #0d1117; color: #e6edf3; } }
  </style>
</head>
<body><main>
${markup}
</main></body>
</html>
`;
}

/** Files the website needs on top of the ones the README already writes. */
export const SITE_FILE_NAMES = ["index.html", "about.html", "projects.html", "blog.html", "contact.html", "404.html", "sitemap.xml", "robots.txt", "CNAME"];
