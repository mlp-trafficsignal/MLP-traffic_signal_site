const data = window.MLP_DATA;
const app = document.querySelector("#app");
let latestUpdateDates = { signals: "", signs: "" };
const storageKey = "mlp_signal_admin_entries";
const categoryStorageKey = "mlp_signal_categories";
const topImageStorageKey = "mlp_signal_top_images";
const prefImageStorageKey = "mlp_signal_pref_images";
const termsStorageKey = "mlp_signal_terms";
const makerStorageKey = "mlp_signal_makers";
const photoTagStorageKey = "mlp_signal_photo_tags";
const signEntryStorageKey = "mlp_sign_entries";
const signCategoryStorageKey = "mlp_sign_categories";
const signTypeImagesStorageKey = "mlp_sign_type_images";
const siteSettingsStorageKey = "mlp_signal_site_settings";
const ogpManifestStorageKey = "mlp_ogp_manifest";
let fileData = {};
const fileDataSources = {
  [storageKey]: "data/entries.json",
  [makerStorageKey]: "data/makers.json",
  [categoryStorageKey]: "data/categories.json",
  [topImageStorageKey]: "data/top-images.json",
  [prefImageStorageKey]: "data/pref-images.json",
  [termsStorageKey]: "data/terms.json",
  [photoTagStorageKey]: "data/photo-tags.json",
  [signEntryStorageKey]: "data/sign-entries.json",
  [signCategoryStorageKey]: "data/sign-categories.json",
  [signTypeImagesStorageKey]: "data/sign-type-images.json",
  [siteSettingsStorageKey]: "data/settings.json",
  [ogpManifestStorageKey]: "ogp-manifest.json"
};

const defaultSiteSettings = {
  siteTitle: "交通信号機・道路標識記録サイト",
  siteSubtitle: "MLP Ch / 信号機 ❘ 信号機・道路標識記録サイト",
  heroEyebrow: "",
  heroTitle: "全国各地の信号機・道路標識アーカイブ",
  heroText: "都道府県・メーカー・カテゴリから、現地撮影した写真と解説を探せる記録図鑑です。",
  signalsPrefListText: "各都道府県にはトップ画像を1枚設定できます。画像がない県も準備中として表示します。",
  signalsTermsText: "レンズ、灯器の愛称、用語集をここから確認できます。",
  termsHomeLeadText: "信号機を見るときに使う基礎用語を、レンズ・灯器の愛称・用語集に分けて整理します。",
  termsPageLeadText: "管理画面で追加した基礎用語を表示します。",
  termsEmptyTitle: "まだ用語がありません",
  termsEmptyText: "管理画面の基礎用語管理から追加できます。",
  prefPageLeadText: "ページ上部にピックアップ画像を3枚置き、その下に県ごとのカテゴリボタンを表示します。",
  prefCategoryText: "県によって存在する信号が違うため、カテゴリはあとから追加できます。",
  prefCardListText: "カードを押すと、写真・住所・解説をまとめた詳細ページへ進みます。",
  categoryPageLeadText: "メーカー別にページ内で分け、紹介カードから詳細ページに進みます。",
  aboutPageTitle: "このサイトについて",
  aboutPageBody: "",
  usagePageTitle: "画像・文章の利用について",
  usagePageBody: "",
  contentPageTitle: "掲載内容について",
  contentPageBody: "",
  contactPageTitle: "お問い合わせ",
  contactPageBody: "",
  categoryLists: {},
  categoryRemaps: {},
  footerLeft: "MLP Ch / 信号機",
  footerRight: "掲載内容は現地状況と異なる場合があります。",
  logoImage: "",
  logoAlt: "MLP Ch / 信号機",
  logoBackground: "#18211d",
  pageBackground: "#f6f7f4",
  panelBackground: "#ffffff",
  textColor: "#17201c",
  mutedColor: "#67736d",
  lineColor: "#dbe1dc",
  accentColor: "#1f8f5f",
  placeholderBackground: "#e8efe9",
  placeholderText: "画像準備中"
};

const infoPageDefinitions = [
  { id: "about", titleKey: "aboutPageTitle", bodyKey: "aboutPageBody", defaultTitle: "このサイトについて", eyebrow: "About" },
  { id: "usage", titleKey: "usagePageTitle", bodyKey: "usagePageBody", defaultTitle: "画像・文章の利用について", eyebrow: "Use" },
  { id: "content", titleKey: "contentPageTitle", bodyKey: "contentPageBody", defaultTitle: "掲載内容について", eyebrow: "Information" },
  { id: "contact", titleKey: "contactPageTitle", bodyKey: "contactPageBody", defaultTitle: "お問い合わせ", eyebrow: "Contact" }
];

function readJson(key, fallback) {
  try {
    if (Object.prototype.hasOwnProperty.call(fileData, key)) return fileData[key];
    return fallback;
  } catch {
    return fallback;
  }
}

function siteSettings() {
  return { ...defaultSiteSettings, ...readJson(siteSettingsStorageKey, {}) };
}

function applySiteSettings() {
  const settings = siteSettings();
  const root = document.documentElement;
  root.style.setProperty("--bg", settings.pageBackground);
  root.style.setProperty("--panel", settings.panelBackground);
  root.style.setProperty("--ink", settings.textColor);
  root.style.setProperty("--muted", settings.mutedColor);
  root.style.setProperty("--line", settings.lineColor);
  root.style.setProperty("--green", settings.accentColor);
  root.style.setProperty("--placeholder-bg", settings.placeholderBackground);

  document.title = settings.siteTitle;
  document.querySelectorAll("[data-site-title]").forEach((item) => {
    item.textContent = settings.siteTitle;
  });
  document.querySelectorAll("[data-site-subtitle]").forEach((item) => {
    item.textContent = settings.siteSubtitle;
  });
  document.querySelectorAll("[data-footer-left]").forEach((item) => {
    item.textContent = settings.footerLeft;
  });
  document.querySelectorAll("[data-footer-right]").forEach((item) => {
    item.textContent = settings.footerRight;
  });

  document.querySelectorAll(".brand-mark").forEach((mark) => {
    mark.style.background = settings.logoBackground;
    if (settings.logoImage) {
      mark.classList.add("image-logo");
      mark.innerHTML = `<img src="${settings.logoImage}" alt="${settings.logoAlt || settings.siteTitle}">`;
    } else if (mark.classList.contains("image-logo")) {
      mark.classList.remove("image-logo");
      mark.innerHTML = "<i></i><i></i><i></i>";
    }
  });
}

async function loadFileData() {
  const loaded = {};
  await Promise.all(Object.entries(fileDataSources).map(async ([key, url]) => {
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) return;
      loaded[key] = await response.json();
    } catch {
      // Local file preview may block fetch. Published static hosting will load these files.
    }
  }));
  fileData = loaded;
}

function savedEntries() {
  return readJson(storageKey, [])
    .filter((entry) => entry.status === "published")
    .map((entry) => ({
      ...entry,
      detailPhotos: (entry.detailPhotos || []).map((photo) => ({
        usage: "",
        ...photo
      }))
    }));
}

function savedSignEntries() {
  return readJson(signEntryStorageKey, []).filter((entry) => entry.status === "published");
}

function signTypeImages() {
  return readJson(signTypeImagesStorageKey, {});
}

function savedCategoryMap() {
  return readJson(categoryStorageKey, {});
}

function entryCategories(entry) {
  const raw = Array.isArray(entry.categories) && entry.categories.length
    ? entry.categories.filter(Boolean)
    : entry.category ? [entry.category] : [];
  const remaps = siteSettings().categoryRemaps?.[entry.pref] || {};
  return Array.from(new Set(raw.map((category) => {
    let current = category;
    const seen = new Set();
    while (Object.prototype.hasOwnProperty.call(remaps, current)) {
      if (seen.has(current)) return "";
      seen.add(current);
      current = remaps[current];
      if (!current) return "";
    }
    return current;
  }).filter(Boolean)));
}

function categoryText(categories, fallback = "カテゴリ未設定") {
  const values = Array.isArray(categories) ? categories.filter(Boolean) : [];
  return values.length ? values.join(" / ") : fallback;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>\"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  }[character]));
}

function categoriesForPref(pref) {
  const settings = siteSettings();
  if (Object.prototype.hasOwnProperty.call(settings.categoryLists || {}, pref)) {
    return Array.from(new Set((settings.categoryLists[pref] || []).filter(Boolean)));
  }
  const fromSettings = savedCategoryMap()[pref] || [];
  const fromEntries = savedEntries()
    .filter((entry) => entry.pref === pref)
    .flatMap(entryCategories)
    .filter(Boolean);
  return Array.from(new Set([...(data.categories[pref] || []), ...fromSettings, ...fromEntries]));
}

function categoryParentPath(category) {
  return String(category || "").split(" > ")[0];
}

function categoryChildren(pref, parent) {
  return categoriesForPref(pref).filter((category) => category.startsWith(`${parent} > `));
}

function makerDisplay(entry) {
  if (entry.isOdm) {
    return `銘板上: ${entry.nameplateMaker || entry.maker || "メーカー未設定"} / 製造元: ${entry.producerMaker || entry.maker || "未設定"}（ODM）`;
  }
  return entry.maker || "メーカー未設定";
}

function makerGroup(entry) {
  return entry.isOdm
    ? `${entry.nameplateMaker || entry.maker || "メーカー未設定"}（製造元: ${entry.producerMaker || entry.maker || "未設定"}・ODM）`
    : entry.maker || "メーカー未設定";
}

function topImages() {
  return readJson(topImageStorageKey, []);
}

function prefImages() {
  return readJson(prefImageStorageKey, {});
}

function terms() {
  return readJson(termsStorageKey, []);
}

function makerRecords() {
  const raw = readJson(makerStorageKey, []);
  return raw.map((item) => {
    if (typeof item === "string") return { name: item, aliases: [] };
    return { name: item.name, aliases: item.aliases || [] };
  }).filter((item) => item.name);
}

function makerSearchWords(name) {
  const record = makerRecords().find((maker) => maker.name === name);
  return record ? [record.name, ...record.aliases] : [name];
}

function termGroupName(group) {
  return {
    lens: "レンズ",
    nickname: "灯器の愛称",
    glossary: "用語集"
  }[group] || "用語集";
}

function placeholderThumb(className = "entry-thumb tone-0") {
  const settings = siteSettings();
  return `<div class="${className} placeholder-custom"><span>${settings.placeholderText}</span></div>`;
}

function imageThumb(src, className) {
  if (!src) return placeholderThumb(className);
  return `<div class="${className} image-thumb"><img src="${src}" alt=""></div>`;
}

function zoomButton(src, label, imageMarkup) {
  if (!src) return imageMarkup;
  return `<button class="zoomable-image" type="button" data-zoom-src="${escapeHtml(src)}" data-zoom-label="${escapeHtml(label || "画像")}">${imageMarkup}</button>`;
}

function youtubeVideoId(value) {
  try {
    const url = new URL(String(value || "").trim());
    const host = url.hostname.toLowerCase();
    let id = "";
    if (host === "youtu.be") {
      id = url.pathname.split("/").filter(Boolean)[0] || "";
    } else if (["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com"].includes(host)) {
      if (url.pathname === "/watch") {
        id = url.searchParams.get("v") || "";
      } else {
        id = url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)/)?.[1] || "";
      }
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : "";
  } catch {
    return "";
  }
}

function videoLinkMarkup(value, title = "") {
  const url = String(value || "").trim();
  const safeUrl = escapeHtml(url);
  const videoId = youtubeVideoId(url);
  const thumbnail = videoId
    ? `<a class="youtube-thumbnail-link" href="${safeUrl}" target="_blank" rel="noopener noreferrer" aria-label="YouTubeで動画を見る"><img class="youtube-thumbnail-image" src="https://img.youtube.com/vi/${videoId}/maxresdefault.jpg" data-youtube-fallback="https://img.youtube.com/vi/${videoId}/hqdefault.jpg" alt="${escapeHtml(title || "YouTube動画")} のサムネイル" loading="lazy"><span class="youtube-play-overlay" aria-hidden="true">▶</span></a>`
    : "";
  return `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer">動画を開く</a>${thumbnail}`;
}

