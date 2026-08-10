/* Route table — single source of truth for page keys, slugs and internal links.
   Target URL shape is /{locale}/{slug}, locale always present (see i18n.md).
   The prototype currently serves flat DC files, so href() returns the file name.
   Going live = set MODE to "path"; no template or link array has to change.

   Legacy URLs in production today (/imprint, /accessibility) 301 to the locale
   form, see LEGACY_REDIRECTS. Anchors stay English and stable in every locale. */
(function () {
  var MODE = "file"; // "file" = prototype DC files | "path" = /{locale}/{slug}
  var DEFAULT_LOCALE = "en";
  var LOCALES = ["en", "de", "fr", "es", "it", "nl", "pl"];

  var PAGES = {
    home:          { file: "Home.dc.html",          slugs: { en: "",              de: "" } },
    ecosystem:     { file: "Ecosystem.dc.html",     slugs: { en: "ecosystem",     de: "oekosystem" } },
    people:        { file: "People.dc.html",        slugs: { en: "people",        de: "menschen" } },
    brands:        { file: "Brands.dc.html",        slugs: { en: "brands",        de: "marken" } },
    ai:            { file: "AI.dc.html",            slugs: { en: "ai",            de: "ai" } },
    community:     { file: "Community.dc.html",     slugs: { en: "community",     de: "community" } },
    imprint:       { file: "Imprint.dc.html",       slugs: { en: "imprint",       de: "impressum" } },
    accessibility: { file: "Accessibility.dc.html", slugs: { en: "accessibility", de: "barrierefreiheit" } },
    joinPeople:    { file: "JoinPeople.dc.html",    slugs: { en: "join/people",   de: "registrieren/menschen" } },
    joinBrands:    { file: "JoinBrands.dc.html",    slugs: { en: "join/brands",   de: "registrieren/marken" } },
    joinBusiness:  { file: "JoinBusiness.dc.html",  slugs: { en: "join/business", de: "registrieren/business" } },
    /* Internal audit pages. They are routed so the head generator runs on them
       too, but they are never published: noindex, no sitemap entry, no
       hreflang set. */
    devAudit:      { file: "DevAudit.dc.html",      slugs: { en: "internal/dev-audit" },   internal: true },
    legalAudit:    { file: "LegalAudit.dc.html",    slugs: { en: "internal/legal-audit" }, internal: true },
    tbd:           { file: "TBD.dc.html",           slugs: { en: "",              de: "" } }
  };

  /* URL live today → page key it must 301 to. Never remove an entry. */
  var LEGACY_REDIRECTS = {
    "/imprint": "imprint",
    "/accessibility": "accessibility"
  };

  var CONSENT_HASH = "#uc-corner-modal-show";

  /* Legal link catalogue — footer strip and the legal tab bar read from here.
     label = footer wording, tab = tab-bar wording, both message-catalogue data.
     anchor: deep link inside the target page. self: in-page anchor when the
     visitor is already on that page. */
  var LEGAL = [
    { id: "imprint",        key: "imprint",       self: "imprint",         label: "Legal notice & Privacy", tab: "Imprint" },
    { id: "data-protection",key: "imprint",       anchor: "data-protection", self: "data-protection", label: "Data Protection", tab: "Data Protection" },
    { id: "cookies",        consent: true,                                 label: "Cookies Settings",       tab: "Cookies Settings" },
    { id: "accessibility",  key: "accessibility",                          label: "Accessibility",          tab: "Accessibility" }
  ];

  /* Locales that actually have a published page today. hreflang must never
     advertise a locale that does not exist, so this — not LOCALES — drives the
     alternate set. Add a locale here the day its pages go live. */
  var PUBLISHED = ["en"];
  var ORIGIN = "https://www.trstd.com";

  /* Per-page head copy. English is authored; a locale missing from a page here
     simply produces no head entry for that locale rather than a guess. */
  var META = {
    home:          { en: { title: "#trstd — verifiable trust for People, Brands and AI", description: "#trstd makes trust verifiable: real identity, real interactions, real reputation — for People, Brands and AI agents." } },
    ecosystem:     { en: { title: "Ecosystem — #trstd", description: "How People, Brands and AI agents meet in one system of verifiable trust." } },
    people:        { en: { title: "For People — #trstd", description: "Know what’s real. Check whether a website is genuine, find verified providers and keep your Buyer Protections in view." } },
    brands:        { en: { title: "For Brands — #trstd", description: "Verifiable trust turns AI traffic into visibility, not risk. Prove your website is genuine and make trust in your Brand verifiable." } },
    ai:            { en: { title: "For AI — #trstd", description: "Give your agents a verifiable identity, turn real interactions into portable reputation and earn lasting acceptance." } },
    community:     { en: { title: "Community — #trstd", description: "The Community of Trust. Every verified interaction makes trust more reliable for everyone." } },
    imprint:       { en: { title: "Legal notice & Privacy — #trstd", description: "Legal notice, company details and data protection information for #trstd." } },
    accessibility: { en: { title: "Accessibility — #trstd", description: "Accessibility statement for the #trstd website, including known limitations and how to report barriers." } },
    joinPeople:    { en: { title: "Join #trstd — for People", description: "Create your free #trstd account and set your personal #trstd Secret." } },
    joinBrands:    { en: { title: "Join #trstd — for Brands", description: "Get your credentials and integrate the #trstd Login." } },
    joinBusiness:  { en: { title: "Join #trstd — for Business", description: "Start with #trstd for your business." } },
    devAudit:      { en: { title: "Developer handover — #trstd (internal)", description: "Internal audit page: what the prototype already does and what has to be configured before launch." } },
    legalAudit:    { en: { title: "Legal & compliance audit — #trstd (internal)", description: "Internal audit page: consent, cookies, third-party licences and free-of-charge claims." } }
  };

  function locale() {
    var l = (document.documentElement.getAttribute("lang") || "").slice(0, 2).toLowerCase();
    return LOCALES.indexOf(l) > -1 ? l : DEFAULT_LOCALE;
  }

  function slug(key, loc) {
    var p = PAGES[key];
    if (!p) return null;
    return p.slugs[loc] != null ? p.slugs[loc] : p.slugs[DEFAULT_LOCALE];
  }

  /* Production path for a page key: /en/imprint#data-protection */
  function path(key, opts) {
    opts = opts || {};
    var loc = opts.locale || locale();
    var s = slug(key, loc);
    if (s == null) return "/" + loc + "/";
    return "/" + loc + (s ? "/" + s : "/") + (opts.anchor ? "#" + opts.anchor : "");
  }

  /* Link to use in markup — file in the prototype, path in production. */
  function href(key, anchor) {
    if (MODE === "path") return path(key, { anchor: anchor });
    var p = PAGES[key];
    if (!p) return "#";
    return p.file + (anchor ? "#" + anchor : "");
  }

  /* hreflang alternates for a page key, plus x-default. Only locales that are
     actually published are advertised, and every locale of a page emits the
     same set — that is what makes the alternates reciprocal. Internal pages
     get no alternates at all. */
  function alternates(key) {
    if (PAGES[key] && PAGES[key].internal) return [];
    var out = PUBLISHED.filter(function (l) { return slug(key, l) != null; })
      .map(function (l) { return { hreflang: l, href: ORIGIN + path(key, { locale: l }) }; });
    if (out.length) out.push({ hreflang: "x-default", href: ORIGIN + path(key, { locale: DEFAULT_LOCALE }) });
    return out;
  }

  function canonical(key, loc) {
    return ORIGIN + path(key, { locale: loc || locale() });
  }

  /* The page key for a URL. Works for the prototype's flat files and for the
     production /{locale}/{slug} form, so head generation needs no per-page
     wiring. */
  function keyFor(url) {
    var p = (url || location.pathname || "").split("?")[0].split("#")[0];
    var file = p.split("/").pop();
    var k;
    for (k in PAGES) if (PAGES[k].file === file) return k;
    var parts = p.replace(/^\/+|\/+$/g, "").split("/");
    if (LOCALES.indexOf(parts[0]) > -1) {
      var loc = parts[0], rest = parts.slice(1).join("/");
      for (k in PAGES) if (slug(k, loc) === rest) return k;
    }
    return null;
  }

  /* Equivalent page in another locale — key identity is preserved, so a
     language switch never drops the visitor on the homepage. */
  function switchLocale(target, key) {
    var k = key || keyFor();
    if (!k) return "/" + target + "/";
    return path(k, { locale: target }) + (location.hash || "");
  }

  /* The locale the page is actually rendered in. A requested locale that has no
     version of this page falls back to English, and everything downstream —
     html lang, metadata, the consent layer — follows this one value. */
  function resolvedLocale(key, requested) {
    var want = requested || locale();
    var k = key || keyFor();
    if (!k) return PUBLISHED.indexOf(want) > -1 ? want : DEFAULT_LOCALE;
    var has = PUBLISHED.indexOf(want) > -1 && slug(k, want) != null;
    return has ? want : DEFAULT_LOCALE;
  }

  /* Icon set. One master SVG at the root plus rasters rendered from it; every
     reference is root-relative so it resolves identically from /en/… and /de/…
     All files are served from this origin — no icon service, no CDN. */
  var ICONS = [
    { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
    { rel: "icon", type: "image/x-icon", href: "/favicon.ico", sizes: "16x16 32x32 48x48" },
    { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
    { rel: "manifest", href: "/site.webmanifest" }
  ];

  function applyIcons() {
    ICONS.forEach(function (i) {
      var sel = i.rel === "manifest" ? 'link[rel="manifest"]'
        : 'link[rel="' + i.rel + '"][href="' + i.href + '"]';
      var el = document.head.querySelector(sel);
      if (!el) { el = document.createElement("link"); document.head.appendChild(el); }
      el.setAttribute("rel", i.rel);
      el.setAttribute("href", i.href);
      if (i.type) el.setAttribute("type", i.type);
      if (i.sizes) el.setAttribute("sizes", i.sizes);
    });
    var tc = document.head.querySelector('meta[name="theme-color"]');
    if (!tc) { tc = document.createElement("meta"); tc.setAttribute("name", "theme-color"); document.head.appendChild(tc); }
    tc.setAttribute("content", "#024DF0");
  }

  function upsert(sel, tag, attrs) {
    var el = document.head.querySelector(sel);
    if (!el) { el = document.createElement(tag); document.head.appendChild(el); }
    for (var a in attrs) el.setAttribute(a, attrs[a]);
    return el;
  }

  /* Writes lang, title, description, canonical, hreflang and Open Graph for a
     page key. The route table is the source; nothing is duplicated per page. */
  function applyHead(key, opts) {
    opts = opts || {};
    var k = key || keyFor();
    if (!k) return null;
    var loc = opts.locale || resolvedLocale(k);
    var m = (META[k] && (META[k][loc] || META[k][DEFAULT_LOCALE])) || null;
    document.documentElement.setAttribute("lang", loc);
    if (m) {
      document.title = m.title;
      upsert('meta[name="description"]', "meta", { name: "description", content: m.description });
      upsert('meta[property="og:title"]', "meta", { property: "og:title", content: m.title });
      upsert('meta[property="og:description"]', "meta", { property: "og:description", content: m.description });
      upsert('meta[property="og:type"]', "meta", { property: "og:type", content: "website" });
      upsert('meta[property="og:locale"]', "meta", { property: "og:locale", content: loc });
    }
    upsert('link[rel="canonical"]', "link", { rel: "canonical", href: canonical(k, loc) });
    upsert('meta[property="og:url"]', "meta", { property: "og:url", content: canonical(k, loc) });
    if (PAGES[k] && PAGES[k].internal) {
      upsert('meta[name="robots"]', "meta", { name: "robots", content: "noindex, nofollow" });
    }
    Array.prototype.slice.call(document.head.querySelectorAll('link[rel="alternate"][hreflang]'))
      .forEach(function (el) { el.parentNode.removeChild(el); });
    alternates(k).forEach(function (a) {
      var el = document.createElement("link");
      el.setAttribute("rel", "alternate");
      el.setAttribute("hreflang", a.hreflang);
      el.setAttribute("href", a.href);
      document.head.appendChild(el);
    });
    applyIcons();
    return k;
  }

  /* Legal links. currentKey = page key the visitor is on (so its own entries
     become in-page anchors); active = id to mark as current. */
  function legal(opts) {
    opts = opts || {};
    return LEGAL.map(function (l) {
      var isSelf = l.key && opts.currentKey && l.key === opts.currentKey && l.self;
      return {
        id: l.id,
        label: l.label,
        tab: l.tab,
        cookie: !!l.consent,
        active: opts.active === l.id,
        href: l.consent ? CONSENT_HASH : (isSelf ? "#" + l.self : href(l.key, l.anchor))
      };
    });
  }

  /* Consumer shop search is split by top-level domain, like business.trustedshops.*
     (see i18n.md). .eu is the default; en-GB gets .co.uk once that market is live. */
  var SHOP_SEARCH = {
    en: "https://www.trustedshops.eu/shops/",
    "en-gb": "https://www.trustedshops.co.uk/shops/",
    de: "https://www.trustedshops.de/shops/",
    fr: "https://www.trustedshops.fr/shops/",
    es: "https://www.trustedshops.es/shops/",
    it: "https://www.trustedshops.it/shops/",
    nl: "https://www.trustedshops.nl/shops/",
    pl: "https://www.trustedshops.pl/shops/"
  };

  var FAKE_RADAR = {
    en: "https://www.trustedshops.eu/fake-shops/",
    "en-gb": "https://www.trustedshops.co.uk/fake-shops/",
    de: "https://www.trustedshops.de/fake-shops/",
    fr: "https://www.trustedshops.fr/fake-shops/",
    es: "https://www.trustedshops.es/fake-shops/",
    it: "https://www.trustedshops.it/fake-shops/",
    nl: "https://www.trustedshops.nl/fake-shops/",
    pl: "https://www.trustedshops.pl/fake-shops/"
  };

  function domainFor(table, tag) {
    var t = (tag || document.documentElement.getAttribute("lang") || "").toLowerCase();
    return table[t] || table[t.slice(0, 2)] || table[DEFAULT_LOCALE];
  }

  /* Full search URL for a term in the current (or given) locale. */
  function shopSearch(query, opts) {
    return domainFor(SHOP_SEARCH, opts && opts.locale) + "?q=" + encodeURIComponent(query || "");
  }

  function fakeRadar(opts) {
    return domainFor(FAKE_RADAR, opts && opts.locale);
  }

  window.TrstdRoutes = {
    MODE: MODE, DEFAULT_LOCALE: DEFAULT_LOCALE, LOCALES: LOCALES,
    PUBLISHED: PUBLISHED, ORIGIN: ORIGIN, META: META,
    SHOP_SEARCH: SHOP_SEARCH, shopSearch: shopSearch,
    FAKE_RADAR: FAKE_RADAR, fakeRadar: fakeRadar,
    PAGES: PAGES, LEGACY_REDIRECTS: LEGACY_REDIRECTS, CONSENT_HASH: CONSENT_HASH,
    locale: locale, slug: slug, path: path, href: href, alternates: alternates, legal: legal,
    canonical: canonical, keyFor: keyFor, switchLocale: switchLocale, applyHead: applyHead,
    resolvedLocale: resolvedLocale, ICONS: ICONS, applyIcons: applyIcons
  };

  /* Head metadata is part of the page architecture, not a later template job:
     it is written on every load from the route table. The icon set does not
     depend on a page key, so it is applied even where no key resolves. */
  applyHead();
  applyIcons();
})();
