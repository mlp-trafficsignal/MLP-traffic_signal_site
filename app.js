const data = window.MLP_DATA;
const app = document.querySelector("#app");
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
  siteTitle: "MLP Ch / 信号機",
  siteSubtitle: "信号機・道路標識アーカイブ",
  heroEyebrow: "MLP Ch Archive",
  heroTitle: "信号機と道路標識を、見やすく残す。",
  heroText: "都道府県別、カテゴリ別、メーカー別に整理して、写真と解説をスマートに見られるサイトです。",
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
  return `<button class="zoomable-image" type="button" data-zoom-src="${src}" data-zoom-label="${label || "画像"}">${imageMarkup}</button>`;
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
  const baseItems = published.length ? published : data.updates;
  const items = Array.from({ length: 24 }, (_, index) => baseItems[index % baseItems.length]);
  return items.map((item, index) => `
    <a class="update-card" href="${item.link || "#signals"}">
      ${item.kind === "道路標識" ? `<div class="thumb sign-thumb ${item.tone}"><span></span></div>` : imageThumb(item.coverImage, `thumb signal-thumb ${item.tone}`)}
      <div>
        <p class="meta">${item.kind} / ${item.pref}</p>
        <h3>${item.title}</h3>
        <p>${item.category}${item.maker ? ` / ${item.maker}` : ""}</p>
        <time>${item.date}</time>
      </div>
    </a>
  `).join("");
}