function bindYoutubeThumbnails(root = document) {
  root.querySelectorAll(".youtube-thumbnail-image[data-youtube-fallback]").forEach((image) => {
    if (image.dataset.fallbackBound) return;
    image.dataset.fallbackBound = "true";
    image.addEventListener("error", () => {
      if (!image.dataset.fallbackTried) {
        image.dataset.fallbackTried = "true";
        image.src = image.dataset.youtubeFallback;
      } else {
        image.closest(".youtube-thumbnail-link")?.remove();
      }
    });
  });
}

function breadcrumbs(items) {
  return `
    <nav class="breadcrumbs" aria-label="現在位置">
      ${items.map((item, index) => {
        const current = index === items.length - 1;
        return current
          ? `<span aria-current="page">${item.label}</span>`
          : `<a href="${item.href}">${item.label}</a>`;
      }).join("<b>/</b>")}
    </nav>
  `;
}

function intersectionText(entry) {
  if (!entry || entry.hasIntersection === false) return "交差点名なし";
  return entry.intersection || "交差点名未入力";
}

function visualCard(item, label = "") {
  if (item.image) {
    return `
      <a class="hero-tile" href="${item.link || "#signals"}">
        <div class="visual image-visual"><img src="${item.image}" alt=""></div>
        <span>${label || item.title}</span>
      </a>`;
  }
  const classes = ["visual", item.type || item.kind === "道路標識" ? "sign-visual" : "signal-visual", item.tone || "green"].join(" ");
  const signal = `
    <div class="signal-head" aria-hidden="true">
      <span class="lamp red"></span>
      <span class="lamp yellow"></span>
      <span class="lamp green"></span>
    </div>`;
  const sign = `<div class="sign-board" aria-hidden="true"><span></span></div>`;
  return `
    <a class="hero-tile" href="${item.link || "#signals"}">
      <div class="${classes}">${item.type === "sign" || item.kind === "道路標識" ? sign : signal}</div>
      <span>${label || item.title}</span>
    </a>`;
}

function cardTitleMarkup(title) {
  return `<span class="card-title-text">${escapeHtml(title || "タイトル未入力")}</span>`;
}

function updateCards() {
  const published = savedEntries().map((entry) => ({
    title: entry.title,
    kind: "信号機",
    pref: entry.pref,
    category: categoryText(entryCategories(entry), entry.category || ""),
    maker: entry.maker,
    date: entry.updatedAt ? entry.updatedAt.slice(0, 10) : "",
    tone: "green",
    coverImage: entry.coverImage,
    link: `#entry/${entry.id}`
  }));
  const signs = savedSignEntries().map((entry) => ({
    title: entry.title,
    kind: "道路標識",
    pref: entry.prefecture || entry.pref || "",
    category: entry.legalClass || entry.category || "",
    maker: entry.maker || "",
    date: entry.updatedAt ? entry.updatedAt.slice(0, 10) : "",
    tone: "yellow",
    coverImage: entry.coverImage || entry.cardImages?.[0] || entry.photos?.[0]?.image || "",
    link: "#sign-entry/" + encodeURIComponent(entry.id)
  }));
  const baseItems = [...published, ...signs].sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  const items = baseItems.length ? baseItems : data.updates;
  return items.map((item, index) => `
    <a class="update-card" href="${item.link || "#signals"}">
      ${updateCardImage(item)}
      <div>
        <p class="meta">${item.kind} / ${item.pref}</p>
        <h3 class="card-title-viewport">${cardTitleMarkup(item.title)}</h3>
        <p>${item.category}${item.maker ? ` / ${item.maker}` : ""}</p>
        <time>${item.date}</time>
      </div>
    </a>
  `).join("");
}

function updateCardImage(item) {
  if (item.coverImage) return imageThumb(item.coverImage, "thumb " + (item.kind === "道路標識" ? "sign-thumb" : "signal-thumb") + " " + (item.tone || ""));
  if (item.kind === "道路標識") return '<div class="thumb sign-thumb ' + (item.tone || "") + '"><span></span></div>';
  return imageThumb("", "thumb signal-thumb " + (item.tone || ""));
}

function searchForm(value = "") {
  return `
    <form class="search-box" action="#search" data-search-form>
      <input type="search" name="q" value="${value}" placeholder="キーワードで探す 例: 角型 日本信号 東京都 銘板">
      <button type="submit">検索</button>
    </form>
  `;
}

function allPublishedItems() {
  return [
    ...savedEntries().map((entry) => ({ ...entry, genre: "signals", pref: entry.pref || "" })),
    ...savedSignEntries().map((entry) => ({ ...entry, genre: "signs", pref: entry.prefecture || entry.pref || "" }))
  ];
}

function advancedSearchValues() {
  const items = allPublishedItems();
  const values = (selector) => Array.from(new Set(items.flatMap(selector).filter(Boolean))).sort((a, b) => a.localeCompare(b, "ja"));
  const tags = [...(readJson(photoTagStorageKey, []) || []), ...values((item) => item.genre === "signals"
    ? (item.detailPhotos || []).flatMap((photo) => String(photo.tags || "").split(/[,、]/))
    : (item.photos || []).flatMap((photo) => String(photo.tags || "").split(/[,、]/)))];
  return {
    prefectures: values((item) => [item.pref]),
    makers: Array.from(new Set(values((item) => item.genre === "signals"
      ? [item.maker, item.producerMaker, item.nameplateMaker]
      : [item.maker]).flatMap(makerSearchWords))).sort((a, b) => a.localeCompare(b, "ja")),
    categories: values((item) => item.genre === "signals"
      ? entryCategories(item)
      : [...(item.categories || (item.category ? [item.category] : [])), item.legalClass]),
    tags: Array.from(new Set(tags.map((tag) => String(tag).trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, "ja"))
  };
}

function advancedSearchForm(filters = {}) {
  const options = advancedSearchValues();
  const select = (label, name, values, selected) => `<label>${label}<select name="${name}"><option value="">すべて</option>${values.map((value) => `<option value="${escapeHtml(value)}"${value === selected ? " selected" : ""}>${escapeHtml(value)}</option>`).join("")}</select></label>`;
  return `<details class="advanced-search-panel"><summary>詳細条件で絞り込む（ジャンル・都道府県・メーカー・カテゴリ・写真タグ・キーワード）</summary>
    <form class="advanced-search-form" data-advanced-search-form>
      <div class="advanced-search-fields">
        <label>ジャンル<select name="genre"><option value=""${!filters.genre ? " selected" : ""}>両方</option><option value="signals"${filters.genre === "signals" ? " selected" : ""}>信号機</option><option value="signs"${filters.genre === "signs" ? " selected" : ""}>道路標識</option></select></label>
        ${select("都道府県", "pref", options.prefectures, filters.pref)}
        ${select("メーカー", "maker", options.makers, filters.maker)}
        ${select("カテゴリ", "category", options.categories, filters.category)}
        <label class="advanced-keyword">キーワード（複数はすべて一致）<input type="search" name="keywords" value="${escapeHtml(filters.keywords || "")}" placeholder="例: アルミ 補助灯器"></label>
      </div>
      <fieldset class="advanced-tag-fieldset"><legend>写真タグ（選んだタグをすべて含む）</legend><div class="advanced-tag-chips">${options.tags.map((tag) => `<label class="choice-chip"><input type="checkbox" name="tag" value="${escapeHtml(tag)}"${(filters.tags || []).includes(tag) ? " checked" : ""}><span>${escapeHtml(tag)}</span></label>`).join("") || `<span class="empty-note">写真タグはまだありません。</span>`}</div></fieldset>
      <button type="submit">詳細条件で検索</button>
    </form>
  </details>`;
}

function nationwideSearchHref(filters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (Array.isArray(value)) value.forEach((item) => params.append(key, item));
    else if (value) params.set(key, value);
  });
  return `#advanced-search/${encodeURIComponent(params.toString())}`;
}

