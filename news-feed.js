(() => {
  const API_URL = "https://listanalyzer.sotaramafl.com/api/news?limit=60";
  const REFRESH_MS = 5 * 60 * 1000;

  const palettes = {
    ADE: ["#0F1432", "#FF001E", "#FFAA00"],
    BRI: ["#A30046", "#FDBE57", "#0055A3"],
    CAR: ["#031A29", "#FFFFFF"],
    COL: ["#000000", "#FFFFFF"],
    ESS: ["#CC2031", "#010101"],
    FRE: ["#2A0D54", "#FFFFFF"],
    GEE: ["#002B5C", "#FFFFFF"],
    GCS: ["#E21E26", "#FDB913"],
    GWS: ["#F47920", "#384752", "#FFFFFF"],
    HAW: ["#4D2004", "#FBBF15"],
    MEL: ["#0F1131", "#CC2031"],
    NTH: ["#1A3B8E", "#FFFFFF"],
    PTA: ["#000000", "#008AAB", "#FFFFFF"],
    RIC: ["#000000", "#FFD200"],
    STK: ["#000000", "#ED1B2F", "#FFFFFF"],
    SYD: ["#E1251B", "#FFFFFF"],
    WCE: ["#003087", "#F2A900"],
    WBD: ["#20539D", "#FFFFFF", "#BD002B"],
  };

  const categoryLabels = {
    injury: "Injury",
    selection: "Selection",
    contract: "Contract",
    tribunal: "Tribunal",
    training: "Training",
    milestone: "Milestone",
    trade: "Trade",
    general: "League news",
  };

  const rail = document.getElementById("newsRail");
  const showcase = document.querySelector(".newsShowcase");
  const statusText = document.getElementById("newsStatusText");
  const horizontalButton = document.getElementById("newsHorizontal");
  const verticalButton = document.getElementById("newsVertical");
  const previousButton = document.getElementById("newsPrev");
  const nextButton = document.getElementById("newsNext");
  if (!rail || !showcase || !statusText) return;

  const safeText = (value) => (value || "").toString().trim();
  const safeNumber = (value) => safeText(value).replace(/\D/g, "").slice(0, 3) || "–";
  const safeUrl = (value) => {
    try {
      const parsed = new URL(value);
      return ["https:", "http:"].includes(parsed.protocol) ? parsed.toString() : "";
    } catch {
      return "";
    }
  };

  const relativeTime = (value) => {
    const elapsed = Date.now() - Date.parse(value);
    if (!Number.isFinite(elapsed) || elapsed < 60_000) return "Just now";
    const minutes = Math.floor(elapsed / 60_000);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  const jerseyPattern = (teamId, primary, secondary, tertiary) => {
    switch (teamId) {
      case "ADE":
        return [18, 29, 40, 51, 62].map((y, index) =>
          `<rect x="7" y="${y}" width="56" height="7" fill="${index % 2 ? tertiary : secondary}"/>`
        ).join("");
      case "BRI":
        return `<rect x="7" y="48" width="56" height="34" fill="${tertiary}"/>
          <path d="M13 23 L35 42 L57 23" fill="none" stroke="${secondary}" stroke-width="5"/>`;
      case "CAR":
        return `<text x="35" y="48" text-anchor="middle" fill="${secondary}" font-size="16" font-weight="900" font-family="Georgia">C</text>`;
      case "COL":
        return Array.from({ length: 7 }, (_, index) =>
          `<rect x="${8 + index * 8}" y="5" width="8" height="78" fill="${index % 2 ? primary : secondary}"/>`
        ).join("");
      case "ESS":
        return `<polygon points="4,8 19,4 66,78 50,83" fill="${primary}"/>`;
      case "FRE":
        return `<path d="M8 21 L35 48 L62 21" fill="none" stroke="${secondary}" stroke-width="6"/>
          <path d="M10 34 L35 59 L60 34" fill="none" stroke="${secondary}" stroke-width="5"/>`;
      case "GEE":
        return [17, 30, 43, 56, 69].map((y) =>
          `<rect x="7" y="${y}" width="56" height="7" fill="${primary}"/>`
        ).join("");
      case "GCS":
        return `<path d="M8 9 L35 28 L62 9 L62 23 L35 42 L8 23 Z" fill="${secondary}"/>`;
      case "GWS":
        return `<path d="M7 5 L22 5 L27 82 L7 77 Z M63 5 L48 5 L43 82 L63 77 Z" fill="${secondary}"/>`;
      case "HAW":
        return Array.from({ length: 5 }, (_, index) =>
          `<rect x="${8 + index * 11}" y="5" width="11" height="78" fill="${index % 2 ? primary : secondary}"/>`
        ).join("");
      case "MEL":
        return `<path d="M8 5 H62 V20 L35 35 L8 20 Z" fill="${secondary}"/>`;
      case "NTH":
        return Array.from({ length: 5 }, (_, index) =>
          `<rect x="${8 + index * 11}" y="5" width="11" height="78" fill="${index % 2 ? secondary : primary}"/>`
        ).join("");
      case "PTA":
        return `<path d="M8 18 L35 48 L62 18" fill="none" stroke="${secondary}" stroke-width="7"/>
          <path d="M9 29 L35 59 L61 29" fill="none" stroke="${tertiary}" stroke-width="3"/>`;
      case "RIC":
        return `<polygon points="4,8 19,4 66,78 50,83" fill="${secondary}"/>`;
      case "STK":
        return `<rect x="8" y="5" width="18" height="78" fill="${primary}"/>
          <rect x="26" y="5" width="18" height="78" fill="${tertiary}"/>
          <rect x="44" y="5" width="18" height="78" fill="${secondary}"/>`;
      case "SYD":
        return `<rect x="7" y="29" width="56" height="54" fill="${secondary}"/>
          <path d="M8 5 H62 V18 L35 42 L8 18 Z" fill="${primary}"/>`;
      case "WCE":
        return `<path d="M8 10 C19 18 26 25 35 43 C44 25 51 18 62 10 V31 C50 39 43 49 35 64 C27 49 20 39 8 31 Z" fill="${secondary}"/>`;
      case "WBD":
        return `<rect x="7" y="35" width="56" height="15" fill="${tertiary}"/>
          <rect x="7" y="39" width="56" height="7" fill="${secondary}"/>`;
      default:
        return "";
    }
  };

  const jerseyMarkup = (story) => {
    const teamId = safeText(story?.player?.teamId).toUpperCase();
    const [primary, secondary, tertiary = secondary] = palettes[teamId] || ["#151c17", "#8ff0a6", "#FFFFFF"];
    const number = safeNumber(story?.player?.number);
    const clipId = `news-jersey-${safeText(story?.id).replace(/[^a-zA-Z0-9]/g, "").slice(0, 18)}`;
    const lightNumber = ["ADE", "BRI", "ESS", "FRE", "GWS", "MEL", "PTA", "RIC", "STK", "WBD"].includes(teamId);
    const numberFill = lightNumber ? "#FFFFFF" : teamId === "WCE" ? secondary : primary;
    const numberStroke = lightNumber ? "#070707" : "#FFFFFF";
    const path = "M21 4 C26 8 30 9.5 35 9.5 C40 9.5 44 8 49 4 L60 11 C57 22 56 33 57 45 L61 76 C53 80 44 82 35 82 C26 82 17 80 9 76 L13 45 C14 33 13 22 10 11 Z";

    return `<svg class="newsJersey" viewBox="0 0 70 90" role="img" aria-label="${teamId} guernsey number ${number}">
      <defs>
        <clipPath id="${clipId}"><path d="${path}"/></clipPath>
        <linearGradient id="${clipId}-light" x1="0" x2="1">
          <stop offset="0" stop-color="#000" stop-opacity=".2"/>
          <stop offset=".48" stop-color="#fff" stop-opacity=".08"/>
          <stop offset="1" stop-color="#000" stop-opacity=".22"/>
        </linearGradient>
      </defs>
      <path d="${path}" fill="${teamId === "ESS" ? secondary : primary}" stroke="rgba(255,255,255,.3)" stroke-width=".7"/>
      <g clip-path="url(#${clipId})">${jerseyPattern(teamId, primary, secondary, tertiary)}</g>
      <path d="${path}" fill="url(#${clipId}-light)"/>
      <text x="35" y="61" text-anchor="middle" fill="${numberFill}" stroke="${numberStroke}" stroke-width="1.35"
        paint-order="stroke" font-size="${number.length > 2 ? 24 : 30}" font-weight="950"
        font-family="Arial, sans-serif">${number}</text>
    </svg>`;
  };

  const createCard = (story) => {
    const teamId = safeText(story?.player?.teamId).toUpperCase();
    const [primary, secondary, tertiary] = palettes[teamId] || ["#151c17", "#8ff0a6", "#FFFFFF"];
    const card = document.createElement("article");
    card.className = "newsCard";
    card.style.setProperty("--team-primary", primary);
    card.style.setProperty("--team-secondary", secondary);

    const jerseyPanel = document.createElement("div");
    jerseyPanel.className = "newsJerseyPanel";
    const jerseyMount = document.createElement("div");
    jerseyMount.className = "newsJerseyMount";
    jerseyPanel.appendChild(jerseyMount);
    if (typeof window.SotaramJerseys?.render === "function") {
      window.SotaramJerseys.render(jerseyMount, {
        primary,
        secondary,
        tertiary,
        number: safeNumber(story?.player?.number),
        name: safeText(story?.player?.surname),
        teamId,
      });
    } else {
      jerseyMount.innerHTML = jerseyMarkup(story);
    }
    const playerName = document.createElement("span");
    playerName.className = "newsPlayerName";
    playerName.textContent = `${safeText(story?.player?.firstName)} ${safeText(story?.player?.surname)}`.trim();
    jerseyPanel.appendChild(playerName);

    const body = document.createElement("div");
    body.className = "newsCardBody";
    const meta = document.createElement("div");
    meta.className = "newsMeta";
    const category = document.createElement("span");
    category.className = "newsCategory";
    category.dataset.category = safeText(story?.category);
    category.textContent = categoryLabels[story?.category] || "AFL news";
    const time = document.createElement("time");
    time.dateTime = safeText(story?.publishedAt);
    time.textContent = relativeTime(story?.publishedAt);
    meta.append(category, time);

    const heading = document.createElement("h3");
    heading.textContent = safeText(story?.headline);
    const blurb = document.createElement("p");
    blurb.className = "newsCardBlurb";
    blurb.textContent = safeText(story?.summary);

    const footer = document.createElement("div");
    footer.className = "newsCardFooter";
    const team = document.createElement("span");
    team.className = "newsTeam";
    team.textContent = safeText(story?.player?.teamName);
    const source = document.createElement("a");
    source.className = "newsSource";
    source.href = safeUrl(story?.source?.url) || "#news";
    source.target = "_blank";
    source.rel = "noreferrer";
    source.textContent = `${safeText(story?.source?.name) || "Source"} ↗`;
    source.setAttribute("aria-label", `Read the original report at ${safeText(story?.source?.name) || "the source"}`);
    footer.append(team, source);
    body.append(meta, heading, blurb, footer);
    card.append(jerseyPanel, body);
    return card;
  };

  const renderEmpty = (message) => {
    rail.replaceChildren();
    const empty = document.createElement("div");
    empty.className = "newsEmpty";
    empty.textContent = message;
    rail.appendChild(empty);
  };

  const loadNews = async () => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15_000);
    try {
      const response = await fetch(API_URL, {
        cache: "no-store",
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`News request failed (${response.status})`);
      const payload = await response.json();
      const stories = Array.isArray(payload?.stories) ? payload.stories : [];
      if (!stories.length) {
        renderEmpty("No matched player updates yet. The news wire will check again automatically.");
      } else {
        rail.replaceChildren(...stories.map(createCard));
      }
      rail.setAttribute("aria-busy", "false");
      const updateLabel = `${stories.length} player update${stories.length === 1 ? "" : "s"}`;
      statusText.textContent = `${updateLabel} · refreshed ${relativeTime(stories[0]?.updatedAt || new Date().toISOString())} · checks every 30 minutes`;
    } catch (error) {
      renderEmpty("The AFL news wire is temporarily unavailable. Please check back shortly.");
      rail.setAttribute("aria-busy", "false");
      statusText.textContent = "News connection unavailable";
      console.warn("[SotaramAFL] News feed unavailable", error);
    } finally {
      window.clearTimeout(timeout);
    }
  };

  const setView = (view) => {
    const vertical = view === "vertical";
    rail.classList.toggle("isVertical", vertical);
    showcase.classList.toggle("isVertical", vertical);
    horizontalButton?.classList.toggle("isActive", !vertical);
    verticalButton?.classList.toggle("isActive", vertical);
    horizontalButton?.setAttribute("aria-pressed", String(!vertical));
    verticalButton?.setAttribute("aria-pressed", String(vertical));
    try { localStorage.setItem("sotaramAflNewsView", view); } catch {}
  };

  previousButton?.addEventListener("click", () => {
    rail.scrollBy({ left: -rail.clientWidth * 0.86, behavior: "smooth" });
  });
  nextButton?.addEventListener("click", () => {
    rail.scrollBy({ left: rail.clientWidth * 0.86, behavior: "smooth" });
  });
  horizontalButton?.addEventListener("click", () => setView("horizontal"));
  verticalButton?.addEventListener("click", () => setView("vertical"));

  try {
    if (localStorage.getItem("sotaramAflNewsView") === "vertical") setView("vertical");
  } catch {}

  void loadNews();
  window.setInterval(() => {
    if (document.visibilityState === "visible") void loadNews();
  }, REFRESH_MS);
})();