function searchForm(value = "") {
  return `
    <form class="search-box" action="#search" data-search-form>
      <input type="search" name="q" value="${value}" placeholder="キーワードで探す 例: 角型 日本信号 東京都 銘板">
      <button type="submit">検索</button>
    </form>
  `;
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
  const keyword = query.trim().toLowerCase();
  if (!keyword) return [];
  return savedEntries().filter((entry) => entrySearchText(entry).includes(keyword));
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

function entryCard(entry) {
  return `
    <a class="entry-card" href="#entry/${entry.id}">
      ${imageThumb(entry.coverImage, "entry-thumb tone-0")}
      <div>
        <p class="meta">${entry.pref || "都道府県未入力"} / ${makerDisplay(entry)}</p>
        <div class="entry-title-row">
          <h3>${entry.title || "タイトル未入力"}</h3>
          ${entryStampMarkup(entry.stamp)}
        </div>
        <p class="location-line">${entry.city || "市区町村未入力"} / ${intersectionText(entry)}</p>
        <p>${entry.summary || "説明はまだありません。"}</p>
        <span>#${categoryText(entryCategories(entry))}</span>
      </div>
    </a>
  `;
}

function home() {
  const heroItems = topImages().length ? topImages() : data.heroImages;
  const settings = siteSettings();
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
  const registeredEntries = savedEntries().filter((entry) => data.prefectures.includes(entry.pref));
  const entriesByPref = new Map(data.prefectures.map((pref) => [pref, registeredEntries.filter((entry) => entry.pref === pref)]));
  const latestDate = registeredEntries.reduce((latest, entry) => {
    const date = String(entry.updatedAt || "").slice(0, 10);
    return date > latest ? date : latest;
  }, "");
  const latestPrefs = new Set(latestDate
    ? registeredEntries.filter((entry) => String(entry.updatedAt || "").slice(0, 10) === latestDate).map((entry) => entry.pref)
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
      ? `<a href="#pref/${encodeURIComponent(pref)}" aria-label="${pref}のページへ（${entries.length}件）">${content}</a>`
      : `<g class="pref-map-unregistered" aria-label="${pref}：まだ登録がありません">${content}</g>`;
  }).join("");
  app.innerHTML = `
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">${settings.heroEyebrow}</p>
        <h1>${settings.heroTitle}</h1>
        <p>${settings.heroText}</p>
      </div>
      <div class="hero-gallery">${heroItems.map((item) => visualCard(item)).join("")}</div>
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
        <h2 id="prefecture-map-title">都道府県から信号機を探す</h2>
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
    </section>

    <section class="info-buttons" aria-label="案内">
      ${infoPageDefinitions.map((page) => `<a href="#info/${page.id}">${escapeHtml(settings[page.titleKey] || page.defaultTitle)}</a>`).join("")}
    </section>

    <section class="section-block">
      <div class="section-heading">
        <p class="eyebrow">Latest</p>
        <h2>最近更新した画像</h2>
        <p>信号機・道路標識を合わせて、新しい順に24件表示します。</p>
      </div>
      <div class="update-grid">${updateCards()}</div>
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
  app.innerHTML = `
    <section class="page-head">
      ${breadcrumbs([{ label: "トップ", href: "#home" }, { label: "信号機" }])}
      <p class="eyebrow">Signals</p>
      <h1>信号機</h1>
      <p>47都道府県から探す、基礎用語を見る、最近の紹介を見る。</p>
      ${searchForm()}
    </section>

    <section class="section-block">
      <div class="section-heading">
        <h2>都道府県から探す</h2>
        <p>${settings.signalsPrefListText}</p>
      </div>
      <div class="pref-grid">
        ${data.prefectures.map((pref, index) => {
          const entry = entriesByPref[pref];
          const cover = prefImageSettings[pref]?.cover;
          return `
          <a class="pref-card" href="#pref/${encodeURIComponent(pref)}">
            ${imageThumb(cover?.image || entry?.coverImage, `pref-image tone-${index % 5}`)}
            <span>${pref}</span>
          </a>`;
        }).join("")}
      </div>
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
                    <h3>${entry?.title || `${cat} サンプル ${n + 1}`}</h3>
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

let signalArrowIconSequence = 0;

function signalArrowIcon(direction, enabled = true) {
  const gradientId = `signal-arrow-gradient-${signalArrowIconSequence++}`;
  const fill = enabled ? `url(#${gradientId})` : "#3a3a3a";
  const arrow = `<rect x="7" y="14" width="9" height="4" rx="1"/><polygon points="18,9 26,16 18,23"/>`;
  return `<svg class="signal-arrow-lens${enabled ? " is-lit" : " is-off"}" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <circle cx="16" cy="16" r="14.5" fill="#0a0a0a" stroke="#333333" stroke-width="1"/>
    ${enabled ? `<defs><linearGradient id="${gradientId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#10e898"/><stop offset="1" stop-color="#00d884"/></linearGradient></defs>` : ""}
    <g fill="${fill}" transform="${direction === "left" ? "translate(32 0) scale(-1 1)" : ""}">${arrow}</g>
  </svg>`;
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
  const samePref = otherEntries.filter((item) => item.pref === entry.pref);
  const categorySet = new Set(categories);
  const sameCategory = categorySet.size
    ? otherEntries.filter((item) => entryCategories(item).some((category) => categorySet.has(category)))
    : [];

  app.innerHTML = `
    <section class="page-head">
      ${breadcrumbs([{ label: "トップ", href: "#home" }, { label: "信号機", href: "#signals" }, { label: entry.pref, href: `#pref/${encodeURIComponent(entry.pref)}` }, { label: primaryCategory || "カテゴリ", href: `#category/${encodeURIComponent(entry.pref)}/${encodeURIComponent(primaryCategory)}` }, { label: entry.title }])}
      <p class="eyebrow">${entry.pref} / ${categoryText(categories)}</p>
      <h1>${entry.title}</h1>
      <p>${entry.summary || ""}</p>
    </section>

    <article class="public-detail">
      <div class="public-cover">${imageThumb(entry.coverImage, "entry-thumb tone-0")}</div>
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
        <div><dt>動画</dt><dd>${entry.video ? `<a href="${entry.video}" target="_blank" rel="noreferrer">動画を開く</a>` : "未入力"}</dd></div>
      </dl>
      <section>
        <h2>解説</h2>
        <p>${entry.body || "解説はまだありません。"}</p>
      </section>
    </article>
    ${signalDetailNavigation(entry, savedEntries())}
    ${relatedSignalSection("同じ都道府県の別の信号機", samePref)}
    ${relatedSignalSection("同じカテゴリの別の信号機", sameCategory)}
  `;
  bindZoomableImages();
}

function signs() {
  const entries = savedSignEntries();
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
      ${breadcrumbs([{ label: "トップ", href: "#home" }, { label: "道路標識" }])}
      <p class="eyebrow">Road Signs</p>
      <h1>道路標識</h1>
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
    <div><p class="meta">${entry.prefecture || entry.pref || "都道府県未設定"}${entry.area ? ` / ${entry.area}` : ""} / ${classification || "その他"}</p><h3>${entry.title || "名称未入力"}</h3><p>${entry.summary || ""}</p></div>
  </a>`;
}

function signCardMedia(images) {
  if (!images.length) return placeholderThumb("entry-thumb tone-0");
  const visible = images.slice(0, 4);
  return `<div class="sign-card-gallery"><img class="sign-card-main-image" src="${images[0]}" alt="">${visible.length > 1 ? `<div class="sign-card-thumbnails">${visible.slice(1).map((image) => `<img src="${image}" alt="">`).join("")}${images.length > visible.length ? `<span>+${images.length - visible.length}</span>` : ""}</div>` : ""}</div>`;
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
      ${entry.coverImage ? `<div class="public-cover"><img src="${entry.coverImage}" alt=""></div>` : ""}
      ${(entry.photos || []).length ? `<section><h2>写真</h2><div class="detail-photo-grid">${entry.photos.map((photo) => `<figure><img src="${photo.image}" alt=""><figcaption><strong>${photo.name || "写真"}</strong>${photo.caption ? `<span>${photo.caption}</span>` : ""}</figcaption></figure>`).join("")}</div></section>` : ""}
      <dl><div><dt>都道府県</dt><dd>${entry.prefecture || entry.pref || "未入力"}</dd></div><div><dt>法令上の種別・番号</dt><dd>${entry.legalClass ? `${entry.legalClass} / ${entry.legalNumber} ${entry.legalName || ""}` : "法定外・未選択"}</dd></div><div><dt>掲載分類</dt><dd>${categoryNames.join("、") || "未設定"}</dd></div><div><dt>地域</dt><dd>${entry.area || "未入力"}</dd></div><div><dt>メーカー</dt><dd>${entry.maker || "未入力"}</dd></div><div><dt>住所</dt><dd>${entry.address || "未入力"}</dd></div><div><dt>地図</dt><dd>${entry.map ? `<a href="${entry.map}" target="_blank" rel="noreferrer">地図を開く</a>` : "未入力"}</dd></div><div><dt>動画</dt><dd>${entry.video ? `<a href="${entry.video}" target="_blank" rel="noreferrer">動画を開く</a>` : "未入力"}</dd></div></dl>
      <section><h2>解説</h2><p>${entry.body || "解説はありません。"}</p></section>
    </article>
    <nav class="signal-page-navigation signal-page-navigation-single" aria-label="ページ移動">${signalNavItem("標識一覧へ戻る", "left", "#signs")}</nav>`;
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
        <strong>角型、丸型、低コストなど</strong>
      </a>
      <a class="big-entry term-entry glossary-entry" href="#terms/glossary">
        <span>用語集</span>
        <strong>信号機に関する言葉をまとめる</strong>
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

function bindSearchForms() {
  document.querySelectorAll("[data-search-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const query = new FormData(form).get("q")?.toString().trim() || "";
      location.hash = `#search/${encodeURIComponent(query)}`;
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

function bindZoomableImages() {
  document.querySelectorAll("[data-zoom-src]").forEach((button) => {
    button.addEventListener("click", () => openLightbox(button.dataset.zoomSrc, button.dataset.zoomLabel));
  });
  protectImages();
}

function openLightbox(src, label) {
  const old = document.querySelector(".lightbox");
  if (old) old.remove();
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.innerHTML = `
    <div class="lightbox-panel" role="dialog" aria-modal="true" aria-label="${label || "画像"}">
      <button class="lightbox-close" type="button" aria-label="閉じる">閉じる</button>
      <img src="${src}" alt="">
      <p>${label || "画像"}</p>
    </div>
  `;
  document.body.appendChild(lightbox);
  lightbox.querySelector(".lightbox-close").focus();
  protectImages();
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox || event.target.classList.contains("lightbox-close")) {
      lightbox.remove();
    }
  });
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
  const title = page.title || (heading ? `${heading} | ${siteSettings().siteTitle}` : siteSettings().siteTitle);
  const summary = page.description || description || siteSettings().heroText;
  const image = page.image || manifest.defaultImage || `${manifest.baseUrl || "https://mlp-traffic-signal-site.mlp-traffic-signal-site.workers.dev/"}og-images/default.webp`;
  const url = page.url || `${manifest.baseUrl || "https://mlp-traffic-signal-site.mlp-traffic-signal-site.workers.dev/"}${location.pathname.replace(/^\//, "")}${location.search}`;
  document.title = title;
  setMetaContent('meta[property="og:site_name"]', "MLP Ch 信号機データベース");
  setMetaContent('meta[property="og:type"]', page.type || (routeKey ? "article" : "website"));
  setMetaContent('meta[property="og:title"]', title);
  setMetaContent('meta[property="og:description"]', summary);
  setMetaContent('meta[property="og:url"]', url);
  setMetaContent('meta[property="og:image"]', image);
  setMetaContent('meta[name="twitter:card"]', "summary_large_image");
  setMetaContent('meta[name="twitter:title"]', title);
  setMetaContent('meta[name="twitter:description"]', summary);
  setMetaContent('meta[name="twitter:image"]', image);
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
      if (navigator.share) {
        await navigator.share({ title: page.title, text: page.description, url: page.url });
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(page.url);
        button.textContent = "共有リンクをコピーしました";
        window.setTimeout(() => { button.textContent = "このページを共有"; }, 2200);
        return;
      }
      window.prompt("この共有リンクをコピーしてください", page.url);
    } catch (error) {
      if (error?.name !== "AbortError") window.prompt("この共有リンクをコピーしてください", page.url);
    }
  });
  container.appendChild(button);
}

function renderRouteContent() {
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
  if (parts[0] === "signs") return signs();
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
  home();
  bindSearchForms();
}

function route() {
  renderRouteContent();
  updateSocialMetadata();
  addPageShareControl();
}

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
  if (event.key === "Escape") document.querySelector(".lightbox")?.remove();
});
loadFileData().then(() => {
  applySiteSettings();
  const randomButton = document.querySelector("#randomSignalButton");
  if (randomButton) randomButton.disabled = savedEntries().length === 0;
  route();
  protectImages();
});