function nationwideSearchLinks() {
  const items = allPublishedItems();
  const topValues = (valueForItem) => {
    const counts = new Map();
    items.forEach((item) => valueForItem(item).filter(Boolean).forEach((value) => counts.set(value, (counts.get(value) || 0) + 1)));
    return Array.from(counts, ([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value, "ja")).slice(0, 8);
  };
  const makers = topValues((item) => item.genre === "signals" ? [item.maker || item.nameplateMaker] : [item.maker]);
  const categories = topValues((item) => item.genre === "signals" ? entryCategories(item) : [...(item.categories || (item.category ? [item.category] : [])), item.legalClass]);
  const tags = topValues((item) => item.genre === "signals"
    ? (item.detailPhotos || []).flatMap((photo) => String(photo.tags || "").split(/[,、]/).map((tag) => tag.trim()))
    : (item.photos || []).flatMap((photo) => String(photo.tags || "").split(/[,、]/).map((tag) => tag.trim())))
    .filter((item) => item.value);
  const group = (title, entries, key) => `<section><h3>${title}</h3><div class="nationwide-search-links">${entries.length ? entries.map(({ value, count }) => `<a href="${nationwideSearchHref({ [key]: value })}">${escapeHtml(value)}<span>${count}</span></a>`).join("") : `<p class="empty-note">掲載後に表示されます。</p>`}</div></section>`;
  return `<section class="section-block nationwide-search-section"><div class="section-heading"><p class="eyebrow">Nationwide Index</p><h2>全国から横断して探す</h2><p>都道府県をまたいで掲載を見つけられます。</p></div><div class="nationwide-search-grid">${group("メーカー別", makers, "maker")}${group("カテゴリ別", categories, "category")}${group("注目タグ別", tags, "tag")}</div><button class="nationwide-search-toggle" type="button" aria-expanded="false">もっと見る</button></section>`;
}

function entrySearchText(entry) {
  return [
    entry.title,
    entry.summary,
    entry.body,
    entry.pref,
    entry.city,
    ...entryCategories(entry),
    ...makerSearchWords(entry.maker),
    entry.producerMaker,
    entry.nameplateMaker,
    entry.address,
    entry.intersection,
    ...(entry.detailPhotos || []).flatMap((photo) => [photo.name, photo.group, photo.tags])
  ].filter(Boolean).join(" ").toLowerCase();
}

function searchEntries(query) {
  const keywords = query.trim().toLowerCase().split(/[\s　]+/).filter(Boolean);
  if (!keywords.length) return [];
  return savedEntries().filter((entry) => {
    const text = entrySearchText(entry);
    return keywords.every((keyword) => expandKnowledgeTerms(keyword).some((term) => text.includes(term)));
  });
}

const knowledgeSynonymGroups = [
  ["アルミ", "カマボコ", "アルミセパ", "薄型", "低コスト"],
  ["樹脂", "おにぎり", "古樹脂", "三つ穴", "濃色"],
  ["鉄", "角型", "鉄板", "包丁", "宇宙人", "弁当箱"],
  ["電球", "網目", "ブツブツ", "濃色", "カマボコ", "角型"]
];

function expandKnowledgeTerms(keyword) {
  const terms = new Set([keyword]);
  knowledgeSynonymGroups.forEach((group) => {
    if (group.some((term) => term.toLowerCase().includes(keyword) || keyword.includes(term.toLowerCase()))) {
      group.forEach((term) => terms.add(term.toLowerCase()));
    }
  });
  return Array.from(terms);
}

function uniqueValues(entries, key) {
  const values = key === "category"
    ? entries.flatMap(entryCategories)
    : key === "maker"
      ? entries.flatMap((entry) => [entry.maker, entry.producerMaker, entry.nameplateMaker])
    : entries.map((entry) => entry[key]);
  return Array.from(new Set(values.filter(Boolean))).sort((a, b) => a.localeCompare(b, "ja"));
}

function filterEntries(entries, filters) {
  return entries.filter((entry) => {
    if (filters.pref && entry.pref !== filters.pref) return false;
    if (filters.maker && ![entry.maker, entry.producerMaker, entry.nameplateMaker].includes(filters.maker)) return false;
    if (filters.category && !entryCategories(entry).includes(filters.category)) return false;
    return true;
  });
}

function filterSelect(label, name, values, selected) {
  return `
    <label>
      ${label}
      <select name="${name}">
        <option value="">すべて</option>
        ${values.map((value) => `<option value="${value}"${value === selected ? " selected" : ""}>${value}</option>`).join("")}
      </select>
    </label>
  `;
}

function filterForm(query, baseResults, filters) {
  return `
    <form class="filter-box" data-filter-form>
      ${filterSelect("都道府県", "pref", uniqueValues(baseResults, "pref"), filters.pref)}
      ${filterSelect("メーカー", "maker", uniqueValues(baseResults, "maker"), filters.maker)}
      ${filterSelect("カテゴリ", "category", uniqueValues(baseResults, "category"), filters.category)}
      <button type="submit">絞り込む</button>
      <a href="#search/${encodeURIComponent(query)}">解除</a>
    </form>
  `;
}

function entryStampLabel(value) {
  return {
    updated: "更新済",
    removed: "撤去済"
  }[value] || "";
}

function entryStampMarkup(value) {
  const label = entryStampLabel(value);
  return label ? `<span class="entry-stamp stamp-${value}">${label}</span>` : "";
}

function newEntryBadge(entry, genre) {
  const updateDate = String(entry.updatedAt || "").slice(0, 10);
  const pref = genre === "signs" ? (entry.prefecture || entry.pref || "") : (entry.pref || "");
  return data.prefectures.includes(pref) && updateDate && updateDate === latestUpdateDates[genre]
    ? '<span class="entry-new-badge">NEW</span>'
    : "";
}

function entryCard(entry) {
  return `
    <a class="entry-card" href="#entry/${entry.id}">
      ${imageThumb(entry.coverImage, "entry-thumb tone-0")}
      <div>
        <p class="meta">${entry.pref || "都道府県未入力"} / ${makerDisplay(entry)}</p>
        <div class="entry-title-row">
          <h3 class="card-title-viewport">${cardTitleMarkup(entry.title)}</h3>
          ${entryStampMarkup(entry.stamp)}
          ${newEntryBadge(entry, "signals")}
        </div>
        <p class="location-line">${entry.city || "市区町村未入力"} / ${intersectionText(entry)}</p>
        <p>${entry.summary || "説明はまだありません。"}</p>
        <span>#${categoryText(entryCategories(entry))}</span>
      </div>
    </a>
  `;
}

function home(mapMode = "signals") {
  const heroItems = topImages().length ? topImages() : data.heroImages;
  const settings = siteSettings();
  const showSigns = mapMode === "signs";
  const mapEntries = showSigns ? savedSignEntries() : savedEntries();
  const mapPref = (entry) => showSigns ? (entry.prefecture || entry.pref || "") : entry.pref;
  const mapShapes = [
    { pref: "北海道", region: "hokkaido", type: "polygon", points: "400,0 520,0 520,80 380,80 380,60 400,60", cx: 460, cy: 40, bounds: [380, 0, 520, 80] },
    { pref: "青森県", region: "tohoku", x: 420, y: 110, width: 80, height: 32 }, { pref: "秋田県", region: "tohoku", x: 420, y: 142, width: 40, height: 42 }, { pref: "岩手県", region: "tohoku", x: 460, y: 142, width: 40, height: 42 },
    { pref: "山形県", region: "tohoku", x: 420, y: 184, width: 40, height: 42 }, { pref: "宮城県", region: "tohoku", x: 460, y: 184, width: 40, height: 42 }, { pref: "福島県", region: "tohoku", x: 420, y: 226, width: 80, height: 40 },
    { pref: "新潟県", region: "chubu", type: "polygon", points: "400,216 420,216 420,266 340,266 340,236 400,236", cx: 380, cy: 252, bounds: [340, 216, 420, 266] },
    { pref: "富山県", region: "chubu", x: 300, y: 236, width: 40, height: 30 }, { pref: "石川県", region: "chubu", x: 270, y: 216, width: 30, height: 50 }, { pref: "福井県", region: "chubu", x: 230, y: 266, width: 70, height: 30 },
    { pref: "岐阜県", region: "chubu", x: 300, y: 266, width: 40, height: 80 }, { pref: "長野県", region: "chubu", type: "polygon", points: "340,266 380,266 380,346 360,346 360,376 340,376", cx: 360, cy: 315, bounds: [340, 266, 380, 376] },
    { pref: "山梨県", region: "chubu", x: 360, y: 346, width: 50, height: 30 }, { pref: "愛知県", region: "chubu", x: 300, y: 346, width: 40, height: 60 }, { pref: "静岡県", region: "chubu", x: 340, y: 376, width: 60, height: 30 },
    { pref: "群馬県", region: "kanto", x: 380, y: 266, width: 40, height: 40 }, { pref: "栃木県", region: "kanto", x: 420, y: 266, width: 40, height: 40 }, { pref: "埼玉県", region: "kanto", x: 380, y: 306, width: 80, height: 40 }, { pref: "茨城県", region: "kanto", x: 460, y: 266, width: 40, height: 80, cx: 480, cy: 306 },
    { pref: "東京都", region: "kanto", x: 410, y: 346, width: 50, height: 30 }, { pref: "神奈川県", region: "kanto", x: 400, y: 376, width: 60, height: 30 }, { pref: "千葉県", region: "kanto", x: 460, y: 346, width: 30, height: 60 },
    { pref: "兵庫県", region: "kinki", x: 180, y: 266, width: 30, height: 80 }, { pref: "京都府", region: "kinki", type: "polygon", points: "210,266 230,266 230,296 270,296 270,326 210,326", cx: 240, cy: 312, bounds: [210, 266, 270, 326] },
    { pref: "滋賀県", region: "kinki", x: 270, y: 296, width: 30, height: 30 }, { pref: "大阪府", region: "kinki", x: 210, y: 326, width: 30, height: 46 }, { pref: "奈良県", region: "kinki", x: 240, y: 326, width: 30, height: 46 },
    { pref: "三重県", region: "kinki", x: 270, y: 326, width: 30, height: 80 }, { pref: "和歌山県", region: "kinki", x: 210, y: 372, width: 60, height: 34 },
    { pref: "山口県", region: "chugoku", x: 90, y: 266, width: 30, height: 80 }, { pref: "島根県", region: "chugoku", x: 120, y: 266, width: 30, height: 40 }, { pref: "広島県", region: "chugoku", x: 120, y: 306, width: 30, height: 40 },
    { pref: "鳥取県", region: "chugoku", x: 150, y: 266, width: 30, height: 40 }, { pref: "岡山県", region: "chugoku", x: 150, y: 306, width: 30, height: 40 },
    { pref: "愛媛県", region: "shikoku", x: 90, y: 358, width: 50, height: 24 }, { pref: "香川県", region: "shikoku", x: 140, y: 358, width: 50, height: 24 }, { pref: "高知県", region: "shikoku", x: 90, y: 382, width: 50, height: 24 }, { pref: "徳島県", region: "shikoku", x: 140, y: 382, width: 50, height: 24 },
    { pref: "佐賀県", region: "kyushu", x: 0, y: 266, width: 40, height: 34 }, { pref: "長崎県", region: "kyushu", x: 0, y: 300, width: 40, height: 34 }, { pref: "福岡県", region: "kyushu", x: 40, y: 266, width: 40, height: 54 },
    { pref: "熊本県", region: "kyushu", x: 0, y: 334, width: 40, height: 46 }, { pref: "大分県", region: "kyushu", x: 40, y: 320, width: 40, height: 30 }, { pref: "宮崎県", region: "kyushu", x: 40, y: 350, width: 40, height: 30 },
    { pref: "鹿児島県", region: "kyushu", x: 0, y: 380, width: 70, height: 26 }, { pref: "沖縄県", region: "okinawa", x: 0, y: 420, width: 40, height: 30 }
  ];
  const regionColors = {
    hokkaido: "#1e50a2", tohoku: "#0095d9", chubu: "#82ae46", kanto: "#2e8b57", kinki: "#ee7800",
    chugoku: "#c53d43", shikoku: "#e95295", kyushu: "#c53d43", okinawa: "#e95295"
  };
  const registeredEntries = mapEntries.filter((entry) => data.prefectures.includes(mapPref(entry)));
  const registeredPrefectureCount = new Set(registeredEntries.map(mapPref)).size;
  const entriesByPref = new Map(data.prefectures.map((pref) => [pref, registeredEntries.filter((entry) => mapPref(entry) === pref)]));
  const latestDate = registeredEntries.reduce((latest, entry) => {
    const date = String(entry.updatedAt || "").slice(0, 10);
    return date > latest ? date : latest;
  }, "");
  const latestPrefs = new Set(latestDate
    ? registeredEntries.filter((entry) => String(entry.updatedAt || "").slice(0, 10) === latestDate).map(mapPref)
    : []);
  const latestPrefText = latestPrefs.size ? Array.from(latestPrefs).join("・") : "まだありません";
  const prefectureTiles = mapShapes.map((shape) => {
    const { pref, region } = shape;
    const entries = entriesByPref.get(pref) || [];
    const active = entries.length > 0;
    const isLatest = latestPrefs.has(pref);
    const shortName = pref === "北海道" ? pref : pref.replace(/[都道府県]$/, "");
    const fill = active ? regionColors[region] : "#e2e8f0";
    const textColor = active ? "#ffffff" : "#475569";
    const geometry = shape.type === "polygon"
      ? `<polygon points="${shape.points}" fill="${fill}" stroke="#ffffff" stroke-width="2"/>`
      : `<rect x="${shape.x}" y="${shape.y}" width="${shape.width}" height="${shape.height}" fill="${fill}" stroke="#ffffff" stroke-width="2"/>`;
    const bounds = shape.bounds || [shape.x, shape.y, shape.x + shape.width, shape.y + shape.height];
    const cx = shape.cx ?? (bounds[0] + bounds[2]) / 2;
    const cy = shape.cy ?? (bounds[1] + bounds[3]) / 2;
    const boxWidth = bounds[2] - bounds[0];
    const boxHeight = bounds[3] - bounds[1];
    const fontSize = Math.min(12, Math.max(7, Math.min(boxWidth / (Math.max(shortName.length, 2) + 0.2), boxHeight * 0.42)));
    const title = `<title>${escapeHtml(pref)}${active ? `：${entries.length}件` : "：まだ登録がありません"}</title>`;
    const label = `<text class="pref-map-name" x="${cx}" y="${cy}" fill="${textColor}" font-size="${fontSize}" text-anchor="middle" dominant-baseline="middle">${escapeHtml(shortName)}</text>`;
    const badgeWidth = Math.min(28, Math.max(18, boxWidth * 0.38));
    const badgeHeight = Math.min(12, Math.max(9, boxHeight * 0.28));
    const badge = isLatest
      ? `<g class="pref-map-new" aria-label="最新更新"><rect x="${bounds[2] - badgeWidth - 2}" y="${bounds[1] + 2}" width="${badgeWidth}" height="${badgeHeight}" rx="2"/><text x="${bounds[2] - badgeWidth / 2 - 2}" y="${bounds[1] + 2 + badgeHeight / 2}" text-anchor="middle" dominant-baseline="middle">NEW</text></g>`
      : "";
    const content = `${title}${geometry}${label}${badge}`;
    return active
      ? `<a href="${showSigns ? "#signs/" + encodeURIComponent(pref) : "#pref/" + encodeURIComponent(pref)}" aria-label="${pref}のページへ（${entries.length}件）">${content}</a>`
      : `<g class="pref-map-unregistered" aria-label="${pref}：まだ登録がありません">${content}</g>`;
  }).join("");
  app.innerHTML = `
    <section class="hero">
      <div class="hero-copy">
        <h1>${settings.heroTitle}</h1>
        <p>${settings.heroText}</p>
      </div>
      <div class="hero-gallery">
        <span class="hero-gallery-label">ピックアップ画像</span>
        <div class="hero-slideshow" data-hero-slideshow>
          <div class="hero-slides" aria-live="polite">
            ${heroItems.map((item, index) => `<div class="hero-slide" data-hero-slide="${index}" aria-hidden="${index !== 0}"${index ? " hidden" : ""}>${visualCard(item)}</div>`).join("")}
          </div>
          <div class="hero-slideshow-controls"${heroItems.length < 2 ? " hidden" : ""}>
            <button class="hero-slide-arrow" type="button" data-hero-prev aria-label="前のピックアップ画像">${signalArrowIcon("left")}</button>
            <div class="hero-slide-dots" aria-label="画像を選択">
              ${heroItems.map((_, index) => `<button type="button" data-hero-dot="${index}" aria-label="${index + 1}枚目を表示" aria-current="${index === 0 ? "true" : "false"}"><span aria-hidden="true"></span></button>`).join("")}
            </div>
            <button class="hero-slide-arrow" type="button" data-hero-next aria-label="次のピックアップ画像">${signalArrowIcon("right")}</button>
          </div>
        </div>
      </div>
    </section>

    <section class="entry-split" aria-label="コーナー選択">
      <a class="big-entry signal-entry" href="#signals">
        <span>信号機</span>
        <strong>都道府県別・基礎用語・紹介一覧</strong>
      </a>
      <a class="big-entry sign-entry" href="#signs">
        <span>道路標識</span>
        <strong>標識コーナーは準備中</strong>
      </a>
    </section>

    <section class="section-block prefecture-map-section" aria-labelledby="prefecture-map-title">
      <div class="section-heading">
        <p class="eyebrow">47 Prefectures</p>
        <div class="prefecture-map-title-row">
          <h2 id="prefecture-map-title">都道府県から${showSigns ? "道路標識" : "信号機"}を探す</h2>
          <nav class="map-mode-tabs" aria-label="地図の表示">
            <a href="#home/map/signals"${showSigns ? "" : ' aria-current="page"'}>信号機</a>
            <a href="#home/map/signs"${showSigns ? ' aria-current="page"' : ""}>道路標識</a>
          </nav>
        </div>
        <p>現在 ${registeredPrefectureCount} / 47 都道府県 公開中（全${mapEntries.length}件）</p>
        <p>最新更新の都道府県：<strong>${escapeHtml(latestPrefText)}</strong>${latestDate ? `（${latestDate.replace(/-/g, ".")}）` : ""}</p>
      </div>
      <svg class="prefecture-map-svg" viewBox="0 0 530 460" role="group" aria-label="47都道府県 ブロック日本地図" style="width: 100%; max-width: 760px; height: auto; display: block; margin: 0 auto;">${prefectureTiles}</svg>
      <p class="prefecture-map-legend"><span class="legend-swatch region-hokkaido"></span>北海道 <span class="legend-swatch region-tohoku"></span>東北 <span class="legend-swatch region-kanto"></span>関東 <span class="legend-swatch region-chubu"></span>中部 <span class="legend-swatch region-kinki"></span>近畿 <span class="legend-swatch region-chugoku"></span>中国 <span class="legend-swatch region-shikoku"></span>四国 <span class="legend-swatch region-kyushu"></span>九州・沖縄 <span class="legend-swatch is-empty"></span>未登録 <span class="pref-map-new legend-new">NEW</span>最新更新</p>
    </section>

    <section class="section-block compact-section">
      <div class="section-heading">
        <p class="eyebrow">Search</p>
        <h2>サイト内を探す</h2>
      </div>
      ${searchForm()}
      ${advancedSearchForm()}
    </section>

    ${nationwideSearchLinks()}

    <section class="info-buttons" aria-label="案内">
      ${infoPageDefinitions.map((page) => `<a href="#info/${page.id}">${escapeHtml(settings[page.titleKey] || page.defaultTitle)}</a>`).join("")}
    </section>

    <section class="section-block">
      <div class="section-heading">
        <p class="eyebrow">Latest</p>
        <h2>最近更新した画像</h2>
        <p>信号機・道路標識を合わせて、新しい順に表示します。</p>
      </div>
      <div class="update-grid">${updateCards()}</div>
      <button class="more-updates-button" id="moreUpdatesButton" type="button">もっと見る</button>
    </section>
  `;
}

function infoPage(id) {
  const page = infoPageDefinitions.find((item) => item.id === id);
  if (!page) return home();
  const settings = siteSettings();
  const title = settings[page.titleKey] || page.defaultTitle;
  const body = String(settings[page.bodyKey] || "").trim();
  app.innerHTML = `
    <section class="page-head">
      ${breadcrumbs([{ label: "トップ", href: "#home" }, { label: title }])}
      <p class="eyebrow">${page.eyebrow}</p>
      <h1>${escapeHtml(title)}</h1>
    </section>
    <section class="section-block info-page-content">
      ${body ? `<p>${escapeHtml(body).replace(/\r?\n/g, "<br>")}</p>` : `<p class="empty-note">本文はまだありません。</p>`}
    </section>
  `;
}

function signals() {
  const settings = siteSettings();
  const entriesByPref = savedEntries().reduce((result, entry) => {
    if (!result[entry.pref]) result[entry.pref] = entry;
    return result;
  }, {});
  const prefImageSettings = prefImages();
  const regions = [
    { name: "北海道・東北", prefectures: ["北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県"] },
    { name: "関東", prefectures: ["茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県"] },
    { name: "中部", prefectures: ["新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県", "静岡県", "愛知県"] },
    { name: "近畿", prefectures: ["三重県", "滋賀県", "京都府", "大阪府", "兵庫県", "奈良県", "和歌山県"] },
    { name: "中国", prefectures: ["鳥取県", "島根県", "岡山県", "広島県", "山口県"] },
    { name: "四国", prefectures: ["徳島県", "香川県", "愛媛県", "高知県"] },
    { name: "九州・沖縄", prefectures: ["福岡県", "佐賀県", "長崎県", "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県"] }
  ];
  const prefectureCards = regions.map((region) => {
    const cards = region.prefectures.filter((pref) => data.prefectures.includes(pref));
    if (!cards.length) return "";
    return `<section class="prefecture-region" aria-label="${region.name}">
      <div class="section-heading"><h3>${region.name}</h3></div>
      <div class="pref-grid">${cards.map((pref) => {
        const index = data.prefectures.indexOf(pref);
        const entry = entriesByPref[pref];
        const cover = prefImageSettings[pref]?.cover;
        return `<a class="pref-card" href="#pref/${encodeURIComponent(pref)}">
          ${imageThumb(cover?.image || entry?.coverImage, `pref-image tone-${index % 5}`)}
          <span>${pref}</span>
        </a>`;
      }).join("")}</div>
    </section>`;
  }).join("");
  app.innerHTML = `
    <section class="page-head">
      ${breadcrumbs([{ label: "トップ", href: "#home" }, { label: "信号機" }])}
      <p class="eyebrow">Signals</p>
      <h1>信号機</h1>
      <p>47都道府県から探す、基礎用語を見る、最近の紹介を見る。</p>
      ${searchForm()}
      ${advancedSearchForm()}
    </section>

    <section class="section-block">
      <div class="section-heading">
        <h2>都道府県から探す</h2>
        <p>${settings.signalsPrefListText}</p>
      </div>
      ${prefectureCards}
    </section>

    <section class="section-block">
      <div class="section-heading">
        <h2>基礎用語</h2>
        <p>${settings.signalsTermsText}</p>
      </div>
      <div class="term-grid">
        <a href="#terms">基礎用語を見る</a>
      </div>
    </section>
  `;
}

function prefPage(pref) {
  const settings = siteSettings();
  const entries = savedEntries().filter((entry) => entry.pref === pref);
  const categories = Array.from(new Set(categoriesForPref(pref).map(categoryParentPath)));
  const manualPickups = prefImages()[pref]?.pickups || [];
  const pickups = manualPickups.length ? manualPickups : entries.slice(0, 3);
  app.innerHTML = `
    <section class="page-head">
      ${breadcrumbs([{ label: "トップ", href: "#home" }, { label: "信号機", href: "#signals" }, { label: pref }])}
      <p class="eyebrow">Prefecture</p>
      <h1>${pref}の信号機</h1>
      <p>${settings.prefPageLeadText}</p>
    </section>
    ${signalBackToTop()}

    <section class="pickup-row">
      ${(pickups.length ? pickups : [1, 2, 3]).map((item, index) => {
        const entry = typeof item === "object" ? item : null;
        const linkedEntry = entry?.id
          ? entry
          : entry?.entryId
            ? entries.find((savedEntry) => savedEntry.id === entry.entryId)
            : entries.find((savedEntry) => {
                const sameTitle = entry?.title && savedEntry.title === entry.title;
                const sameImage = entry?.image && (savedEntry.image === entry.image || savedEntry.coverImage === entry.image);
                return sameTitle || sameImage;
              });
        const link = linkedEntry?.id ? `#entry/${linkedEntry.id}` : "";
        const content = `
          ${imageThumb(entry?.image || entry?.coverImage, "pickup-image")}
          <strong>${entry?.title || linkedEntry?.title || `ピックアップ ${index + 1}`}</strong>
        `;
        return `
          ${link ? `<a class="pickup-card" href="${link}">${content}</a>` : `<article>${content}</article>`}`;
      }).join("")}
    </section>

    <section class="section-block">
      <div class="section-heading">
        <h2>カテゴリ</h2>
        <p>${settings.prefCategoryText}</p>
      </div>
      <div class="category-buttons">
        ${(categories.length ? categories : ["準備中"]).map((cat) => `<a href="#category/${encodeURIComponent(pref)}/${encodeURIComponent(cat)}">${cat}</a>`).join("")}
      </div>
    </section>

    <section class="section-block">
      <div class="section-heading">
        <h2>${pref}の紹介カード</h2>
        <p>${settings.prefCardListText}</p>
      </div>
      <div class="card-grid">
        ${entries.length ? entries.map(entryCard).join("") : `<article class="empty-card"><p>まだ紹介がありません。</p></article>`}
      </div>
    </section>
  `;
}

function categoryPage(pref, cat) {
  const settings = siteSettings();
  const children = categoryChildren(pref, cat);
  const isChild = cat.includes(" > ");
  const entries = savedEntries().filter((entry) => entry.pref === pref && entryCategories(entry).includes(cat));
  const makers = entries.length
    ? Array.from(new Set(entries.map(makerGroup)))
    : ["日本信号", "京三製作所", "コイト電工"];
  app.innerHTML = `
    <section class="page-head">
      ${breadcrumbs([{ label: "トップ", href: "#home" }, { label: "信号機", href: "#signals" }, { label: pref, href: `#pref/${encodeURIComponent(pref)}` }, { label: cat }])}
      <p class="eyebrow">${pref}</p>
      <h1>${cat}</h1>
      <p>${settings.categoryPageLeadText}</p>
    </section>
    ${signalBackToTop()}
    ${children.length && !isChild ? `<section class="section-block"><div class="section-heading"><h2>${cat}の分類</h2><p>分類を選んでください。</p></div><div class="category-buttons">${children.map((child) => {
      const childName = child.slice(cat.length + 3);
      return `<a href="#category/${encodeURIComponent(pref)}/${encodeURIComponent(child)}">${childName}</a>`;
    }).join("")}</div></section>` : ""}
    ${children.length && !isChild ? `<p class="category-parent-note">${cat}全体の紹介</p>` : ""}
    ${entries.length || !children.length || isChild ? `<section class="maker-list">
      ${makers.map((maker, makerIndex) => `
        <div class="maker-section">
          <h2>${maker}</h2>
          <div class="card-grid">
            ${(entries.length ? entries.filter((entry) => makerGroup(entry) === maker) : [1, 2]).map((entryOrNumber, n) => {
              const entry = typeof entryOrNumber === "object" ? entryOrNumber : null;
              return `
              <a class="entry-card" href="#entry/${entry ? entry.id : `${makerIndex}-${n}`}">
                  ${imageThumb(entry?.coverImage, `entry-thumb tone-${(makerIndex + n) % 5}`)}
                  <div>
                    <p class="meta">${pref} / ${entry ? makerDisplay(entry) : maker}</p>
                  <div class="entry-title-row">
                    <h3 class="card-title-viewport">${cardTitleMarkup(entry?.title || `${cat} サンプル ${n + 1}`)}</h3>
                    ${entry ? entryStampMarkup(entry.stamp) : ""}
                  </div>
                  ${entry ? `<p class="location-line">${entry.city || "市区町村未入力"} / ${intersectionText(entry)}</p>` : ""}
                  <p>${entry?.summary || "カードを押すと、写真・住所・リンク・解説をまとめた1件ページへ進みます。"}</p>
                  <span>#${cat}</span>
                </div>
              </a>`;
            }).join("")}
          </div>
        </div>
      `).join("")}
    </section>` : ""}
  `;
}

function photoImage(photo) {
  if (photo.image) {
    return zoomButton(photo.image, photo.name, `<img src="${photo.image}" alt="">`);
  }
  return `<div class="photo-placeholder placeholder-custom"><span>${siteSettings().placeholderText}</span></div>`;
}

function groupedPhotosByUsage(photos) {
  return photos.reduce((result, photo) => {
    const usage = photo.usage || "";
    if (!result[usage]) result[usage] = [];
    result[usage].push(photo);
    return result;
  }, {});
}

function randomSample(items) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  if (shuffled.length <= 3) return shuffled;
  const count = 3 + Math.floor(Math.random() * (Math.min(5, shuffled.length) - 2));
  return shuffled.slice(0, count);
}

function relatedSignalSection(title, entries) {
  const picked = randomSample(entries);
  if (!picked.length) return "";
  return `
    <section class="related-section">
      <h2>${escapeHtml(title)}</h2>
      <div class="related-entry-grid">
        ${picked.map((item) => `<a class="related-entry-card" href="?entry=${encodeURIComponent(item.id)}" data-query-entry="${escapeHtml(item.id)}">
          ${imageThumb(item.coverImage, "entry-thumb tone-0")}
          <strong>${escapeHtml(item.title || "タイトル未入力")}</strong>
          <small>${escapeHtml([item.pref, ...entryCategories(item)].filter(Boolean).join(" / "))}</small>
        </a>`).join("")}
      </div>
    </section>
  `;
}

function linkedSignalSection(entries) {
  if (!entries.length) return "";
  return `
    <section class="related-section linked-intersection-section">
      <h2>この交差点にある他の灯器</h2>
      <div class="related-entry-grid">
        ${entries.map((item) => `<a class="related-entry-card" href="#entry/${encodeURIComponent(item.id)}">
          ${imageThumb(item.coverImage, "entry-thumb tone-0")}
          <strong>${escapeHtml(item.title || "タイトル未入力")}</strong>
          <small>${escapeHtml([item.pref, ...entryCategories(item)].filter(Boolean).join(" / "))}</small>
        </a>`).join("")}
      </div>
    </section>
  `;
}

function signalArrowIcon(direction, enabled = true) {
  const facing = direction === "right" ? "is-right" : "is-left";
  return `<img class="signal-arrow-lens ${facing}${enabled ? " is-lit" : " is-off"}" src="images/banner/arrow-left.png.png" alt="" aria-hidden="true" draggable="false">`;
}

function signalNavItem(label, direction, href, disabled = false, extraClass = "") {
  const icon = signalArrowIcon(direction, !disabled);
  if (disabled) return `<span class="signal-nav-item is-disabled ${extraClass}" aria-disabled="true">${icon}<span>${escapeHtml(label)}</span></span>`;
  return `<a class="signal-nav-item ${extraClass}" href="${href}">${icon}<span>${escapeHtml(label)}</span></a>`;
}

function signalBackToTop() {
  return `<nav class="signal-page-navigation signal-page-navigation-single" aria-label="ページ移動">${signalNavItem("トップへ戻る", "left", "#home")}</nav>`;
}

function signalDetailNavigation(entry, allEntries) {
  const categories = entryCategories(entry);
  const samePrefAndCategory = allEntries.filter((item) => item.pref === entry.pref && entryCategories(item).some((name) => categories.includes(name)));
  const samePref = allEntries.filter((item) => item.pref === entry.pref);
  const sameCategory = allEntries.filter((item) => entryCategories(item).some((name) => categories.includes(name)));
  const pools = [samePrefAndCategory, samePref, sameCategory, allEntries];
  const pool = pools.find((items) => items.length > 1) || [];
  const currentIndex = pool.findIndex((item) => item.id === entry.id);
  const previous = currentIndex >= 0 ? pool[(currentIndex - 1 + pool.length) % pool.length] : null;
  const next = currentIndex >= 0 ? pool[(currentIndex + 1) % pool.length] : null;
  const listHref = categories.length
    ? `#category/${encodeURIComponent(entry.pref)}/${encodeURIComponent(categories[0])}`
    : `#pref/${encodeURIComponent(entry.pref)}`;
  return `<nav class="signal-page-navigation signal-entry-navigation" aria-label="信号機の前後移動">
    ${signalNavItem("前の信号機", "left", previous ? `#entry/${encodeURIComponent(previous.id)}` : "", !previous)}
    ${signalNavItem("一覧へ戻る", "left", listHref, false, "is-list-return")}
    ${signalNavItem("次の信号機", "right", next ? `#entry/${encodeURIComponent(next.id)}` : "", !next)}
  </nav>`;
}

function bindNationwideSearchToggle() {
  const section = document.querySelector(".nationwide-search-section");
  const button = section?.querySelector(".nationwide-search-toggle");
  if (!section || !button) return;
  const hasHiddenOptions = Array.from(section.querySelectorAll(".nationwide-search-links"))
    .some((group) => group.querySelectorAll("a").length > 3);
  button.hidden = !hasHiddenOptions;
  button.addEventListener("click", () => {
    const expanded = section.classList.toggle("is-expanded");
    button.setAttribute("aria-expanded", String(expanded));
    button.textContent = expanded ? "閉じる" : "もっと見る";
  });
}

function entryPage(id) {
  const entry = savedEntries().find((item) => item.id === id);
  if (!entry) {
    app.innerHTML = `
      <section class="page-head">
        <p class="eyebrow">Entry</p>
        <h1>紹介が見つかりません</h1>
        <p>管理画面で公開として保存した紹介は、ここに表示されます。</p>
      </section>
    `;
    return;
  }

  const usageGroups = groupedPhotosByUsage(entry.detailPhotos || []);
  const categories = entryCategories(entry);
  const primaryCategory = categories[0] || entry.category || "";
  const otherEntries = savedEntries().filter((item) => item.id !== entry.id);
  const relatedIds = new Set(entry.relatedEntryIds || []);
  const linkedEntries = otherEntries.filter((item) => item.pref === entry.pref
    && (relatedIds.has(item.id) || (item.relatedEntryIds || []).includes(entry.id)));
  const samePref = otherEntries.filter((item) => item.pref === entry.pref);
  const categorySet = new Set(categories);
  const sameCategory = categorySet.size
    ? otherEntries.filter((item) => entryCategories(item).some((category) => categorySet.has(category)))
    : [];
  const postUrl = `https://mlp-traffic-signal-site.mlp-traffic-signal-site.workers.dev/?entry=${encodeURIComponent(entry.id)}`;
  const postText = `【${entry.pref}】${entry.title}（${makerDisplay(entry)}）`;
  const postHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(postText)}&url=${encodeURIComponent(postUrl)}`;

  app.innerHTML = `
    <section class="page-head">
      ${breadcrumbs([{ label: "トップ", href: "#home" }, { label: "信号機", href: "#signals" }, { label: entry.pref, href: `#pref/${encodeURIComponent(entry.pref)}` }, { label: primaryCategory || "カテゴリ", href: `#category/${encodeURIComponent(entry.pref)}/${encodeURIComponent(primaryCategory)}` }, { label: entry.title }])}
      <p class="eyebrow">${entry.pref} / ${categoryText(categories)}</p>
      <h1>${entry.title}</h1>
      <p>${entry.summary || ""}</p>
    </section>

    <article class="public-detail">
      <div class="public-cover">${zoomButton(entry.coverImage, `${entry.title || "信号機"}（代表写真）`, imageThumb(entry.coverImage, "entry-thumb tone-0"))}</div>
      ${Object.entries(usageGroups).map(([usage, photos]) => `
        <section>
          ${usage ? `<h2>${escapeHtml(usage)}</h2>` : ""}
          <div class="detail-photo-grid">
            ${photos.map((photo) => `
              <figure>
                ${photoImage(photo)}
                <figcaption>
                  <strong>${photo.name || "写真名未入力"}</strong>
                  <span>${photo.group || "その他"}${photo.tags ? ` / ${photo.tags}` : ""}</span>
                </figcaption>
              </figure>
            `).join("")}
          </div>
        </section>
      `).join("")}
      <dl>
        <div><dt>メーカー</dt><dd>${makerDisplay(entry)}</dd></div>
        <div><dt>交差点名</dt><dd>${intersectionText(entry)}</dd></div>
        <div><dt>住所</dt><dd>${entry.address || "未入力"}</dd></div>
        <div><dt>Google Map</dt><dd>${entry.map ? `<a href="${entry.map}" target="_blank" rel="noreferrer">地図を開く</a>` : "未入力"}</dd></div>
        <div><dt>動画</dt><dd>${entry.video ? videoLinkMarkup(entry.video, entry.title) : "未入力"}</dd></div>
      </dl>
      <section>
        <h2>解説</h2>
        <p>${entry.body || "解説はまだありません。"}</p>
      </section>
    </article>
    <div class="entry-share-actions"><a class="x-post-button" href="${postHref}" target="_blank" rel="noopener noreferrer">𝕏 この信号機をポストする</a></div>
    ${signalDetailNavigation(entry, savedEntries())}
    ${linkedSignalSection(linkedEntries)}
    ${relatedSignalSection("同じ都道府県の別の信号機", samePref)}
    ${relatedSignalSection("同じカテゴリの別の信号機", sameCategory)}
  `;
  bindYoutubeThumbnails(app);
  bindZoomableImages();
}

function signs(prefectureFilter = "") {
  const entries = savedSignEntries().filter((entry) => !prefectureFilter || (entry.prefecture || entry.pref || "") === prefectureFilter);
  const legalClasses = ["案内標識", "警戒標識", "規制標識", "指示標識", "補助標識"];
  const cards = entries.length >= 2
    ? data.prefectures.map((prefecture) => ({
        prefecture,
        entries: entries.filter((entry) => (entry.prefecture || entry.pref || "") === prefecture)
      })).filter((group) => group.entries.length)
    : [];
  const unassigned = entries.filter((entry) => !(entry.prefecture || entry.pref));
  const unlistedPrefectures = entries.filter((entry) => {
    const prefecture = entry.prefecture || entry.pref || "";
    return prefecture && !data.prefectures.includes(prefecture);
  });
  const groupedMarkup = entries.length >= 2 ? [
    ...cards.map(({ prefecture, entries: items }) => `
      <section class="section-block">
        <div class="section-heading"><h2>${prefecture}</h2><p>${items.length}件</p></div>
        ${legalClasses.map((legalClass) => {
          const classified = items.filter((entry) => entry.legalClass === legalClass);
          return classified.length ? `<section class="section-block"><div class="section-heading"><h3>${legalClass}</h3></div><div class="card-grid">${classified.map(signCard).join("")}</div></section>` : "";
        }).join("")}
        ${items.some((entry) => !legalClasses.includes(entry.legalClass)) ? `<section class="section-block"><div class="section-heading"><h3>法令区分未設定</h3></div><div class="card-grid">${items.filter((entry) => !legalClasses.includes(entry.legalClass)).map(signCard).join("")}</div></section>` : ""}
      </section>
    `),
    unlistedPrefectures.length ? `<section class="section-block"><div class="section-heading"><h2>その他の都道府県名</h2><p>${unlistedPrefectures.length}件</p></div><div class="card-grid">${unlistedPrefectures.map(signCard).join("")}</div></section>` : "",
    unassigned.length ? `<section class="section-block"><div class="section-heading"><h2>都道府県未設定</h2><p>${unassigned.length}件</p></div><div class="card-grid">${unassigned.map(signCard).join("")}</div></section>` : ""
  ].join("") : `<div class="card-grid">${entries.map(signCard).join("")}</div>`;
  app.innerHTML = `
    <section class="page-head">
      ${breadcrumbs([{ label: "トップ", href: "#home" }, { label: "道路標識" }, ...(prefectureFilter ? [{ label: prefectureFilter }] : [])])}
      <p class="eyebrow">Road Signs</p>
      <h1>${escapeHtml(prefectureFilter ? `${prefectureFilter}の道路標識` : "道路標識")}</h1>
      <p>標識の紹介を掲載しています。</p>
      <div class="page-actions"><a class="primary-link" href="#sign-catalog">法令別図鑑</a></div>
    </section>
    ${groupedMarkup}
    ${entries.length ? "" : `<section class="empty-state"><h2>標識の紹介は準備中です</h2><p>管理画面から最初の1件を追加できます。</p></section>`}
  `;
}

function signCard(entry) {
  const classification = [entry.legalClass, entry.legalNumber ? `(${entry.legalNumber})` : "", ...(entry.categories || (entry.category ? [entry.category] : []))].filter(Boolean).join(" / ");
  const imageSet = Array.isArray(entry.cardImages) && entry.cardImages.length ? entry.cardImages : (entry.coverImage ? [entry.coverImage] : []);
  return `<a class="entry-card" href="#sign-entry/${encodeURIComponent(entry.id)}">
    ${signCardMedia(imageSet)}
    <div><p class="meta">${entry.prefecture || entry.pref || "都道府県未設定"}${entry.area ? ` / ${entry.area}` : ""} / ${classification || "その他"}</p><div class="entry-title-row"><h3 class="card-title-viewport">${cardTitleMarkup(entry.title || "名称未入力")}</h3>${newEntryBadge(entry, "signs")}</div><p>${entry.summary || ""}</p></div>
  </a>`;
}

function signCardMedia(images) {
  if (!images.length) return placeholderThumb("entry-thumb tone-0");
  const visible = images.slice(0, 4);
  return `<div class="sign-card-gallery${visible.length > 1 ? " has-thumbnails" : ""}"><img class="sign-card-main-image" src="${images[0]}" alt="">${visible.length > 1 ? `<div class="sign-card-thumbnails">${visible.slice(1).map((image) => `<img src="${image}" alt="">`).join("")}${images.length > visible.length ? `<span>+${images.length - visible.length}</span>` : ""}</div>` : ""}</div>`;
}

function signCatalogHome() {
  const groups = window.MLP_SIGN_CATALOG?.classes || [];
  const images = signTypeImages();
  app.innerHTML = `
    <section class="page-head">
      ${breadcrumbs([{ label: "トップ", href: "#home" }, { label: "道路標識", href: "#signs" }, { label: "法令別図鑑" }])}
      <p class="eyebrow">Sign Guide</p>
      <h1>道路標識図鑑</h1>
      <p>法令上の5分類から標識を探せます。</p>
    </section>
    <section class="sign-catalog-grid">
      ${groups.map((group, index) => {
        const firstImage = group.signs.map(([number]) => images[group.name]?.[number]).find(Boolean) || "";
        const image = firstImage;
        return `<a class="sign-catalog-tile tone-${index}" href="#sign-catalog/${encodeURIComponent(group.name)}">${image ? `<img src="${image}" alt="">` : `<div class="sign-catalog-empty"><span>${group.name}</span><small>画像未設定</small></div>`}<div><h2>${group.name}</h2><p>${group.signs.length}種類</p></div></a>`;
      }).join("")}
    </section>
  `;
  bindZoomableImages();
}

function signCatalogCategory(className) {
  const group = (window.MLP_SIGN_CATALOG?.classes || []).find((item) => item.name === className);
  if (!group) return signCatalogHome();
  const images = signTypeImages();
  const entries = savedSignEntries().filter((entry) => entry.legalClass === group.name);
  app.innerHTML = `
    <section class="page-head">
      ${breadcrumbs([{ label: "トップ", href: "#home" }, { label: "道路標識", href: "#signs" }, { label: "法令別図鑑", href: "#sign-catalog" }, { label: group.name }])}
      <p class="eyebrow">Sign Guide</p>
      <h1>${group.name}</h1>
      <p>${group.signs.length}種類</p>
    </section>
    <section class="sign-law-list" aria-label="法令標識一覧">
      ${group.signs.map(([number, name]) => {
        const image = images[group.name]?.[number] || "";
        return `<article>${image ? `<img src="${image}" alt="${number} ${name}">` : `<div class="sign-law-placeholder">画像未登録</div>`}<span>(${number})</span><h2>${name}</h2></article>`;
      }).join("")}
    </section>
    ${entries.length ? `<section class="section-block"><div class="section-heading"><h2>掲載写真</h2><p>${entries.length}件</p></div><div class="card-grid">${entries.map(signCard).join("")}</div></section>` : ""}
    <nav class="signal-page-navigation signal-page-navigation-single" aria-label="ページ移動">${signalNavItem("図鑑の分類に戻る", "left", "#sign-catalog")}</nav>
  `;
  bindZoomableImages();
}

function signEntryPage(id) {
  const entry = savedSignEntries().find((item) => item.id === id);
  if (!entry) {
    app.innerHTML = `<section class="page-head"><h1>標識の紹介が見つかりません</h1>${signalNavItem("道路標識一覧へ戻る", "left", "#signs")}</section>`;
    return;
  }
  const categoryNames = entry.categories || (entry.category ? [entry.category] : []);
  app.innerHTML = `<section class="page-head">${breadcrumbs([{ label: "トップ", href: "#home" }, { label: "道路標識", href: "#signs" }, { label: entry.title }])}<p class="eyebrow">${entry.prefecture || entry.pref || ""} / ${entry.area || ""} / ${[entry.legalClass, entry.legalNumber ? `(${entry.legalNumber})` : "", ...categoryNames].filter(Boolean).join(" / ") || "その他"}</p><h1>${entry.title}</h1><p>${entry.summary || ""}</p></section>
    <article class="public-detail">
      ${entry.coverImage ? `<div class="public-cover">${zoomButton(entry.coverImage, `${entry.title || "道路標識"}（代表写真）`, `<img src="${entry.coverImage}" alt="">`)}</div>` : ""}
      ${(entry.photos || []).length ? `<section><h2>写真</h2><div class="detail-photo-grid">${entry.photos.map((photo) => `<figure>${zoomButton(photo.image, photo.name || "写真", `<img src="${photo.image}" alt="">`)}<figcaption><strong>${photo.name || "写真"}</strong>${photo.caption ? `<span>${photo.caption}</span>` : ""}</figcaption></figure>`).join("")}</div></section>` : ""}
      <dl><div><dt>都道府県</dt><dd>${entry.prefecture || entry.pref || "未入力"}</dd></div><div><dt>法令上の種別・番号</dt><dd>${entry.legalClass ? `${entry.legalClass} / ${entry.legalNumber} ${entry.legalName || ""}` : "法定外・未選択"}</dd></div><div><dt>掲載分類</dt><dd>${categoryNames.join("、") || "未設定"}</dd></div><div><dt>地域</dt><dd>${entry.area || "未入力"}</dd></div><div><dt>メーカー</dt><dd>${entry.maker || "未入力"}</dd></div><div><dt>住所</dt><dd>${entry.address || "未入力"}</dd></div><div><dt>地図</dt><dd>${entry.map ? `<a href="${entry.map}" target="_blank" rel="noreferrer">地図を開く</a>` : "未入力"}</dd></div><div><dt>動画</dt><dd>${entry.video ? videoLinkMarkup(entry.video, entry.title) : "未入力"}</dd></div></dl>
      <section><h2>解説</h2><p>${entry.body || "解説はありません。"}</p></section>
    </article>
    <nav class="signal-page-navigation signal-page-navigation-single" aria-label="ページ移動">${signalNavItem("標識一覧へ戻る", "left", "#signs")}</nav>`;
  bindYoutubeThumbnails(app);
  bindZoomableImages();
}

function termsHome() {
  const settings = siteSettings();
  app.innerHTML = `
    <section class="page-head">
      ${breadcrumbs([{ label: "トップ", href: "#home" }, { label: "信号機", href: "#signals" }, { label: "基礎用語" }])}
      <p class="eyebrow">Terms</p>
      <h1>基礎用語</h1>
      <p>${settings.termsHomeLeadText}</p>
    </section>

    <section class="entry-split term-entry-split" aria-label="基礎用語分類">
      <a class="big-entry term-entry lens-entry" href="#terms/lens">
        <span>レンズ</span>
        <strong>レンズ径、見え方、種類など</strong>
      </a>
      <a class="big-entry term-entry nickname-entry" href="#terms/nickname">
        <span>灯器の愛称</span>
        <strong>おにぎり、カマボコ、弁当箱など</strong>
      </a>
      <a class="big-entry term-entry glossary-entry" href="#terms/glossary">
        <span>用語集</span>
      </a>
    </section>
  `;
}

function termsPage(group) {
  const settings = siteSettings();
  const items = terms().filter((item) => item.group === group);
  app.innerHTML = `
    <section class="page-head">
      ${breadcrumbs([{ label: "トップ", href: "#home" }, { label: "信号機", href: "#signals" }, { label: "基礎用語", href: "#terms" }, { label: termGroupName(group) }])}
      <p class="eyebrow">Terms</p>
      <h1>${termGroupName(group)}</h1>
      <p>${settings.termsPageLeadText}</p>
    </section>

    <section class="term-list">
      ${items.length ? items.map((item) => `
        <article class="term-card">
          ${item.image ? zoomButton(item.image, item.title, `<img src="${item.image}" alt="">`) : `<div class="photo-placeholder"><span>画像</span></div>`}
          <div>
            <h2>${item.title}</h2>
            <p>${item.body || "説明はまだありません。"}</p>
            ${(item.extras || []).length ? `
              <dl class="term-detail-list">
                ${item.extras.map((extra) => `
                  <div>
                    <dt>${extra.label}</dt>
                    <dd>${extra.value}</dd>
                  </div>
                `).join("")}
              </dl>
            ` : ""}
          </div>
        </article>
      `).join("") : `
        <article class="term-card">
          <div class="photo-placeholder"><span>準備中</span></div>
          <div>
            <h2>${settings.termsEmptyTitle}</h2>
            <p>${settings.termsEmptyText}</p>
          </div>
        </article>
      `}
    </section>
  `;
  bindZoomableImages();
}

function searchPage(query = "", filterParts = []) {
  const params = new URLSearchParams(filterParts.join("&"));
  const filters = {
    pref: params.get("pref") || "",
    maker: params.get("maker") || "",
    category: params.get("category") || ""
  };
  const baseResults = searchEntries(query);
  const results = filterEntries(baseResults, filters);
  app.innerHTML = `
    <section class="page-head">
      ${breadcrumbs([{ label: "トップ", href: "#home" }, { label: "検索" }])}
      <p class="eyebrow">Search</p>
      <h1>検索</h1>
      <p>公開済みの紹介から、タイトル・都道府県・カテゴリ・メーカー・説明文などを探します。</p>
      ${searchForm(query)}
      ${advancedSearchForm()}
    </section>

    ${query ? `
      <section class="section-block compact-section">
        <div class="section-heading">
          <h2>絞り込み</h2>
          <p>検索結果を都道府県・メーカー・カテゴリで狭めます。</p>
        </div>
        ${filterForm(query, baseResults, filters)}
      </section>
    ` : ""}

    <section class="section-block">
      <div class="section-heading">
        <h2>${query ? `「${query}」の検索結果` : "キーワードを入力してください"}</h2>
        <p>${query ? `${baseResults.length}件中 ${results.length}件を表示しています。` : "例: 角型、日本信号、東京都、銘板"}</p>
      </div>
      <div class="card-grid">
        ${results.length ? results.map(entryCard).join("") : ""}
      </div>
    </section>
  `;
  bindSearchForms();
  bindFilterForms(query);
}

function advancedSearchPage(queryString = "") {
  const params = new URLSearchParams(queryString);
  const filters = {
    genre: params.get("genre") || "",
    pref: params.get("pref") || "",
    maker: params.get("maker") || "",
    category: params.get("category") || "",
    keywords: params.get("keywords") || "",
    tags: params.getAll("tag")
  };
  const results = allPublishedItems().filter((item) => {
    if (filters.genre && item.genre !== filters.genre) return false;
    if (filters.pref && item.pref !== filters.pref) return false;
    const makers = item.genre === "signals"
      ? [item.maker, item.producerMaker, item.nameplateMaker].filter(Boolean).flatMap(makerSearchWords)
      : [item.maker].filter(Boolean);
    if (filters.maker && !makers.includes(filters.maker)) return false;
    const categories = item.genre === "signals"
      ? entryCategories(item)
      : [...(item.categories || (item.category ? [item.category] : [])), item.legalClass].filter(Boolean);
    if (filters.category && !categories.includes(filters.category)) return false;
    const photoTags = item.genre === "signals"
      ? (item.detailPhotos || []).flatMap((photo) => String(photo.tags || "").split(/[,、]/).map((tag) => tag.trim()).filter(Boolean))
      : (item.photos || []).flatMap((photo) => String(photo.tags || "").split(/[,、]/).map((tag) => tag.trim()).filter(Boolean));
    if (filters.tags.some((tag) => !photoTags.includes(tag))) return false;
    const text = item.genre === "signals"
      ? entrySearchText(item)
      : [item.title, item.summary, item.body, item.pref, item.area, item.maker, item.legalClass, item.legalNumber,
          ...(item.categories || (item.category ? [item.category] : [])), ...(item.photos || []).flatMap((photo) => [photo.name, photo.caption, photo.tags])]
        .filter(Boolean).join(" ").toLowerCase();
    return filters.keywords.trim().toLowerCase().split(/[\s　]+/).filter(Boolean)
      .every((word) => expandKnowledgeTerms(word).some((term) => text.includes(term)));
  });
  app.innerHTML = `<section class="page-head">${breadcrumbs([{ label: "トップ", href: "#home" }, { label: "詳細検索" }])}<p class="eyebrow">Nationwide Search</p><h1>詳細条件で絞り込む</h1><p>選択した条件とキーワードはすべて同時に確認します。</p>${advancedSearchForm(filters)}</section>
    <section class="section-block"><div class="section-heading"><h2>検索結果</h2><p>${results.length}件</p></div><div class="card-grid">${results.map((item) => item.genre === "signals" ? entryCard(item) : signCard(item)).join("") || `<p class="empty-note">条件に合う掲載はありません。</p>`}</div></section>`;
}

function bindSearchForms() {
  document.querySelectorAll("[data-search-form]").forEach((form) => {
    if (form.dataset.searchBound) return;
    form.dataset.searchBound = "true";
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const query = new FormData(form).get("q")?.toString().trim() || "";
      location.hash = `#search/${encodeURIComponent(query)}`;
    });
  });
}

