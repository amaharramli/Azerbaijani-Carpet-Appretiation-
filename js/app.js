(function () {
  "use strict";

  const gallery = window.GALLERY;
  const page = document.body.dataset.page;
  const schoolById = new Map(gallery.schools.map((school) => [school.id, school]));
  const carpetById = new Map(gallery.carpets.map((carpet) => [carpet.id, carpet]));
  const copy = gallery.ui;
  let language = "en";
  let selectedSchool = gallery.schools[0].id;
  let schoolFilter = "all";
  let eraFilter = "all";
  let confirmationTimer;

  function t(key) {
    return copy[language][key] || copy.en[key] || key;
  }

  function text(value) {
    return value[language];
  }

  function withSchool(key, school) {
    return t(key).replace("{school}", text(school.name));
  }

  const imageCache = new Map();

  function polygonPoints(cx, cy, rx, ry, points, rotation, innerScale) {
    return Array.from({ length: points }, (_, index) => {
      const angle = (rotation + index * 360 / points) * Math.PI / 180;
      const radius = index % 2 ? innerScale : 1;
      return `${(cx + Math.cos(angle) * rx * radius).toFixed(1)},${(cy + Math.sin(angle) * ry * radius).toFixed(1)}`;
    }).join(" ");
  }

  function museumCarpetImage(carpet) {
    if (imageCache.has(carpet.id)) return imageCache.get(carpet.id);

    const palette = carpet.dyes.map((dye) => dye.color);
    const [red, gold, dark, light] = palette;
    const school = carpet.school;
    const isPrayer = carpet.id === "maraza-mihrab";
    const isButa = school === "baku";
    const isQuba = school === "quba";
    const isShirvan = school === "shirvan";
    const outerPoints = polygonPoints(400, 650, isQuba ? 164 : 178, 354, 16, -90, .91);
    const innerPoints = polygonPoints(400, 650, isQuba ? 137 : 151, 321, 16, -90, .9);
    const centerPoints = polygonPoints(400, 650, 108, 151, 16, -90, .88);
    const medallionAt = (y, scale) => `<g transform="translate(0 ${y - 650})"><polygon points="${polygonPoints(400,650,139*scale,185*scale,16,-90,.9)}" fill="${gold}" stroke="${light}" stroke-width="7"/><polygon points="${polygonPoints(400,650,111*scale,153*scale,16,-90,.86)}" fill="${red}" stroke="${dark}" stroke-width="7"/><polygon points="${polygonPoints(400,650,79*scale,117*scale,16,-90,.83)}" fill="${dark}" stroke="${light}" stroke-width="5"/><polygon points="${polygonPoints(400,650,48*scale,75*scale,12,-90,.6)}" fill="${gold}" stroke="${red}" stroke-width="4"/><circle cx="400" cy="650" r="${(19*scale).toFixed(1)}" fill="${light}" stroke="${red}" stroke-width="5"/></g>`;
    const blossoms = Array.from({ length: 16 }, (_, index) => {
      const angle = index * 22.5;
      return `<g transform="rotate(${angle} 400 650)"><path d="M400 462c-13 18-13 35 0 49 13-14 13-31 0-49Z" fill="${light}" stroke="${gold}" stroke-width="3"/><circle cx="400" cy="480" r="5" fill="${red}"/></g>`;
    }).join("");
    const borderFlowers = Array.from({ length: 20 }, (_, index) => {
      const x = 181 + index * 23;
      return `<path d="M${x} 153l6 8 9 2-6 7 1 9-10-4-8 5 1-10-7-6 10-2Z" fill="${index % 2 ? light : gold}" stroke="${red}" stroke-width="2"/>`;
    }).join("");
    const motif = isButa
      ? `<path d="M36 88C7 67 15 26 67 7c-4 22 5 33 20 38 11 19-9 37-51 43Z" fill="${gold}" stroke="${light}" stroke-width="2"/><path d="M37 78c-8-19 1-39 30-58-2 17 7 26 16 31-10 13-21 22-46 27Z" fill="${dark}" stroke="${red}" stroke-width="3"/><path d="m32 76 41-43m-23 51 3-16m8 8 14-8" stroke="${light}" stroke-width="2" fill="none"/>`
      : isPrayer
        ? `<path d="M18 105V53Q18 7 56 7t38 46v52Z" fill="none" stroke="${gold}" stroke-width="5"/><path d="M29 105V55Q29 19 56 19t27 36v50Z" fill="${dark}" stroke="${light}" stroke-width="2"/><path d="m56 35 7 14 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2Z" fill="${light}" stroke="${red}" stroke-width="2"/>`
        : `<path d="m56 5 39 45-39 45-39-45Z" fill="${gold}" stroke="${light}" stroke-width="3"/><path d="m56 20 25 30-25 30-25-30Z" fill="${dark}" stroke="${red}" stroke-width="3"/><path d="m56 35 13 15-13 15-13-15Z" fill="${light}" stroke="${gold}" stroke-width="2"/><circle cx="56" cy="50" r="5" fill="${red}"/>`;
    const fieldMotif = isShirvan
      ? `<path d="M18 112V55Q18 7 56 7t38 48v57Z" fill="none" stroke="${gold}" stroke-width="3"/><path d="m56 27 9 17 19 3-14 13 3 19-17-9-17 9 3-19-14-13 19-3Z" fill="${red}" stroke="${light}" stroke-width="2"/>`
      : isButa
        ? `<path d="M56 110C22 85 28 31 76 9c-1 26 12 35 23 43-6 24-19 43-43 58Z" fill="${gold}" stroke="${light}" stroke-width="3"/><path d="M53 94c-8-25 3-47 34-69" fill="none" stroke="${dark}" stroke-width="5"/>`
        : `<path d="m56 8 42 46-42 46-42-46Z" fill="${gold}" stroke="${light}" stroke-width="3"/><path d="m56 24 26 30-26 30-26-30Z" fill="${dark}" stroke="${red}" stroke-width="4"/><path d="m56 39 13 15-13 15-13-15Z" fill="${light}"/>`;
    const sunrays = Array.from({ length: 24 }, (_, index) => `<path d="M400 650 388 350 400 378 412 350Z" transform="rotate(${index * 15} 400 650)" fill="${gold}" stroke="${light}" stroke-width="2"/>`).join("");
    const centerpiece = isPrayer
      ? `<path d="M258 986V535Q258 354 400 338Q542 354 542 535V986Z" fill="${gold}" stroke="${light}" stroke-width="8"/><path d="M282 970V541Q282 384 400 367Q518 384 518 541V970Z" fill="${dark}" stroke="${red}" stroke-width="8"/><path d="M306 954V547Q306 414 400 396Q494 414 494 547V954Z" fill="${red}" stroke="${light}" stroke-width="5"/><path d="M326 935V553Q326 436 400 423Q474 436 474 553V935Z" fill="${dark}" stroke="${gold}" stroke-width="5"/>${medallionAt(650,.48)}`
      : isButa
        ? `<g transform="translate(0 -260)"><path d="M400 776C296 699 315 492 473 398c-5 104 33 151 75 182-12 98-71 162-148 196Z" fill="${gold}" stroke="${light}" stroke-width="9"/><path d="M397 733c-26-95 11-184 112-265-9 99 32 148 65 169-24 45-76 78-177 96Z" fill="${dark}" stroke="${red}" stroke-width="8"/><path d="m380 717 165-214m-116 263 14-83m39 60 59-33" fill="none" stroke="${light}" stroke-width="7"/><circle cx="505" cy="528" r="17" fill="${red}"/></g><g transform="translate(0 260)"><path d="M400 776C296 699 315 492 473 398c-5 104 33 151 75 182-12 98-71 162-148 196Z" fill="${gold}" stroke="${light}" stroke-width="9"/><path d="M397 733c-26-95 11-184 112-265-9 99 32 148 65 169-24 45-76 78-177 96Z" fill="${dark}" stroke="${red}" stroke-width="8"/><path d="m380 717 165-214m-116 263 14-83m39 60 59-33" fill="none" stroke="${light}" stroke-width="7"/><circle cx="505" cy="528" r="17" fill="${red}"/></g>${medallionAt(650,.42)}`
        : carpet.id === "chelebi-sunburst"
          ? `<g>${sunrays}</g><circle cx="400" cy="650" r="214" fill="${red}" stroke="${light}" stroke-width="9"/><circle cx="400" cy="650" r="184" fill="none" stroke="${gold}" stroke-width="9" stroke-dasharray="4 8"/><circle cx="400" cy="650" r="155" fill="${dark}" stroke="${gold}" stroke-width="8"/>${medallionAt(650,.75)}<circle cx="400" cy="650" r="23" fill="${red}" stroke="${light}" stroke-width="6"/>`
          : carpet.id === "ganja-geometric"
            ? `${medallionAt(400,.56)}${medallionAt(650,.78)}${medallionAt(900,.56)}`
            : carpet.id === "lampa-medallion"
              ? `${medallionAt(400,.58)}${medallionAt(650,.84)}${medallionAt(900,.58)}`
              : `${medallionAt(650,.93)}`;
    const title = text(carpet.name).replace(/[&<>"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[character]);
    const artwork = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1600" viewBox="0 0 800 1280" role="img" aria-labelledby="title description">
      <title id="title">${title}</title><desc id="description">${withSchool("art.altSuffix", schoolById.get(school))}</desc>
      <defs>
        <linearGradient id="wall" x2="0" y2="1"><stop stop-color="#1b1511"/><stop offset=".48" stop-color="#34241b"/><stop offset="1" stop-color="#17120f"/></linearGradient>
        <radialGradient id="spot" cx=".5" cy=".2" r=".8"><stop stop-color="#f8dca7" stop-opacity=".36"/><stop offset=".42" stop-color="#b88750" stop-opacity=".12"/><stop offset="1" stop-color="#1b130e" stop-opacity="0"/></radialGradient>
        <linearGradient id="wood" x2="1" y2="1"><stop stop-color="#493122"/><stop offset=".18" stop-color="#211710"/><stop offset=".48" stop-color="#61442e"/><stop offset=".78" stop-color="#271a12"/><stop offset="1" stop-color="#4c3422"/></linearGradient>
        <linearGradient id="wool" x2="1" y2="1"><stop stop-color="${red}"/><stop offset=".45" stop-color="${red}"/><stop offset=".72" stop-color="${dark}"/><stop offset="1" stop-color="${red}"/></linearGradient>
        <pattern id="wallgrain" width="22" height="46" patternUnits="userSpaceOnUse"><path d="M2 0v46m11-46v46m7-46v46" stroke="#d3a66d" stroke-opacity=".025" stroke-width="2"/><path d="M0 13h22m0 22H0" stroke="#080706" stroke-opacity=".17"/></pattern>
        <pattern id="weave" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 1h9M0 5h9" stroke="#ffe4af" stroke-opacity=".14" stroke-width="1"/><path d="M2 0v9M6 0v9" stroke="#130e0c" stroke-opacity=".2" stroke-width="1"/><circle cx="4.5" cy="3" r=".7" fill="#f3ddb0" fill-opacity=".26"/></pattern>
        <pattern id="border" width="48" height="48" patternUnits="userSpaceOnUse"><path d="m24 1 23 23-23 23L1 24Z" fill="${gold}" stroke="${light}" stroke-width="2"/><path d="m24 9 15 15-15 15L9 24Z" fill="${dark}" stroke="${red}" stroke-width="2"/><path d="m24 16 8 8-8 8-8-8Z" fill="${light}"/><circle cx="24" cy="24" r="3" fill="${red}"/></pattern>
        <pattern id="field" width="112" height="126" patternUnits="userSpaceOnUse"><rect width="112" height="126" fill="url(#wool)"/>${fieldMotif}<circle cx="7" cy="9" r="2" fill="${light}"/><circle cx="105" cy="117" r="2" fill="${gold}"/></pattern>
        <filter id="shadow" x="-.3" y="-.2" width="1.6" height="1.5"><feGaussianBlur in="SourceAlpha" stdDeviation="17"/><feOffset dy="16"/><feComponentTransfer><feFuncA type="linear" slope=".75"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="soft"><feGaussianBlur stdDeviation="35"/></filter>
      </defs>
      <rect width="800" height="1280" fill="url(#wall)"/><rect width="800" height="1280" fill="url(#wallgrain)"/><rect width="800" height="1280" fill="url(#spot)"/>
      <ellipse cx="401" cy="211" rx="267" ry="176" fill="#f2c986" opacity=".1" filter="url(#soft)"/>
      <path d="m315 35 170 0 220 1245H95Z" fill="#d9aa67" opacity=".025"/>
      <rect x="94" y="83" width="612" height="1117" fill="#0c0907" opacity=".62" filter="url(#shadow)"/>
      <rect x="100" y="75" width="600" height="1124" fill="url(#wood)" stroke="#816342" stroke-opacity=".6" stroke-width="2"/>
      <path d="M107 82h586v1110H107Z" fill="none" stroke="#b48b55" stroke-opacity=".3" stroke-width="2"/>
      <path d="M117 92h566v1090H117Z" fill="#17110e" stroke="#100c0a" stroke-width="7"/>
      <rect x="127" y="102" width="546" height="1070" fill="#080706" stroke="#9e7848" stroke-opacity=".64" stroke-width="2"/>
      <rect x="137" y="112" width="526" height="1050" fill="#241810" stroke="#583d27" stroke-width="7"/>
      <g filter="url(#shadow)">
        <rect x="154" y="131" width="492" height="1012" fill="${red}" stroke="${gold}" stroke-width="5"/>
        <rect x="160" y="137" width="480" height="1000" fill="url(#border)"/>
        <rect x="190" y="166" width="420" height="942" fill="url(#field)" stroke="${light}" stroke-width="5"/>
        <rect x="197" y="173" width="406" height="928" fill="none" stroke="${gold}" stroke-width="2"/>
        <rect x="209" y="185" width="382" height="904" fill="none" stroke="${light}" stroke-opacity=".82" stroke-width="2"/>
        <rect x="216" y="192" width="368" height="890" fill="none" stroke="${gold}" stroke-width="3" stroke-dasharray="3 7"/>
        <polygon points="${outerPoints}" fill="${gold}" stroke="${light}" stroke-width="8"/>
        <polygon points="${innerPoints}" fill="${dark}" stroke="${red}" stroke-width="8"/>
        <polygon points="${centerPoints}" fill="${red}" stroke="${light}" stroke-width="7"/>
        ${centerpiece}
        ${blossoms}
        <g fill="${light}" stroke="${dark}" stroke-width="3">
          <path d="m400 262 14 16-14 16-14-16Z"/><path d="m400 1006 14 16-14 16-14-16Z"/>
          <path d="m235 650 14 16-14 16-14-16Z"/><path d="m565 650 14 16-14 16-14-16Z"/>
        </g>
        ${borderFlowers}
        <rect x="190" y="166" width="420" height="942" fill="url(#weave)" opacity=".8"/>
        <path d="M193 170h414M193 1104h414" stroke="#f4e3ba" stroke-opacity=".6" stroke-width="3"/>
      </g>
      <g stroke="${light}" stroke-opacity=".75" stroke-width="2">${Array.from({ length: 38 }, (_, index) => { const x = 160 + index * 12.8; return `<path d="M${x} 132v-13m0 1024v13" stroke-linecap="round"/>`; }).join("")}</g>
      <rect x="144" y="1147" width="512" height="15" fill="#120d0a" stroke="#a27c4a" stroke-width="2"/>
      <rect x="164" y="1180" width="220" height="49" fill="#18120d" stroke="#8f6c43" stroke-opacity=".65"/>
      <path d="M178 1192h91m-91 8h149m-149 8h124m-124 8h72" stroke="#d0b782" stroke-opacity=".55" stroke-width="2"/>
      <rect x="647" y="925" width="35" height="56" fill="#21170f" stroke="#a27b48" stroke-opacity=".6"/><path d="M654 936h21m-21 6h21m-21 6h15m-15 6h21" stroke="#d4ba8a" stroke-opacity=".65" stroke-width="2"/>
    </svg>`;
    const source = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(artwork)}`;
    imageCache.set(carpet.id, source);
    return source;
  }

  function safeLanguage() {
    try {
      return localStorage.getItem("gallery-language") === "az" ? "az" : "en";
    } catch (error) {
      console.warn("Language preference could not be read from local storage.", error);
      return "en";
    }
  }

  language = safeLanguage();
  document.documentElement.lang = language;
  gallery.carpets.forEach((carpet) => {
    carpet.artwork = museumCarpetImage(carpet);
  });

  function setLanguage(nextLanguage) {
    language = nextLanguage === "az" ? "az" : "en";
    try {
      localStorage.setItem("gallery-language", language);
    } catch (error) {
      console.warn("Language preference could not be saved to local storage.", error);
    }
    document.documentElement.lang = language;
    renderPage();
    translateStaticContent();
  }

  function translateStaticContent() {
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const value = t(element.dataset.i18n);
      const icon = element.querySelector(':scope > [aria-hidden="true"]');
      if (icon && !value.includes("<")) {
        const label = Array.from(element.childNodes).find((node) => node.nodeType === Node.TEXT_NODE);
        if (label) {
          label.textContent = `${value} `;
        } else {
          element.insertBefore(document.createTextNode(`${value} `), icon);
        }
      } else if (value.includes("<")) {
        element.innerHTML = value;
      } else {
        element.textContent = value;
      }
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
      element.setAttribute("aria-label", t(element.dataset.i18nAria));
    });
    document.querySelectorAll("[data-i18n-alt]").forEach((element) => {
      element.setAttribute("alt", t(element.dataset.i18nAlt));
    });

    document.querySelectorAll(".language-toggle").forEach((button) => {
      button.innerHTML = language === "en" ? "<span>AZ</span> / EN" : "AZ / <span>EN</span>";
      button.setAttribute("aria-label", language === "en" ? t("language.switchToAz") : "Dili ingilis dilinə dəyiş");
    });
    document.title = t(`page.${page}Title`);

    document.querySelectorAll("[data-nav]").forEach((link) => {
      if (link.dataset.nav === page) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function footerMarkup() {
    return `<div class="footer-main">
      <a class="brand footer-brand" href="index.html#top" data-i18n-aria="brand.home"><span class="brand-mark" aria-hidden="true">✳</span><span class="brand-name" data-i18n="brand.name">${t("brand.name")}</span></a>
      <p data-i18n="footer.note">${t("footer.note")}</p>
      <div class="footer-links"><span class="eyebrow">${t("footer.visit")}</span><a href="collections.html">${t("nav.collections")}</a><a href="schools.html">${t("nav.schools")}</a><a href="about.html">${t("nav.about")}</a></div>
    </div>
    <div class="footer-bottom"><span>© ${new Date().getFullYear()} ${t("footer.copyright")}</span><div class="footer-bottom-actions"><a href="index.html#top">${t("footer.location")} <span aria-hidden="true">↑</span></a><button class="language-toggle footer-language" type="button" aria-label="${t("language.switchToAz")}">AZ / EN</button></div></div>`;
  }

  function carpetCard(carpet, index) {
    const school = schoolById.get(carpet.school);
    return `<a class="carpet-card" href="artwork.html?id=${encodeURIComponent(carpet.id)}" style="--card-index:${index}">
      <div class="carpet-card-art"><img src="${carpet.artwork}" alt="${text(carpet.name)} ${withSchool("carpet.altSuffix", school)}" loading="lazy"><span class="card-arrow" aria-hidden="true">↗</span></div>
      <div class="carpet-card-copy"><div><p class="eyebrow">${text(carpet.schoolName)} <span>·</span> ${carpet.century === 18 ? t("collections.18") : t("collections.19")}</p><h3>${text(carpet.name)}</h3></div><span class="card-dimensions">${carpet.dimensions}</span></div>
    </a>`;
  }

  function renderHome() {
    const heroArtwork = document.querySelector(".hero-art");
    const featuredCarpet = carpetById.get("lampa-medallion");
    if (heroArtwork && featuredCarpet) heroArtwork.src = featuredCarpet.artwork;
    const schoolGrid = document.getElementById("home-schools");
    if (schoolGrid) {
      schoolGrid.innerHTML = gallery.schools.map((school, index) => `<a class="school-card" href="schools.html?school=${encodeURIComponent(school.id)}" style="--school-color:${school.colors[0]};--school-index:${index}">
        <span class="school-card-number">${String(index + 1).padStart(2, "0")}</span>
        <span class="school-card-symbol" aria-hidden="true">${["✳", "✣", "✦", "✳", "❋", "✣", "✹"][index]}</span>
        <span class="school-card-name">${text(school.name)}</span><span class="school-card-region">${text(school.region)}</span>
        <span class="school-card-arrow" aria-hidden="true">↗</span>
      </a>`).join("");
    }
    const carpetGrid = document.getElementById("home-carpets");
    if (carpetGrid) {
      carpetGrid.innerHTML = gallery.carpets.slice(0, 3).map(carpetCard).join("");
    }
  }

  function renderCollections() {
    const schoolFilters = document.getElementById("school-filters");
    const eraFilters = document.getElementById("era-filters");
    const grid = document.getElementById("collection-grid");
    if (!schoolFilters || !eraFilters || !grid) return;

    const schoolOptions = [["all", t("collections.all")], ...gallery.schools.filter((school) => gallery.carpets.some((carpet) => carpet.school === school.id)).map((school) => [school.id, text(school.name)])];
    schoolFilters.innerHTML = schoolOptions.map(([id, name]) => `<button class="filter-chip${schoolFilter === id ? " is-active" : ""}" type="button" data-school-filter="${id}" aria-pressed="${schoolFilter === id}">${name}</button>`).join("");
    const eras = [["all", t("collections.erasAll")], ["18", t("collections.18")], ["19", t("collections.19")]];
    eraFilters.innerHTML = eras.map(([id, name]) => `<button class="filter-chip${eraFilter === id ? " is-active" : ""}" type="button" data-era-filter="${id}" aria-pressed="${eraFilter === id}">${name}</button>`).join("");

    const filtered = gallery.carpets.filter((carpet) => (schoolFilter === "all" || carpet.school === schoolFilter) && (eraFilter === "all" || String(carpet.century) === eraFilter));
    grid.innerHTML = filtered.map(carpetCard).join("");
    document.getElementById("result-count").textContent = `${String(filtered.length).padStart(2, "0")} ${t("collections.results")}`;
    document.getElementById("empty-state").hidden = filtered.length !== 0;
  }

  function renderSchools() {
    const tabs = document.getElementById("school-tabs");
    const profile = document.getElementById("school-profile");
    if (!tabs || !profile) return;

    tabs.innerHTML = gallery.schools.map((school) => `<button class="school-tab${school.id === selectedSchool ? " is-active" : ""}" type="button" role="tab" id="tab-${school.id}" aria-controls="school-profile" aria-selected="${school.id === selectedSchool}" tabindex="${school.id === selectedSchool ? "0" : "-1"}" data-school="${school.id}">${text(school.name)}</button>`).join("");
    const school = schoolById.get(selectedSchool) || gallery.schools[0];
    profile.setAttribute("role", "tabpanel");
    profile.setAttribute("aria-labelledby", `tab-${school.id}`);
    profile.innerHTML = `<div class="school-profile-copy">
      <p class="eyebrow">${t("school.region")} · ${text(school.region)}</p>
      <h2>${text(school.name)} <em>${language === "en" ? "school" : "məktəbi"}</em></h2>
      <p class="school-history">${text(school.history)}</p>
      <div class="school-spec"><span class="eyebrow">${t("school.weave")}</span><p>${text(school.knots)}</p></div>
      <div class="school-spec"><span class="eyebrow">${t("school.dyes")}</span><div class="palette-swatches">${school.colors.map((color, index) => `<span class="palette-swatch" style="--swatch:${color}" title="${school.dyes[language][index]}"><i></i><small>${school.dyes[language][index]}</small></span>`).join("")}</div></div>
      <a class="text-link" href="collections.html?school=${encodeURIComponent(school.id)}">${t("school.readMore")} <span aria-hidden="true">↗</span></a>
    </div>
    <div class="school-weave-art weave-${school.pattern}" role="img" aria-label="${withSchool("school.motifAlt", school)}" style="--weave-a:${school.colors[0]};--weave-b:${school.colors[1]};--weave-c:${school.colors[2]};--weave-d:${school.colors[3]}">
      <div class="weave-inner"><span class="weave-diamond"></span><span class="weave-diamond"></span><span class="weave-diamond"></span><span class="weave-diamond"></span><span class="weave-center">✳</span></div>
    </div>`;
  }

  function renderArtwork() {
    const root = document.getElementById("artwork-content");
    if (!root) return;
    const id = new URLSearchParams(window.location.search).get("id");
    const carpet = carpetById.get(id);
    if (!carpet) {
      root.innerHTML = `<section class="not-found"><p class="eyebrow">404 · ${t("art.kicker")}</p><h1>${t("art.unavailable")}</h1><a class="button button-gold" href="collections.html">${t("art.notFoundLink")}</a></section>`;
      return;
    }
    root.innerHTML = `<a class="back-link" href="collections.html"><span aria-hidden="true">←</span> ${t("art.back")}</a>
      <section class="artwork-detail">
        <div class="artwork-visual"><div class="artwork-light" aria-hidden="true"></div><img src="${carpet.artwork}" alt="${text(carpet.name)} · ${withSchool("art.altSuffix", schoolById.get(carpet.school))}"></div>
        <div class="artwork-information">
          <p class="eyebrow">${t("art.kicker")} <span>·</span> ${text(carpet.schoolName)}</p>
          <h1>${text(carpet.name)}</h1>
          <p class="artwork-story">${text(carpet.story)}</p>
          <div class="artwork-specs">
            <div class="spec-row"><span class="eyebrow">${t("art.dimensions")}</span><b>${carpet.dimensions}</b></div>
            <div class="spec-row"><span class="eyebrow">${t("art.era")}</span><b>${text(carpet.era)}</b></div>
            <div class="spec-row"><span class="eyebrow">${t("art.knots")}</span><b>${text(carpet.knots)}</b></div>
          </div>
          <div class="artwork-dyes"><span class="eyebrow">${t("art.dyes")}</span><div class="dye-swatches">${carpet.dyes.map((dye) => `<span class="dye-swatch" title="${text(dye.name)}" style="--dye-color:${dye.color}"></span>`).join("")}</div><div class="dye-labels">${carpet.dyes.map((dye) => `<span>${text(dye.name)}</span>`).join("")}</div></div>
          <div class="provenance"><span class="eyebrow">${t("art.provenance")}</span><p>${text(carpet.provenance)}</p></div>
          <div class="valuation"><span class="eyebrow">${t("art.valuation")}</span><b>${carpet.valuation}</b></div>
          <button class="button button-gold inquiry-trigger" type="button">${t("art.inquire")} <span aria-hidden="true">↗</span></button>
        </div>
      </section>`;
    const trigger = root.querySelector(".inquiry-trigger");
    if (trigger) trigger.addEventListener("click", openInquiry);
  }

  function renderInquiry() {
    const content = document.getElementById("inquiry-form-content");
    if (!content || content.dataset.ready) return;
    content.dataset.ready = "true";
    content.innerHTML = `<p class="eyebrow" data-i18n="art.modalEyebrow"></p>
      <h2 id="inquiry-title" data-i18n="art.modalTitle"></h2>
      <p class="dialog-intro" data-i18n="art.modalText"></p>
      <form class="inquiry-form" id="inquiry-form">
        <label><span data-i18n="art.name"></span><input name="name" autocomplete="name" required></label>
        <label><span data-i18n="art.email"></span><input name="email" type="email" autocomplete="email" required></label>
        <label><span data-i18n="art.message"></span><textarea name="message" rows="3"></textarea></label>
        <button class="button button-gold" type="submit" data-i18n="art.submit"></button>
      </form>
      <p class="form-confirmation" id="form-confirmation" data-i18n="art.confirmation" role="status" aria-live="polite" hidden></p>`;
    translateStaticContent();
  }

  function openInquiry() {
    const dialog = document.getElementById("inquiry-dialog");
    const form = document.getElementById("inquiry-form");
    const confirmation = document.getElementById("form-confirmation");
    if (!dialog || !form || !confirmation) return;
    form.hidden = false;
    form.reset();
    confirmation.hidden = true;
    dialog.showModal();
  }

  function submitInquiry(event) {
    if (event.target.id !== "inquiry-form") return;
    event.preventDefault();
    const form = event.target;
    const confirmation = document.getElementById("form-confirmation");
    if (!form.reportValidity() || !confirmation) return;
    form.hidden = true;
    confirmation.textContent = t("art.confirmation");
    confirmation.hidden = false;
    window.clearTimeout(confirmationTimer);
    confirmationTimer = window.setTimeout(() => {
      document.getElementById("inquiry-dialog").close();
      const trigger = document.querySelector(".inquiry-trigger");
      if (trigger) trigger.focus();
    }, 2500);
  }

  function renderPage() {
    if (page === "home") renderHome();
    if (page === "collections") renderCollections();
    if (page === "schools") renderSchools();
    if (page === "artwork") renderArtwork();
    const footer = document.querySelector(".site-footer");
    if (footer) footer.innerHTML = footerMarkup();
  }

  document.addEventListener("DOMContentLoaded", () => {
    language = safeLanguage();
    const schoolParam = new URLSearchParams(window.location.search).get("school");
    if (schoolById.has(schoolParam)) selectedSchool = schoolParam;
    if (page === "collections") {
      const schoolParamForFilter = new URLSearchParams(window.location.search).get("school");
      if (gallery.schools.some((school) => school.id === schoolParamForFilter && gallery.carpets.some((carpet) => carpet.school === school.id))) {
        schoolFilter = schoolParamForFilter;
      }
    }
    renderInquiry();
    renderPage();
    translateStaticContent();

    document.addEventListener("click", (event) => {
      const languageButton = event.target.closest(".language-toggle");
      if (languageButton) {
        const footerButton = languageButton.classList.contains("footer-language");
        setLanguage(language === "en" ? "az" : "en");
        if (footerButton) document.querySelector(".footer-language").focus();
        return;
      }
      const schoolButton = event.target.closest("[data-school]");
      if (schoolButton && page === "schools") {
        selectedSchool = schoolButton.dataset.school;
        renderSchools();
        document.getElementById(`tab-${selectedSchool}`).focus();
      }
      const schoolChip = event.target.closest("[data-school-filter]");
      if (schoolChip && page === "collections") {
        schoolFilter = schoolChip.dataset.schoolFilter;
        renderCollections();
      }
      const eraChip = event.target.closest("[data-era-filter]");
      if (eraChip && page === "collections") {
        eraFilter = eraChip.dataset.eraFilter;
        renderCollections();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (page !== "schools" || !event.target.matches(".school-tab")) return;
      const tabs = Array.from(document.querySelectorAll(".school-tab"));
      const index = tabs.indexOf(event.target);
      const next = event.key === "ArrowRight" ? (index + 1) % tabs.length : event.key === "ArrowLeft" ? (index - 1 + tabs.length) % tabs.length : -1;
      if (next >= 0) {
        event.preventDefault();
        selectedSchool = tabs[next].dataset.school;
        renderSchools();
        document.getElementById(`tab-${selectedSchool}`).focus();
      }
    });
    document.addEventListener("submit", submitInquiry);
    const dialog = document.getElementById("inquiry-dialog");
    if (dialog) {
      dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener("close", () => window.clearTimeout(confirmationTimer));
    }
  });
}());