function bindAdvancedSearchForms() {
  document.querySelectorAll("[data-advanced-search-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const params = new URLSearchParams();
      ["genre", "pref", "maker", "category", "keywords"].forEach((key) => {
        const value = data.get(key)?.toString().trim();
        if (value) params.set(key, value);
      });
      data.getAll("tag").forEach((tag) => params.append("tag", String(tag)));
      location.hash = `#advanced-search/${encodeURIComponent(params.toString())}`;
    });
  });
}

function bindFilterForms(query) {
  document.querySelectorAll("[data-filter-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const params = new URLSearchParams();
      ["pref", "maker", "category"].forEach((key) => {
        const value = data.get(key)?.toString();
        if (value) params.set(key, value);
      });
      const suffix = params.toString() ? `/${params.toString()}` : "";
      location.hash = `#search/${encodeURIComponent(query)}${suffix}`;
    });
  });
}

let lightboxState = null;

function bindZoomableImages() {
  document.querySelectorAll("[data-zoom-src]").forEach((button) => {
    if (button.dataset.zoomBound) return;
    button.dataset.zoomBound = "true";
    button.addEventListener("click", () => {
      const scope = button.closest(".public-detail")
        || button.closest(".term-card")
        || button.closest(".term-list")
        || document.querySelector("#app");
      const buttons = Array.from(scope.querySelectorAll("[data-zoom-src]"));
      openLightbox(buttons, buttons.indexOf(button), button);
    });
  });
  protectImages();
}

function renderLightboxImage() {
  if (!lightboxState) return;
  const { lightbox, images, index } = lightboxState;
  const image = images[index];
  const img = lightbox.querySelector(".lightbox-image");
  img.src = image.src;
  img.alt = image.label;
  lightbox.querySelector(".lightbox-caption").textContent = image.label;
  lightbox.querySelector(".lightbox-count").textContent = `${index + 1} / ${images.length}`;
  const multiple = images.length > 1;
  lightbox.querySelector(".lightbox-prev").hidden = !multiple;
  lightbox.querySelector(".lightbox-next").hidden = !multiple;
  lightbox.querySelector(".lightbox-panel").setAttribute("aria-label", image.label);
}

function stepLightbox(amount) {
  if (!lightboxState || lightboxState.images.length < 2) return;
  const length = lightboxState.images.length;
  lightboxState.index = (lightboxState.index + amount + length) % length;
  renderLightboxImage();
}

function closeLightbox() {
  if (!lightboxState) return;
  const { lightbox, returnFocus } = lightboxState;
  lightboxState = null;
  lightbox.remove();
  if (returnFocus?.isConnected) {
    try { returnFocus.focus({ preventScroll: true }); } catch { returnFocus.focus(); }
  }
}

function openLightbox(buttons, startIndex, returnFocus) {
  if (!buttons.length || startIndex < 0) return;
  closeLightbox();
  const images = buttons.map((button) => ({
    src: button.dataset.zoomSrc,
    label: button.dataset.zoomLabel || "画像"
  }));
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.innerHTML = `
    <div class="lightbox-panel" role="dialog" aria-modal="true" aria-label="画像拡大表示">
      <button class="lightbox-close" type="button" aria-label="閉じる">閉じる</button>
      <div class="lightbox-viewer">
        <button class="lightbox-nav lightbox-prev" type="button" aria-label="前の画像" title="前の画像">${signalArrowIcon("left")}</button>
        <div class="lightbox-image-stage"><img class="lightbox-image" src="" alt=""></div>
        <button class="lightbox-nav lightbox-next" type="button" aria-label="次の画像" title="次の画像">${signalArrowIcon("right")}</button>
      </div>
      <div class="lightbox-controls"><span class="lightbox-count" aria-live="polite"></span></div>
      <p class="lightbox-caption"></p>
    </div>
  `;
  document.body.appendChild(lightbox);
  lightboxState = { lightbox, images, index: startIndex, returnFocus, touchStart: null };
  renderLightboxImage();
  lightbox.querySelector(".lightbox-close").focus();
  lightbox.querySelector(".lightbox-prev").addEventListener("click", () => stepLightbox(-1));
  lightbox.querySelector(".lightbox-next").addEventListener("click", () => stepLightbox(1));
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox || event.target.closest(".lightbox-close")) closeLightbox();
  });
  const stage = lightbox.querySelector(".lightbox-image-stage");
  stage.addEventListener("touchstart", (event) => {
    const touch = event.changedTouches[0];
    lightboxState.touchStart = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });
  stage.addEventListener("touchend", (event) => {
    if (!lightboxState?.touchStart) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - lightboxState.touchStart.x;
    const dy = touch.clientY - lightboxState.touchStart.y;
    lightboxState.touchStart = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) stepLightbox(dx < 0 ? 1 : -1);
  }, { passive: true });
  protectImages();
}

function protectImages() {
  document.querySelectorAll("img").forEach((image) => {
    image.setAttribute("draggable", "false");
    image.addEventListener("contextmenu", (event) => event.preventDefault());
    image.addEventListener("dragstart", (event) => event.preventDefault());
  });
}

function canonicalRouteParams() {
  const params = new URLSearchParams();
  if (!location.hash) {
    const current = new URLSearchParams(location.search);
    if (current.has("entry")) params.set("entry", current.get("entry"));
    else if (current.has("signEntry")) params.set("signEntry", current.get("signEntry"));
    else if (current.has("pref")) {
      params.set("pref", current.get("pref"));
      if (current.has("category")) params.set("category", current.get("category"));
    } else if (current.has("info")) params.set("info", current.get("info"));
    else if (current.has("signClass")) params.set("signClass", current.get("signClass"));
    else if (current.has("terms")) params.set("terms", current.get("terms"));
    else if (["signals", "signs", "sign-catalog", "terms"].includes(current.get("view"))) params.set("view", current.get("view"));
    return params;
  }
  const parts = location.hash.slice(1).split("/").map(decodeURIComponent);
  if (parts[0] === "signals" || parts[0] === "signs") params.set("view", parts[0]);
  else if (parts[0] === "sign-catalog") {
    if (parts[1]) params.set("signClass", parts[1]);
    else params.set("view", "sign-catalog");
  } else if (parts[0] === "pref" && parts[1]) params.set("pref", parts[1]);
  else if (parts[0] === "category" && parts[1] && parts[2]) {
    params.set("pref", parts[1]);
    params.set("category", parts[2]);
  } else if (parts[0] === "entry" && parts[1]) params.set("entry", parts[1]);
  else if (parts[0] === "sign-entry" && parts[1]) params.set("signEntry", parts[1]);
  else if (parts[0] === "info" && parts[1]) params.set("info", parts[1]);
  else if (parts[0] === "terms" && parts[1]) params.set("terms", parts[1]);
  else if (parts[0] === "terms") params.set("view", "terms");
  return params;
}

function updateCanonicalUrl() {
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.appendChild(canonical);
  }
  const query = canonicalRouteParams().toString();
  canonical.href = `${location.origin}${location.pathname}${query ? `?${query}` : ""}`;
}

function setMetaContent(selector, content) {
  let element = document.querySelector(selector);
  if (!element) {
    element = document.createElement("meta");
    const [attribute, value] = selector.match(/\[(property|name)="([^"]+)"\]/).slice(1);
    element.setAttribute(attribute, value);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function currentOgpRouteKey() {
  if (location.hash.startsWith("#search/")) return `search:${decodeURIComponent(location.hash.slice("#search/".length))}`;
  return canonicalRouteParams().toString();
}

function updateSocialMetadata() {
  const manifest = readJson(ogpManifestStorageKey, {});
  const routeKey = currentOgpRouteKey();
  const page = manifest.pages?.[routeKey] || (routeKey ? {} : manifest.pages?.[""]) || {};
  const heading = document.querySelector("#app h1")?.textContent.trim();
  const description = document.querySelector("#app .page-head > p:not(.eyebrow)")?.textContent.trim();
  const isDetailPage = routeKey.startsWith("entry=") || routeKey.startsWith("signEntry=");
  const title = page.title || (heading
    ? (isDetailPage ? `${heading}｜信号機・道路標識の記録サイト` : `${heading} | ${siteSettings().siteTitle}`)
    : siteSettings().siteTitle);
  const summary = page.description || description || siteSettings().heroText;
  const url = page.url || `${manifest.baseUrl || "https://mlp-traffic-signal-site.mlp-traffic-signal-site.workers.dev/"}${location.pathname.replace(/^\//, "")}${location.search}`;
  document.title = title;
  setMetaContent('meta[property="og:site_name"]', "信号機・道路標識の記録サイト｜MLP Ch");
  setMetaContent('meta[property="og:type"]', page.type || (routeKey ? "article" : "website"));
  setMetaContent('meta[property="og:title"]', title);
  setMetaContent('meta[property="og:description"]', summary);
  setMetaContent('meta[property="og:url"]', url);
  setMetaContent('meta[name="twitter:title"]', title);
  setMetaContent('meta[name="twitter:description"]', summary);
  document.querySelectorAll('meta[property="og:image"], meta[name="twitter:image"], meta[name="twitter:card"]').forEach((meta) => meta.remove());
}

let shareToastTimer = 0;

function showShareToast(message) {
  let toast = document.querySelector("#shareToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "shareToast";
    toast.className = "share-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(shareToastTimer);
  shareToastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

async function copyShareUrl(url) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(url);
      return;
    } catch {}
  }
  const previousFocus = document.activeElement;
  const field = document.createElement("textarea");
  field.value = url;
  field.readOnly = true;
  field.tabIndex = -1;
  field.setAttribute("aria-hidden", "true");
  field.style.cssText = "position:fixed;left:-10000px;top:0;width:1px;height:1px;opacity:0";
  document.body.appendChild(field);
  field.select();
  let copied = false;
  try { copied = document.execCommand("copy"); } catch {}
  field.remove();
  if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
  if (!copied) throw new Error("clipboard unavailable");
}

function addPageShareControl() {
  const manifest = readJson(ogpManifestStorageKey, {});
  const page = manifest.pages?.[currentOgpRouteKey()];
  if (!page?.url) return;
  const container = document.querySelector("#app .page-head") || document.querySelector("#app .hero-copy");
  if (!container) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "share-page-action";
  button.textContent = "このページを共有";
  button.addEventListener("click", async () => {
    try {
      await copyShareUrl(page.url);
      showShareToast("リンクをコピーしました");
    } catch {
      showShareToast("リンクをコピーできませんでした");
    }
  });
  container.appendChild(button);
}

function renderRouteContent() {
  if (lightboxState) closeLightbox();
  window.scrollTo(0, 0);
  applySiteSettings();
  updateCanonicalUrl();
  if (!location.hash) {
    const query = new URLSearchParams(location.search);
    if (query.has("entry")) return entryPage(query.get("entry"));
    if (query.has("signEntry")) return signEntryPage(query.get("signEntry"));
    if (query.has("pref")) return query.has("category")
      ? categoryPage(query.get("pref"), query.get("category"))
      : prefPage(query.get("pref"));
    if (query.has("info")) return infoPage(query.get("info"));
    if (query.has("signClass")) return signCatalogCategory(query.get("signClass"));
    if (query.has("terms")) return termsPage(query.get("terms"));
    if (query.get("view") === "signals") return signals();
    if (query.get("view") === "signs") return signs();
    if (query.get("view") === "sign-catalog") return signCatalogHome();
    if (query.get("view") === "terms") return termsHome();
  }
  const hash = location.hash || "#home";
  const parts = hash.slice(1).split("/").map(decodeURIComponent);
  if (parts[0] === "signals") return signals();
  if (parts[0] === "signs") return signs(parts[1] || "");
  if (parts[0] === "home") return home(parts[2] === "signs" ? "signs" : "signals");
  if (parts[0] === "sign-catalog" && !parts[1]) return signCatalogHome();
  if (parts[0] === "sign-catalog") return signCatalogCategory(parts[1]);
  if (parts[0] === "pref") return prefPage(parts[1]);
  if (parts[0] === "category") return categoryPage(parts[1], parts[2]);
  if (parts[0] === "entry") return entryPage(parts[1]);
  if (parts[0] === "sign-entry") return signEntryPage(parts[1]);
  if (parts[0] === "info") return infoPage(parts[1]);
  if (parts[0] === "terms" && !parts[1]) return termsHome();
  if (parts[0] === "terms") return termsPage(parts[1]);
  if (parts[0] === "search") return searchPage(parts[1] || "", parts.slice(2));
  if (parts[0] === "advanced-search") return advancedSearchPage(parts[1] || "");
  home();
  bindSearchForms();
}

function bindMoreUpdatesButton() {
  const grid = document.querySelector("#app .update-grid");
  const button = document.querySelector("#moreUpdatesButton");
  if (!grid || !button) return;
  if (grid.children.length <= 12) {
    button.remove();
    return;
  }
  button.addEventListener("click", () => {
    grid.classList.add("show-all");
    button.remove();
    setupCardTitleMarquees();
  }, { once: true });
}

function setupCardTitleMarquees(root = document.querySelector("#app")) {
  if (!root) return;
  root.querySelectorAll(".card-title-viewport").forEach((title) => {
    const text = title.querySelector(".card-title-text");
    if (!text) return;
    const textWidth = text.getBoundingClientRect().width;
    if (!title.clientWidth) {
      title.classList.remove("is-marquee");
      text.style.removeProperty("--marquee-shift");
      text.style.removeProperty("--marquee-duration");
      return;
    }
    const distance = Math.max(0, textWidth - title.clientWidth);
    const overflowing = distance > 1;
    title.classList.toggle("is-marquee", overflowing);
    if (overflowing) {
      text.style.setProperty("--marquee-shift", `-${distance}px`);
      text.style.setProperty("--marquee-duration", `${Math.min(20, Math.max(6, distance / 20))}s`);
    } else {
      text.style.removeProperty("--marquee-shift");
      text.style.removeProperty("--marquee-duration");
    }
  });
}

let cardTitleResizeTimer = 0;
window.addEventListener("resize", () => {
  window.clearTimeout(cardTitleResizeTimer);
  cardTitleResizeTimer = window.setTimeout(() => setupCardTitleMarquees(), 120);
});

let heroSlideshowTimer = 0;
function bindHeroSlideshow() {
  if (heroSlideshowTimer) window.clearInterval(heroSlideshowTimer);
  heroSlideshowTimer = 0;
  const slideshow = document.querySelector("[data-hero-slideshow]");
  if (!slideshow) return;
  const slides = Array.from(slideshow.querySelectorAll("[data-hero-slide]"));
  const dots = Array.from(slideshow.querySelectorAll("[data-hero-dot]"));
  if (slides.length < 2) return;

  let current = 0;
  let hovered = false;
  let touchStart = null;
  let suppressClickUntil = 0;
  let pauseUntil = 0;
  const show = (next, manual = false) => {
    slides[current].hidden = true;
    current = (next + slides.length) % slides.length;
    slides.forEach((slide, index) => {
      slide.hidden = index !== current;
      slide.setAttribute("aria-hidden", String(index !== current));
      if (index !== current) slide.classList.remove("is-entering");
    });
    slides[current].classList.remove("is-entering");
    void slides[current].offsetWidth;
    slides[current].classList.add("is-entering");
    dots.forEach((dot, index) => {
      const active = index === current;
      dot.setAttribute("aria-current", String(active));
    });
    if (manual) pauseUntil = Date.now() + 7000;
  };
  const previous = () => show(current - 1, true);
  const next = () => show(current + 1, true);
  slideshow.querySelector("[data-hero-prev]")?.addEventListener("click", previous);
  slideshow.querySelector("[data-hero-next]")?.addEventListener("click", next);
  dots.forEach((dot) => dot.addEventListener("click", () => show(Number(dot.dataset.heroDot), true)));
  slideshow.addEventListener("pointerenter", () => { hovered = true; });
  slideshow.addEventListener("pointerleave", () => { hovered = false; });
  slideshow.addEventListener("focusin", () => { hovered = true; });
  slideshow.addEventListener("focusout", (event) => {
    if (!slideshow.contains(event.relatedTarget)) hovered = false;
  });
  slideshow.addEventListener("touchstart", (event) => {
    const touch = event.changedTouches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });
  slideshow.addEventListener("touchend", (event) => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      suppressClickUntil = Date.now() + 500;
      show(current + (dx < 0 ? 1 : -1), true);
    }
  }, { passive: true });
  slideshow.addEventListener("click", (event) => {
    if (Date.now() < suppressClickUntil) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  heroSlideshowTimer = window.setInterval(() => {
    if (hovered || document.hidden || Date.now() < pauseUntil || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    show(current + 1);
  }, 4500);
}

function insertContentAd() {
  const appRoot = document.querySelector("#app");
  if (!appRoot || appRoot.querySelector(".content-ad")) return;
  const homeCards = appRoot.querySelector(".entry-split");
  const isHome = Boolean(homeCards && !appRoot.querySelector(".page-head"));
  const anchor = isHome ? homeCards : appRoot.querySelector(".page-head") || homeCards;
  if (!anchor) return;
  const ad = document.createElement("aside");
  ad.className = "content-ad";
  ad.setAttribute("aria-label", "広告");
  ad.innerHTML = '<span class="content-ad-label">広告</span><div class="content-ad-slot"></div>';
  anchor.insertAdjacentElement("afterend", ad);
  const script = document.createElement("script");
  script.async = false;
  script.src = "https://adm.shinobi.jp/s/4d25c13dba4ce7bdc0d06e670c7c4e4a";
  ad.querySelector(".content-ad-slot").appendChild(script);
}

let routeTransitionTimer = 0;
let routeTransitionSequence = 0;
let hasRenderedRoute = false;

function renderCurrentRoute() {
  const byGenre = {
    signals: savedEntries().filter((entry) => data.prefectures.includes(entry.pref)),
    signs: savedSignEntries().filter((entry) => data.prefectures.includes(entry.prefecture || entry.pref || ""))
  };
  latestUpdateDates = Object.fromEntries(Object.entries(byGenre).map(([genre, entries]) => [
    genre,
    entries.reduce((latest, entry) => {
      const date = String(entry.updatedAt || "").slice(0, 10);
      return date > latest ? date : latest;
    }, "")
  ]));
  renderRouteContent();
  setupCardTitleMarquees();
  insertContentAd();
  bindSearchForms();
  bindAdvancedSearchForms();
  bindMoreUpdatesButton();
  bindNationwideSearchToggle();
  bindHeroSlideshow();
  updateSocialMetadata();
  addPageShareControl();
}

function route() {
  if (heroSlideshowTimer) window.clearInterval(heroSlideshowTimer);
  heroSlideshowTimer = 0;
  if (routeTransitionTimer) window.clearTimeout(routeTransitionTimer);
  const sequence = ++routeTransitionSequence;
  const root = document.querySelector("#app");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const render = () => {
    if (sequence !== routeTransitionSequence) return;
    root?.classList.remove("is-page-leaving", "is-page-entering");
    renderCurrentRoute();
    hasRenderedRoute = true;
    if (root && !reduceMotion) {
      void root.offsetWidth;
      root.classList.add("is-page-entering");
      routeTransitionTimer = window.setTimeout(() => root.classList.remove("is-page-entering"), 270);
    }
  };
  if (!root || !hasRenderedRoute || reduceMotion) {
    render();
    return;
  }
  root.classList.remove("is-page-entering");
  root.classList.add("is-page-leaving");
  routeTransitionTimer = window.setTimeout(render, 90);
}

window.addEventListener("pageshow", () => {
  if (routeTransitionTimer) window.clearTimeout(routeTransitionTimer);
  routeTransitionSequence += 1;
  document.querySelector("#app")?.classList.remove("is-page-leaving", "is-page-entering");
});

window.addEventListener("hashchange", route);
window.addEventListener("popstate", route);
document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target.closest("a[data-query-entry]") : null;
  if (!target || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const nextUrl = new URL(target.href, location.href);
  history.pushState({}, "", `${nextUrl.pathname}${nextUrl.search}`);
  route();
  window.scrollTo(0, 0);
});
document.querySelector("#randomSignalButton")?.addEventListener("click", () => {
  const entries = savedEntries();
  if (!entries.length) return;
  const currentId = new URLSearchParams(location.search).get("entry")
    || (location.hash.startsWith("#entry/") ? decodeURIComponent(location.hash.slice("#entry/".length)) : "");
  const choices = entries.length > 1 ? entries.filter((entry) => entry.id !== currentId) : entries;
  const selected = choices[Math.floor(Math.random() * choices.length)];
  const query = new URLSearchParams({ entry: selected.id });
  history.pushState({}, "", `${location.pathname}?${query}`);
  route();
  window.scrollTo(0, 0);
});
document.addEventListener("keydown", (event) => {
  if (!lightboxState) return;
  if (event.key === "Escape") {
    closeLightbox();
    return;
  }
  if (event.key === "ArrowLeft" && lightboxState.images.length > 1) {
    event.preventDefault();
    stepLightbox(-1);
  } else if (event.key === "ArrowRight" && lightboxState.images.length > 1) {
    event.preventDefault();
    stepLightbox(1);
  }
});
loadFileData().then(() => {
  applySiteSettings();
  const randomButton = document.querySelector("#randomSignalButton");
  if (randomButton) randomButton.disabled = savedEntries().length === 0;
  route();
  protectImages();
});
