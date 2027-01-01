(() => {
  "use strict";

  const STORAGE_KEY_API = "w2l_gmaps_api_key_v1";
  const STORAGE_KEY_PLACES = "w2l_saved_places_v1";
  const LEGACY_KEY_API = "mygooglemap_gmaps_api_key_v1";
  const LEGACY_KEY_PLACES = "mygooglemap_saved_places_v1";
  const SESSION_KEY_DEVICE = "w2l_device_override_v1";

  const MODE_META = {
    DRIVING: {
      label: "開車",
      gmapsDirMode: "driving",
      note: "開車模式會依各出發時段查詢即時與預測路況車程。",
      usesTraffic: true,
    },
    TWO_WHEELER: {
      label: "機車",
      gmapsDirMode: "driving",
      note: "機車模式透過 Google Maps Routes API 查詢機車路網與預測路況（需啟用 Routes API）。",
      usesTraffic: true,
    },
    TRANSIT: {
      label: "大眾運輸",
      gmapsDirMode: "transit",
      note: "大眾運輸模式會依各出發時段的捷運、公車與台鐵班次時刻表計算耗時。",
      usesTraffic: false,
    },
    BICYCLING: {
      label: "單車",
      gmapsDirMode: "bicycling",
      note: "單車模式以自行車道與一般道路估算耗時，較不受車流塞車影響。",
      usesTraffic: false,
    },
    WALKING: {
      label: "步行",
      gmapsDirMode: "walking",
      note: "步行模式耗時固定，不受交通尖峰影響。",
      usesTraffic: false,
    },
  };

  const PRESETS = {
    photo: {
      id: "photo",
      origin: "內湖科學園區",
      destination: "台北101",
      mode: "DRIVING",
      time: "17:00",
      probeMode: "forward",
      interval: 30,
      count: 5,
      exactPhotoDemo: {
        distanceKm: 9.4,
        durationsMin: [35, 35, 35, 30, 28],
        staticMin: 24,
      },
    },
    airport: {
      id: "airport",
      origin: "台北車站",
      destination: "桃園國際機場",
      mode: "DRIVING",
      time: "07:30",
      probeMode: "around",
      interval: 30,
      count: 5,
    },
    hsinchu: {
      id: "hsinchu",
      origin: "新竹科學園區",
      destination: "台北101",
      mode: "DRIVING",
      time: "17:30",
      probeMode: "around",
      interval: 30,
      count: 5,
    },
  };

  // Built-in Taiwan landmark coordinates as fallback if Nominatim is rate-limited
  const KNOWN_PLACES = [
    { match: ["內湖科學園區", "內科", "內湖"], lat: 25.0797, lng: 121.5754 },
    { match: ["台北101", "臺北101", "101", "信義區"], lat: 25.0339, lng: 121.5645 },
    { match: ["台北車站", "臺北車站", "北車"], lat: 25.0478, lng: 121.517 },
    { match: ["桃園國際機場", "桃園機場", "桃機"], lat: 25.0797, lng: 121.2342 },
    { match: ["新竹科學園區", "竹科"], lat: 24.7824, lng: 121.0079 },
    { match: ["板橋車站", "板橋"], lat: 25.0143, lng: 121.4637 },
    { match: ["南港軟體園區", "南港車站", "南港"], lat: 25.0554, lng: 121.612 },
    { match: ["台中車站", "臺中車站", "台中"], lat: 24.1369, lng: 120.685 },
    { match: ["左營高鐵", "高雄車站", "高雄"], lat: 22.6873, lng: 120.3075 },
    { match: ["淡水", "淡水老街"], lat: 25.1719, lng: 121.4404 },
    { match: ["松山機場"], lat: 25.0637, lng: 121.5517 },
  ];

  // DOM References
  const el = {
    connectionPill: document.getElementById("connectionPill"),
    openSavedPlacesBtn: document.getElementById("openSavedPlacesBtn"),
    savedPlacesBtnLabel: document.getElementById("savedPlacesBtnLabel"),
    openSettingsBtn: document.getElementById("openSettingsBtn"),
    mobileScreenSelect: document.getElementById("mobileScreenSelect"),
    mobileNextToStep2Btn: document.getElementById("mobileNextToStep2Btn"),
    refreshRoutesBtn: document.getElementById("refreshRoutesBtn"),
    routeAvoidRow: document.getElementById("routeAvoidRow"),
    avoidTollsCheckbox: document.getElementById("avoidTollsCheckbox"),
    avoidHighwaysCheckbox: document.getElementById("avoidHighwaysCheckbox"),
    candidateRoutesHint: document.getElementById("candidateRoutesHint"),
    routeCandidatesList: document.getElementById("routeCandidatesList"),
    formHeading: document.getElementById("formHeading"),
    deviceModeIndicator: document.getElementById("deviceModeIndicator"),
    toggleDeviceModeBtn: document.getElementById("toggleDeviceModeBtn"),
    footerSettingsBtn: document.getElementById("footerSettingsBtn"),
    noticeOpenSettingsBtn: document.getElementById("noticeOpenSettingsBtn"),
    errorOpenSettingsBtn: document.getElementById("errorOpenSettingsBtn"),
    drawerBackdrop: document.getElementById("drawerBackdrop"),
    settingsDrawer: document.getElementById("settingsDrawer"),
    closeSettingsBtn: document.getElementById("closeSettingsBtn"),
    apiKeyForm: document.getElementById("apiKeyForm"),
    apiKeyInput: document.getElementById("apiKeyInput"),
    clearKeyBtn: document.getElementById("clearKeyBtn"),
    keyStatusMsg: document.getElementById("keyStatusMsg"),

    savedPlacesDrawer: document.getElementById("savedPlacesDrawer"),
    closeSavedPlacesBtn: document.getElementById("closeSavedPlacesBtn"),
    homeWorkForm: document.getElementById("homeWorkForm"),
    homeAddressInput: document.getElementById("homeAddressInput"),
    workAddressInput: document.getElementById("workAddressInput"),
    homeWorkStatusMsg: document.getElementById("homeWorkStatusMsg"),
    takeoutDropzone: document.getElementById("takeoutDropzone"),
    takeoutFileInput: document.getElementById("takeoutFileInput"),
    pickTakeoutFileBtn: document.getElementById("pickTakeoutFileBtn"),
    importStatusMsg: document.getElementById("importStatusMsg"),
    addPlaceForm: document.getElementById("addPlaceForm"),
    customPlaceNameInput: document.getElementById("customPlaceNameInput"),
    customPlaceListSelect: document.getElementById("customPlaceListSelect"),
    customPlaceQueryInput: document.getElementById("customPlaceQueryInput"),
    addPlaceStatusMsg: document.getElementById("addPlaceStatusMsg"),
    savedCountText: document.getElementById("savedCountText"),
    savedFilterInput: document.getElementById("savedFilterInput"),
    savedPlacesList: document.getElementById("savedPlacesList"),
    exportPlacesBtn: document.getElementById("exportPlacesBtn"),
    clearAllPlacesBtn: document.getElementById("clearAllPlacesBtn"),

    routeForm: document.getElementById("routeForm"),
    originInput: document.getElementById("originInput"),
    destinationInput: document.getElementById("destinationInput"),
    clearOriginBtn: document.getElementById("clearOriginBtn"),
    clearDestinationBtn: document.getElementById("clearDestinationBtn"),
    originDropdown: document.getElementById("originDropdown"),
    destinationDropdown: document.getElementById("destinationDropdown"),
    useGpsBtn: document.getElementById("useGpsBtn"),
    swapBtn: document.getElementById("swapBtn"),
    modeButtons: Array.from(document.querySelectorAll(".mode-btn")),
    modeNote: document.getElementById("modeNote"),
    departureDateInput: document.getElementById("departureDateInput"),
    departureTimeInput: document.getElementById("departureTimeInput"),
    timeHint: document.getElementById("timeHint"),
    probeModeSelect: document.getElementById("probeModeSelect"),
    intervalSelect: document.getElementById("intervalSelect"),
    slotCountSelect: document.getElementById("slotCountSelect"),
    autoRefreshSelect: document.getElementById("autoRefreshSelect"),
    customStartGroup: document.getElementById("customStartGroup"),
    customStartTimeInput: document.getElementById("customStartTimeInput"),
    probePreview: document.getElementById("probePreview"),
    submitBtn: document.getElementById("submitBtn"),
    submitBtnLabel: document.getElementById("submitBtnLabel"),

    resultPanel: document.getElementById("resultPanel"),
    resultSourcePill: document.getElementById("resultSourcePill"),
    lastUpdatedText: document.getElementById("lastUpdatedText"),
    pipeEngineNode: document.getElementById("pipeEngineNode"),
    pipeCountNode: document.getElementById("pipeCountNode"),

    loadingState: document.getElementById("loadingState"),
    loadingTitle: document.getElementById("loadingTitle"),
    loadingDesc: document.getElementById("loadingDesc"),
    emptyState: document.getElementById("emptyState"),
    loadSampleBtn: document.getElementById("loadSampleBtn"),
    errorState: document.getElementById("errorState"),
    errorMessageBox: document.getElementById("errorMessageBox"),
    retryQueryBtn: document.getElementById("retryQueryBtn"),
    fullState: document.getElementById("fullState"),

    routeSummaryText: document.getElementById("routeSummaryText"),
    slotChart: document.getElementById("slotChart"),
    recommendationHeadline: document.getElementById("recommendationHeadline"),
    recommendationReason: document.getElementById("recommendationReason"),
    statDeparture: document.getElementById("statDeparture"),
    statDuration: document.getElementById("statDuration"),
    statArrival: document.getElementById("statArrival"),
    statDistance: document.getElementById("statDistance"),
    demoNoticeBar: document.getElementById("demoNoticeBar"),
    demoNoticeText: document.getElementById("demoNoticeText"),
    openGoogleMapsLink: document.getElementById("openGoogleMapsLink"),

    autoPollBar: document.getElementById("autoPollBar"),
    pollCountdownText: document.getElementById("pollCountdownText"),
    togglePollPauseBtn: document.getElementById("togglePollPauseBtn"),
    pollNowBtn: document.getElementById("pollNowBtn"),
  };

  // App state
  const state = {
    mode: "DRIVING",
    apiKey: "",
    apiKeySource: "none", // "none" | "local" | "config"
    googleMapsLoadedKey: "",
    googleMapsLoadPromise: null,
    originCoords: null,
    destCoords: null,
    activePresetId: "photo",
    lastResult: null,
    selectedSlotIndex: 3,
    isQuerying: false,
    pollTimerId: null,
    pollRemainingSec: 0,
    pollPaused: false,
    activeDrawer: null, // null | "settings" | "saved"
    deviceMode: "desktop", // "desktop" | "mobile"
    deviceOverride: null, // null | "desktop" | "mobile"
    mobileScreen: "route", // "route" | "schedule" | "result" | "places" | "settings"
    candidateRoutes: [],
    selectedCandidateIndex: 0,
    candidateQueryKey: "",
    isFetchingCandidates: false,
    avoidTolls: false,
    avoidHighways: false,
    placesSessionToken: null,
    remoteSearchTimers: { origin: null, destination: null },
    remoteSearchSeq: { origin: 0, destination: 0 },
    remoteSuggestions: { origin: [], destination: [] },
    remoteSearchLoading: { origin: false, destination: false },
    remoteSearchNotice: { origin: "", destination: "" },
    lastFocusedBeforeDrawer: null,
    clearConfirmTimer: null,
    clearConfirmArmed: false,
    savedPlaces: {
      home: "",
      work: "",
      items: [], // { id, name, address, listName, lat, lng, url }
    },
  };

  // Formatting utilities
  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function formatDateInput(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function formatTimeHHMM(date) {
    return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  }

  function formatDurationMinutes(minutes) {
    const rounded = Math.max(1, Math.round(minutes));
    if (rounded < 60) {
      return `${rounded} 分鐘`;
    }
    const hrs = Math.floor(rounded / 60);
    const mins = rounded % 60;
    return mins === 0 ? `${hrs} 小時` : `${hrs} 小時 ${mins} 分`;
  }

  function formatCountdown(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${pad2(m)}:${pad2(s)}`;
  }

  function parseDateTime(dateStr, timeStr) {
    const [y, m, d] = (dateStr || "").split("-").map(Number);
    const [hh, mm] = (timeStr || "17:00").split(":").map(Number);
    if (!y || !m || !d || Number.isNaN(hh) || Number.isNaN(mm)) {
      return new Date();
    }
    return new Date(y, m - 1, d, hh, mm, 0, 0);
  }

  function roundUpToInterval(date, intervalMin = 15) {
    const ms = intervalMin * 60 * 1000;
    return new Date(Math.ceil(date.getTime() / ms) * ms);
  }

  function makeId() {
    return `pl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  // Returns true only when the place has a real saved name (excludes raw lat/lng, DMS coords, URLs, dropped pins)
  function hasRealPlaceName(name) {
    const s = (name || "").trim();
    if (!s) return false;
    // Decimal coordinate pair: "25.0339, 121.5645" or "(25.0339, 121.5645)"
    if (/^\(?\s*-?\d{1,3}(?:\.\d+)?\s*[,\s]\s*-?\d{1,3}(?:\.\d+)?\s*\)?$/.test(s)) return false;
    // DMS coordinate pair: 25°02'02.3"N 121°33'52.1"E
    if (/^\d{1,3}°\s*\d{1,2}['′]\s*\d{1,2}(?:\.\d+)?["″]?\s*[NS]\s*,?\s*\d{1,3}°\s*\d{1,2}['′]\s*\d{1,2}(?:\.\d+)?["″]?\s*[EW]$/i.test(s)) {
      return false;
    }
    // Pure URL
    if (/^https?:\/\//i.test(s)) return false;
    // Pure Plus Code without locality name (e.g. "2H5R+8X" or "7QQ32H5R+8X")
    if (/^[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}$/i.test(s)) return false;
    // Generic unnamed pin labels
    if (/^(dropped\s*pin|pinned\s*location|已放置的圖釘|已釘選的地點|未命名的地點|無標題|unnamed\s*road|null|undefined)$/i.test(s)) {
      return false;
    }
    return true;
  }

  // Parse coordinates & name from pasted Google Maps URL or raw "lat, lng" string
  function parseLocationString(raw) {
    const text = (raw || "").trim();
    if (!text) return { address: "", lat: null, lng: null, url: "", extractedName: "" };

    // Direct lat,lng pair
    const coordOnly = text.match(/^(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)$/);
    if (coordOnly) {
      const lat = parseFloat(coordOnly[1]);
      const lng = parseFloat(coordOnly[2]);
      if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
        return { address: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, lat, lng, url: "", extractedName: "" };
      }
    }

    // Google Maps URL patterns
    if (/^https?:\/\//i.test(text)) {
      let lat = null;
      let lng = null;
      let extractedName = "";

      const dataBang = text.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
      const atCoord = text.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
      const qCoord = text.match(/[?&](?:q|ll|query)=(-?\d+\.\d+),(-?\d+\.\d+)/);

      if (dataBang) {
        lat = parseFloat(dataBang[1]);
        lng = parseFloat(dataBang[2]);
      } else if (qCoord) {
        lat = parseFloat(qCoord[1]);
        lng = parseFloat(qCoord[2]);
      } else if (atCoord) {
        lat = parseFloat(atCoord[1]);
        lng = parseFloat(atCoord[2]);
      }

      const placeMatch = text.match(/\/maps\/place\/([^/?#]+)/);
      if (placeMatch) {
        try {
          extractedName = decodeURIComponent(placeMatch[1].replace(/\+/g, " "));
        } catch {
          extractedName = placeMatch[1];
        }
      }

      const address =
        extractedName || (lat !== null && lng !== null ? `${lat.toFixed(5)}, ${lng.toFixed(5)}` : text);
      return { address, lat, lng, url: text, extractedName };
    }

    return { address: text, lat: null, lng: null, url: "", extractedName: "" };
  }

  // RFC-4180 CSV Parser (supports UTF-8 BOM, quoted fields, commas & newlines inside quotes)
  function parseCsvText(rawText) {
    const text = rawText.replace(/^\uFEFF/, "");
    const rows = [];
    let row = [];
    let field = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i += 1;
          } else {
            inQuotes = false;
          }
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field.trim());
        field = "";
      } else if (ch === "\r" || ch === "\n") {
        if (ch === "\r" && text[i + 1] === "\n") {
          i += 1;
        }
        row.push(field.trim());
        if (row.some((cell) => cell.length > 0)) {
          rows.push(row);
        }
        row = [];
        field = "";
      } else {
        field += ch;
      }
    }

    if (field.length > 0 || row.length > 0) {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) {
        rows.push(row);
      }
    }

    return rows;
  }

  function inferListNameFromFilename(filename) {
    const base = (filename || "匯入清單").replace(/\.(csv|json|geojson)$/i, "").trim();
    if (/^saved[\s_-]*places$/i.test(base)) return "已加星號";
    if (/^favorites?$/i.test(base)) return "我的最愛";
    if (/^want[\s_-]*to[\s_-]*go$/i.test(base)) return "想去的地方";
    return base || "Google Maps 收藏";
  }

  // Parse Google Takeout CSV / GeoJSON / App Backup JSON
  function parseImportedFile(filename, content) {
    const lower = filename.toLowerCase();
    const listName = inferListNameFromFilename(filename);

    if (lower.endsWith(".json") || lower.endsWith(".geojson")) {
      const parsed = JSON.parse(content.replace(/^\uFEFF/, ""));
      const imported = [];
      let skippedUnnamed = 0;
      let home = "";
      let work = "";

      // App's own backup JSON format
      if (
        parsed &&
        (parsed.format === "w2l-saved-places-v1" || parsed.format === "mygooglemap-saved-places-v1")
      ) {
        if (typeof parsed.home === "string") home = parsed.home.trim();
        if (typeof parsed.work === "string") work = parsed.work.trim();
        if (Array.isArray(parsed.items)) {
          parsed.items.forEach((it) => {
            const name = String(it?.name || "").trim();
            if (!hasRealPlaceName(name)) {
              skippedUnnamed += 1;
              return;
            }
            imported.push({
              id: makeId(),
              name,
              address: String(it.address || name).trim(),
              listName: String(it.listName || "常用地點").trim(),
              lat: typeof it.lat === "number" ? it.lat : null,
              lng: typeof it.lng === "number" ? it.lng : null,
              url: typeof it.url === "string" ? it.url : "",
            });
          });
        }
        return { items: imported, skippedUnnamed, home, work };
      }

      // Google Takeout GeoJSON: Saved Places.json
      const features = Array.isArray(parsed?.features) ? parsed.features : [];
      features.forEach((feat) => {
        const props = feat?.properties || {};
        const loc = props.location || {};
        const coords = Array.isArray(feat?.geometry?.coordinates) ? feat.geometry.coordinates : null;
        const lng = coords && typeof coords[0] === "number" && (coords[0] !== 0 || coords[1] !== 0) ? coords[0] : null;
        const lat = coords && typeof coords[1] === "number" && (coords[0] !== 0 || coords[1] !== 0) ? coords[1] : null;
        const url = props["Google Maps URL"] || props.google_maps_url || props.url || "";
        const urlParsed = parseLocationString(url);

        const rawName = (loc.name || props.Title || props.title || urlParsed.extractedName || "").trim();
        if (!hasRealPlaceName(rawName)) {
          skippedUnnamed += 1;
          return;
        }
        const address = (loc.address || props.Address || rawName).trim();

        imported.push({
          id: makeId(),
          name: rawName,
          address: hasRealPlaceName(address) ? address : rawName,
          listName,
          lat: lat ?? urlParsed.lat,
          lng: lng ?? urlParsed.lng,
          url,
        });
      });

      return { items: imported, skippedUnnamed, home, work };
    }

    // Google Takeout CSV (Title,Note,URL,Tags,Comment)
    const rows = parseCsvText(content);
    if (rows.length < 2) {
      return { items: [], skippedUnnamed: 0, home: "", work: "" };
    }

    const header = rows[0].map((h) => h.toLowerCase());
    const idxTitle = header.findIndex((h) => ["title", "name", "名稱", "標題", "地點"].includes(h));
    const idxUrl = header.findIndex((h) => ["url", "link", "網址", "google maps url"].includes(h));
    const idxAddress = header.findIndex((h) => ["address", "地址"].includes(h));
    const idxNote = header.findIndex((h) => ["note", "備註", "comment", "評論"].includes(h));
    const idxTags = header.findIndex((h) => ["tags", "tag", "標籤", "清單", "list"].includes(h));

    const titleCol = idxTitle >= 0 ? idxTitle : 0;
    const urlCol = idxUrl >= 0 ? idxUrl : Math.min(2, header.length - 1);

    const imported = [];
    let skippedUnnamed = 0;
    for (let r = 1; r < rows.length; r += 1) {
      const cols = rows[r].slice();

      // Rejoin unquoted Google Maps URL fragments split by commas inside @lat,lng,17z
      if (urlCol >= 0 && cols.length > header.length && /^https?:\/\//i.test(cols[urlCol] || "")) {
        const extraCount = cols.length - header.length;
        const urlParts = cols.slice(urlCol, urlCol + 1 + extraCount);
        cols.splice(urlCol, 1 + extraCount, urlParts.join(","));
      }

      const rawTitle = (cols[titleCol] || "").trim();
      const rawUrl = urlCol >= 0 ? (cols[urlCol] || "").trim() : "";
      const rawAddress = idxAddress >= 0 ? (cols[idxAddress] || "").trim() : "";
      const rawNote = idxNote >= 0 ? (cols[idxNote] || "").trim() : "";
      const rawTag = idxTags >= 0 ? (cols[idxTags] || "").trim() : "";

      const urlInfo = parseLocationString(rawUrl);
      const name = rawTitle || urlInfo.extractedName || "";
      if (!hasRealPlaceName(name)) {
        skippedUnnamed += 1;
        continue;
      }

      const address =
        rawAddress && !/^https?:\/\//i.test(rawAddress) && hasRealPlaceName(rawAddress)
          ? rawAddress
          : name;

      imported.push({
        id: makeId(),
        name,
        address,
        note: rawNote,
        listName: rawTag || listName,
        lat: urlInfo.lat,
        lng: urlInfo.lng,
        url: rawUrl,
      });
    }

    return { items: imported, skippedUnnamed, home: "", work: "" };
  }

  // Saved Places Storage & Helpers
  function loadSavedPlaces() {
    try {
      let raw = localStorage.getItem(STORAGE_KEY_PLACES);
      if (!raw) {
        const legacy = localStorage.getItem(LEGACY_KEY_PLACES);
        if (legacy) {
          raw = legacy;
          localStorage.setItem(STORAGE_KEY_PLACES, legacy);
        }
      }
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
        const cleanedItems = rawItems.filter((item) => hasRealPlaceName(item?.name));
        state.savedPlaces = {
          home: typeof parsed.home === "string" ? parsed.home : "",
          work: typeof parsed.work === "string" ? parsed.work : "",
          items: cleanedItems,
        };
        if (cleanedItems.length !== rawItems.length) {
          localStorage.setItem(STORAGE_KEY_PLACES, JSON.stringify(state.savedPlaces));
        }
      }
    } catch {
      // Keep empty default
    }
  }

  function persistSavedPlaces() {
    localStorage.setItem(STORAGE_KEY_PLACES, JSON.stringify(state.savedPlaces));
    updateSavedPlacesUi();
  }

  function getAllPickerOptions() {
    const options = [];
    if (state.savedPlaces.home.trim()) {
      const parsed = parseLocationString(state.savedPlaces.home);
      options.push({
        id: "pinned_home",
        name: "住家",
        address: parsed.address,
        queryValue: parsed.address,
        listName: "快捷",
        isPinned: true,
        lat: parsed.lat,
        lng: parsed.lng,
      });
    }
    if (state.savedPlaces.work.trim()) {
      const parsed = parseLocationString(state.savedPlaces.work);
      options.push({
        id: "pinned_work",
        name: "公司",
        address: parsed.address,
        queryValue: parsed.address,
        listName: "快捷",
        isPinned: true,
        lat: parsed.lat,
        lng: parsed.lng,
      });
    }
    state.savedPlaces.items.forEach((item) => {
      const queryValue =
        item.address && item.address !== item.name && !/^-?\d+\.\d+,\s*-?\d+\.\d+$/.test(item.address)
          ? item.address
          : item.name;
      options.push({
        ...item,
        queryValue,
        isPinned: false,
      });
    });
    return options;
  }

  function applyPlaceToField(target, place) {
    const inputEl = target === "origin" ? el.originInput : el.destinationInput;
    const displayVal = place.name === "住家" || place.name === "公司" ? place.address : place.queryValue || place.name;
    inputEl.value = displayVal;

    const coords =
      typeof place.lat === "number" && typeof place.lng === "number"
        ? { lat: place.lat, lng: place.lng }
        : null;

    if (target === "origin") {
      state.originCoords = coords;
    } else {
      state.destCoords = coords;
    }
    state.activePresetId = null;
    invalidateCandidates();
    updateClearButtons();
    closePlaceDropdowns();
  }

  function updateClearButtons() {
    if (el.clearOriginBtn) {
      el.clearOriginBtn.hidden = el.originInput.value.trim().length === 0;
    }
    if (el.clearDestinationBtn) {
      el.clearDestinationBtn.hidden = el.destinationInput.value.trim().length === 0;
    }
  }

  function renderPlaceDropdown(target) {
    const inputEl = target === "origin" ? el.originInput : el.destinationInput;
    const dropEl = target === "origin" ? el.originDropdown : el.destinationDropdown;
    const rawQuery = inputEl.value.trim();
    const query = rawQuery.toLowerCase();
    const allOptions = getAllPickerOptions();

    const filteredSaved = query
      ? allOptions.filter(
          (opt) =>
            opt.name.toLowerCase().includes(query) ||
            (opt.address || "").toLowerCase().includes(query) ||
            (opt.listName || "").toLowerCase().includes(query)
        )
      : allOptions;

    const remoteList = rawQuery.length >= 1 ? state.remoteSuggestions[target] || [] : [];
    const isRemoteLoading = rawQuery.length >= 1 && Boolean(state.remoteSearchLoading[target]);
    const remoteNotice = rawQuery.length >= 1 ? state.remoteSearchNotice[target] || "" : "";

    if (filteredSaved.length === 0 && remoteList.length === 0 && !isRemoteLoading && !remoteNotice) {
      dropEl.hidden = true;
      return;
    }

    dropEl.innerHTML = "";

    // 1. Live Google Maps / Map Keyword Suggestions (shown first when typing!)
    if (rawQuery.length >= 1 && (remoteList.length > 0 || isRemoteLoading || remoteNotice)) {
      const secHeader = document.createElement("div");
      secHeader.className = "place-dropdown-section";
      secHeader.textContent = state.apiKey ? "Google 地圖搜尋建議" : "地點關鍵字搜尋建議";
      dropEl.appendChild(secHeader);

      if (isRemoteLoading && remoteList.length === 0) {
        const loadingNote = document.createElement("div");
        loadingNote.className = "place-dropdown-note";
        loadingNote.textContent = `正在搜尋「${rawQuery}」相關地點...`;
        dropEl.appendChild(loadingNote);
      }

      remoteList.forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "place-option";
        btn.setAttribute("role", "option");

        const main = document.createElement("span");
        main.className = "place-option-main";
        const nameSpan = document.createElement("span");
        nameSpan.className = "place-option-name";
        nameSpan.textContent = item.mainText;
        main.appendChild(nameSpan);

        if (item.secondaryText) {
          const subSpan = document.createElement("span");
          subSpan.className = "place-option-sub";
          subSpan.textContent = item.secondaryText;
          main.appendChild(subSpan);
        }

        const badge = document.createElement("span");
        badge.className = "place-badge";
        badge.textContent = item.sourceBadge || "地圖";

        btn.append(main, badge);
        btn.addEventListener("mousedown", (e) => {
          e.preventDefault();
          selectRemoteSuggestion(target, item);
        });
        dropEl.appendChild(btn);
      });

      if (remoteNotice) {
        const noteEl = document.createElement("div");
        noteEl.className = "place-dropdown-note";
        noteEl.textContent = remoteNotice;
        dropEl.appendChild(noteEl);
      }
    }

    // 2. Saved Places (Home, Work, Imported Google Maps Favorites)
    if (filteredSaved.length > 0) {
      const header = document.createElement("div");
      header.className = "place-dropdown-header";
      const headerText = document.createElement("span");
      headerText.textContent = `從我的收藏帶入（${filteredSaved.length} 筆）`;
      const manageBtn = document.createElement("button");
      manageBtn.type = "button";
      manageBtn.className = "text-link-btn";
      manageBtn.textContent = "管理收藏";
      manageBtn.addEventListener("mousedown", (e) => {
        e.preventDefault();
        closePlaceDropdowns();
        openSavedDrawer();
      });
      header.append(headerText, manageBtn);
      dropEl.appendChild(header);

      filteredSaved.slice(0, 8).forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "place-option";
        btn.setAttribute("role", "option");

        const main = document.createElement("span");
        main.className = "place-option-main";
        const nameSpan = document.createElement("span");
        nameSpan.className = "place-option-name";
        nameSpan.textContent = opt.name;
        main.appendChild(nameSpan);

        if (opt.address && opt.address !== opt.name) {
          const subSpan = document.createElement("span");
          subSpan.className = "place-option-sub";
          subSpan.textContent = opt.address;
          main.appendChild(subSpan);
        }

        const badge = document.createElement("span");
        badge.className = opt.isPinned ? "place-badge is-pinned" : "place-badge";
        badge.textContent = opt.listName || "常用";

        btn.append(main, badge);
        btn.addEventListener("mousedown", (e) => {
          e.preventDefault();
          applyPlaceToField(target, opt);
        });
        dropEl.appendChild(btn);
      });
    }

    dropEl.hidden = false;
  }

  async function selectRemoteSuggestion(target, item) {
    const inputEl = target === "origin" ? el.originInput : el.destinationInput;
    const displayLabel = item.fullText || item.mainText;
    inputEl.value = displayLabel;
    state.activePresetId = null;
    invalidateCandidates();
    updateClearButtons();
    closePlaceDropdowns();

    // If coordinates are already present (OSM fallback)
    if (typeof item.lat === "number" && typeof item.lng === "number") {
      if (target === "origin") state.originCoords = { lat: item.lat, lng: item.lng };
      else state.destCoords = { lat: item.lat, lng: item.lng };
      return;
    }

    // Resolve exact Place details & coordinates via Places API (New)
    if (item.placePrediction && typeof item.placePrediction.toPlace === "function") {
      try {
        const place = item.placePrediction.toPlace();
        await place.fetchFields({ fields: ["displayName", "formattedAddress", "location"] });
        state.placesSessionToken = null; // Consume session token per Google billing guidelines
        const name = place.displayName || item.mainText;
        const addr = place.formattedAddress || "";
        inputEl.value = addr && !addr.includes(name) ? `${name} ${addr}` : name || addr || displayLabel;
        if (place.location) {
          const loc = typeof place.location.toJSON === "function" ? place.location.toJSON() : {
            lat: typeof place.location.lat === "function" ? place.location.lat() : place.location.lat,
            lng: typeof place.location.lng === "function" ? place.location.lng() : place.location.lng,
          };
          if (typeof loc.lat === "number" && typeof loc.lng === "number") {
            if (target === "origin") state.originCoords = { lat: loc.lat, lng: loc.lng };
            else state.destCoords = { lat: loc.lat, lng: loc.lng };
          }
        }
        invalidateCandidates();
        updateClearButtons();
      } catch {
        // Keep the displayLabel already written to input
      }
      return;
    }

    // Legacy PlacesService fallback if item came from AutocompleteService
    if (item.placeId && window.google?.maps?.places?.PlacesService) {
      try {
        const svc = new window.google.maps.places.PlacesService(document.createElement("div"));
        svc.getDetails({ placeId: item.placeId, fields: ["name", "formatted_address", "geometry"] }, (res, status) => {
          if (status === "OK" && res?.geometry?.location) {
            const loc = { lat: res.geometry.location.lat(), lng: res.geometry.location.lng() };
            if (target === "origin") state.originCoords = loc;
            else state.destCoords = loc;
            invalidateCandidates();
          }
        });
      } catch {
        // Keep text value
      }
    }
  }

  function scheduleRemotePlaceSearch(target) {
    const inputEl = target === "origin" ? el.originInput : el.destinationInput;
    const query = inputEl.value.trim();

    if (state.remoteSearchTimers[target]) {
      window.clearTimeout(state.remoteSearchTimers[target]);
      state.remoteSearchTimers[target] = null;
    }

    // Need at least 1 CJK char or 2 ASCII chars to trigger live search
    const hasCjk = /[\u4e00-\u9fff]/.test(query);
    if (!query || (!hasCjk && query.length < 2)) {
      state.remoteSuggestions[target] = [];
      state.remoteSearchLoading[target] = false;
      state.remoteSearchNotice[target] = "";
      renderPlaceDropdown(target);
      return;
    }

    state.remoteSearchLoading[target] = true;
    state.remoteSearchNotice[target] = "";
    renderPlaceDropdown(target);

    state.remoteSearchTimers[target] = window.setTimeout(() => {
      fetchRemotePlaceSuggestions(target, query);
    }, 220);
  }

  async function fetchRemotePlaceSuggestions(target, query) {
    const seq = ++state.remoteSearchSeq[target];
    let suggestions = [];
    let notice = "";

    // 1. Primary: Google Maps Places API (New) — AutocompleteSuggestion.fetchAutocompleteSuggestions
    if (state.apiKey) {
      let googleWorked = false;
      let googleDenied = false;

      try {
        await loadGoogleMapsApi(state.apiKey);
        const placesLib = await window.google.maps.importLibrary("places");

        if (placesLib?.AutocompleteSuggestion && typeof placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions === "function") {
          if (!state.placesSessionToken && placesLib.AutocompleteSessionToken) {
            state.placesSessionToken = new placesLib.AutocompleteSessionToken();
          }

          const req = {
            input: query,
            language: "zh-TW",
            region: "tw",
          };
          if (state.placesSessionToken) {
            req.sessionToken = state.placesSessionToken;
          }

          const resp = await placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions(req);
          if (Array.isArray(resp?.suggestions)) {
            suggestions = resp.suggestions
              .filter((s) => s && s.placePrediction)
              .slice(0, 6)
              .map((s) => {
                const pred = s.placePrediction;
                const mainText = pred.mainText?.text || pred.text?.text || pred.text?.toString() || "";
                const secondaryText = pred.secondaryText?.text || "";
                return {
                  mainText,
                  secondaryText,
                  fullText: mainText,
                  placePrediction: pred,
                  sourceBadge: "Google 地圖",
                };
              });
            googleWorked = true;
          }
        }
      } catch (err) {
        const msg = String(err?.message || err || "");
        if (/not enabled|denied|403|blocked|permission|legacy/i.test(msg)) {
          googleDenied = true;
        }
      }

      // 2. Fallback: Legacy Google AutocompleteService if Places API (Legacy) is enabled instead
      if (!googleWorked && window.google?.maps?.places?.AutocompleteService) {
        try {
          const svc = new window.google.maps.places.AutocompleteService();
          const preds = await new Promise((resolve) => {
            svc.getPlacePredictions(
              { input: query, componentRestrictions: { country: "tw" } },
              (list, status) => {
                if (status === "OK" && Array.isArray(list)) resolve(list);
                else resolve(null);
              }
            );
          });
          if (Array.isArray(preds)) {
            suggestions = preds.slice(0, 6).map((p) => ({
              mainText: p.structured_formatting?.main_text || p.description,
              secondaryText: p.structured_formatting?.secondary_text || "",
              fullText: p.description,
              placeId: p.place_id,
              sourceBadge: "Google 地圖",
            }));
            googleWorked = true;
          }
        } catch {
          // Proceed to OSM fallback below
        }
      }

      if (!googleWorked && googleDenied) {
        notice = "提示：若要顯示完整 Google 商家關鍵字建議，請在 Google Cloud 啟用「Places API (New)」（目前先以公開地圖補全）。";
      }
    }

    // 3. Fallback: OpenStreetMap Nominatim Taiwan search (works even without Places API!)
    if (suggestions.length === 0) {
      try {
        const url =
          `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=tw&accept-language=zh-TW&q=${encodeURIComponent(query)}`;
        const resp = await fetch(url, { headers: { Accept: "application/json" } });
        if (resp.ok) {
          const data = await resp.json();
          if (Array.isArray(data)) {
            suggestions = data.map((d) => {
              const parts = (d.display_name || "").split(",").map((p) => p.trim());
              const mainText = d.name || parts[0] || query;
              const secondaryText = parts.slice(1, 4).join(" ");
              return {
                mainText,
                secondaryText,
                fullText: mainText,
                lat: parseFloat(d.lat),
                lng: parseFloat(d.lon),
                sourceBadge: "地點建議",
              };
            });
          }
        }
      } catch {
        // Silently ignore offline errors
      }
    }

    // Discard stale out-of-order response
    if (seq !== state.remoteSearchSeq[target]) return;

    state.remoteSuggestions[target] = suggestions;
    state.remoteSearchLoading[target] = false;
    state.remoteSearchNotice[target] = notice;

    const inputEl = target === "origin" ? el.originInput : el.destinationInput;
    if (document.activeElement === inputEl) {
      renderPlaceDropdown(target);
    }
  }

  function closePlaceDropdowns() {
    el.originDropdown.hidden = true;
    el.destinationDropdown.hidden = true;
  }

  function updateSavedPlacesUi() {
    const total =
      state.savedPlaces.items.length +
      (state.savedPlaces.home.trim() ? 1 : 0) +
      (state.savedPlaces.work.trim() ? 1 : 0);

    el.savedPlacesBtnLabel.textContent = total > 0 ? `我的地點 (${total})` : "我的地點";
    const mobilePlacesOption = el.mobileScreenSelect?.querySelector('option[value="places"]');
    if (mobilePlacesOption) {
      mobilePlacesOption.textContent = total > 0 ? `4. 我的地點與收藏管理 (${total})` : "4. 我的地點與收藏管理";
    }
    el.savedCountText.textContent = `${state.savedPlaces.items.length} 筆收藏地點`;
    el.homeAddressInput.value = state.savedPlaces.home;
    el.workAddressInput.value = state.savedPlaces.work;

    // Update Home / Work quick chips tooltip
    document.querySelectorAll("[data-quick-slot='home']").forEach((btn) => {
      btn.title = state.savedPlaces.home ? `帶入住家：${state.savedPlaces.home}` : "尚未設定住家，點擊前往設定";
    });
    document.querySelectorAll("[data-quick-slot='work']").forEach((btn) => {
      btn.title = state.savedPlaces.work ? `帶入公司：${state.savedPlaces.work}` : "尚未設定公司，點擊前往設定";
    });

    renderSavedPlacesList();
  }

  function renderSavedPlacesList() {
    const filter = (el.savedFilterInput.value || "").trim().toLowerCase();
    const list = state.savedPlaces.items.filter((item) => {
      if (!filter) return true;
      return (
        item.name.toLowerCase().includes(filter) ||
        (item.address || "").toLowerCase().includes(filter) ||
        (item.listName || "").toLowerCase().includes(filter)
      );
    });

    el.savedPlacesList.innerHTML = "";

    if (list.length === 0) {
      const empty = document.createElement("p");
      empty.className = "field-hint";
      empty.style.padding = "var(--space-3) 0";
      empty.textContent =
        state.savedPlaces.items.length === 0
          ? "尚未匯入或新增收藏地點。可由上方匯入 Google Takeout 檔案，或手動加入常用地點。"
          : "找不到符合搜尋關鍵字的收藏地點。";
      el.savedPlacesList.appendChild(empty);
      return;
    }

    list.forEach((item) => {
      const row = document.createElement("div");
      row.className = "saved-item";

      const info = document.createElement("div");
      info.className = "saved-item-info";

      const titleRow = document.createElement("div");
      titleRow.className = "saved-item-title-row";
      const nameEl = document.createElement("span");
      nameEl.className = "saved-item-name";
      nameEl.textContent = item.name;
      const badgeEl = document.createElement("span");
      badgeEl.className = "place-badge";
      badgeEl.textContent = item.listName || "常用";
      titleRow.append(nameEl, badgeEl);
      info.appendChild(titleRow);

      if (item.address && item.address !== item.name) {
        const addrEl = document.createElement("span");
        addrEl.className = "saved-item-addr";
        addrEl.textContent = item.address;
        info.appendChild(addrEl);
      }

      const actions = document.createElement("div");
      actions.className = "saved-item-actions";

      const asOriginBtn = document.createElement("button");
      asOriginBtn.type = "button";
      asOriginBtn.className = "mini-btn";
      asOriginBtn.textContent = "起點";
      asOriginBtn.addEventListener("click", () => {
        applyPlaceToField("origin", { ...item, queryValue: item.address || item.name });
        if (state.deviceMode === "mobile") {
          setMobileScreen("route");
        } else {
          closeActiveDrawer();
        }
      });

      const asDestBtn = document.createElement("button");
      asDestBtn.type = "button";
      asDestBtn.className = "mini-btn";
      asDestBtn.textContent = "終點";
      asDestBtn.addEventListener("click", () => {
        applyPlaceToField("destination", { ...item, queryValue: item.address || item.name });
        if (state.deviceMode === "mobile") {
          setMobileScreen("route");
        } else {
          closeActiveDrawer();
        }
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "mini-btn is-danger";
      delBtn.textContent = "刪除";
      delBtn.addEventListener("click", () => {
        state.savedPlaces.items = state.savedPlaces.items.filter((x) => x.id !== item.id);
        persistSavedPlaces();
      });

      actions.append(asOriginBtn, asDestBtn, delBtn);
      row.append(info, actions);
      el.savedPlacesList.appendChild(row);
    });
  }

  async function handleImportFiles(fileList) {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    let added = 0;
    let skippedDup = 0;
    let skippedUnnamed = 0;
    let failedFiles = 0;

    const existingKeys = new Set(
      state.savedPlaces.items.map((x) => `${x.name.toLowerCase()}|${(x.url || x.address || "").toLowerCase()}`)
    );

    for (const file of files) {
      try {
        const text = await file.text();
        const { items, skippedUnnamed: fileUnnamed, home, work } = parseImportedFile(file.name, text);
        skippedUnnamed += fileUnnamed || 0;
        if (home && !state.savedPlaces.home) state.savedPlaces.home = home;
        if (work && !state.savedPlaces.work) state.savedPlaces.work = work;

        items.forEach((item) => {
          const dedupeKey = `${item.name.toLowerCase()}|${(item.url || item.address || "").toLowerCase()}`;
          if (existingKeys.has(dedupeKey)) {
            skippedDup += 1;
            return;
          }
          existingKeys.add(dedupeKey);
          state.savedPlaces.items.push(item);
          added += 1;
        });
      } catch {
        failedFiles += 1;
      }
    }

    persistSavedPlaces();

    const notes = [];
    if (skippedUnnamed > 0) notes.push(`已排除 ${skippedUnnamed} 筆僅有座標無地名`);
    if (skippedDup > 0) notes.push(`略過 ${skippedDup} 筆重複`);
    const extra = notes.length > 0 ? `（${notes.join("、")}）` : "";

    if (added === 0 && failedFiles > 0) {
      el.importStatusMsg.textContent = "檔案格式無法解析，請確認匯入的是 Google Takeout 的 CSV 或 JSON 檔案。";
      el.importStatusMsg.className = "key-status-msg is-err";
    } else if (added === 0 && (skippedDup > 0 || skippedUnnamed > 0)) {
      el.importStatusMsg.textContent = `未新增新地點${extra}。`;
      el.importStatusMsg.className = "key-status-msg is-ok";
    } else if (added === 0) {
      el.importStatusMsg.textContent = "檔案中未找到可匯入的具名地點資料。";
      el.importStatusMsg.className = "key-status-msg is-err";
    } else {
      el.importStatusMsg.textContent = `成功匯入 ${added} 筆 Google Maps 收藏地點${extra}，現在點擊出發地或目的地即可快速帶入。`;
      el.importStatusMsg.className = "key-status-msg is-ok";
    }
  }

  function handleExportPlaces() {
    const payload = {
      format: "w2l-saved-places-v1",
      exportedAt: new Date().toISOString(),
      home: state.savedPlaces.home,
      work: state.savedPlaces.work,
      items: state.savedPlaces.items,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `w2l-places-${formatDateInput(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function getNowMinuteFloor(nowDate = new Date()) {
    return new Date(
      nowDate.getFullYear(),
      nowDate.getMonth(),
      nowDate.getDate(),
      nowDate.getHours(),
      nowDate.getMinutes(),
      0,
      0
    );
  }

  // Generate the departure time slots the app will actively probe.
  // Rule:
  // - Never produce slots before current time (now) when departing now or today.
  // - If planned time is "now", only show now and future slots.
  // - If planned time is in the future, allow slots before & after planned time,
  //   clamped so the earliest slot is never earlier than now.
  function generateDepartureSlots({
    dateStr,
    timeStr,
    probeMode,
    intervalMin,
    count,
    customStartStr,
    nowDate = new Date(),
    allowPastForDemo = false,
  }) {
    const plannedDate = parseDateTime(dateStr, timeStr);
    const intervalMs = intervalMin * 60 * 1000;
    const nowFloorMs = getNowMinuteFloor(nowDate).getTime();
    const plannedMs = plannedDate.getTime();
    const slots = [];
    let startMs;
    let clampedByNow = false;
    let shiftedPastToTomorrow = false;

    const isStrictlyPastToday = !allowPastForDemo && plannedMs < nowFloorMs - 5 * 60 * 1000;
    const effectivePlannedMs = isStrictlyPastToday ? plannedMs + 24 * 60 * 60 * 1000 : plannedMs;
    if (isStrictlyPastToday) {
      shiftedPastToTomorrow = true;
    }

    if (probeMode === "around") {
      const half = Math.floor(count / 2);
      if (allowPastForDemo) {
        startMs = effectivePlannedMs - half * intervalMs;
      } else {
        const availableBeforeMs = Math.max(0, effectivePlannedMs - nowFloorMs);
        const maxBeforeSteps = Math.min(half, Math.floor(availableBeforeMs / intervalMs));
        if (maxBeforeSteps < half) {
          clampedByNow = true;
        }
        startMs = effectivePlannedMs - maxBeforeSteps * intervalMs;
        if (startMs < nowFloorMs) {
          startMs = nowFloorMs;
          clampedByNow = true;
        }
      }
    } else if (probeMode === "custom") {
      const customStart = parseDateTime(dateStr, customStartStr || timeStr);
      startMs = customStart.getTime();
      if (!allowPastForDemo && startMs < nowFloorMs) {
        startMs = nowFloorMs;
        clampedByNow = true;
      }
    } else {
      // forward
      startMs = effectivePlannedMs;
      if (!allowPastForDemo && startMs < nowFloorMs) {
        startMs = nowFloorMs;
        clampedByNow = true;
      }
    }

    for (let i = 0; i < count; i += 1) {
      const dt = new Date(startMs + i * intervalMs);
      const isPlanned = Math.abs(dt.getTime() - effectivePlannedMs) < 60 * 1000;
      slots.push({
        index: i,
        departureDate: dt,
        label: formatTimeHHMM(dt),
        isPlanned,
      });
    }

    return {
      plannedDate: new Date(effectivePlannedMs),
      slots,
      clampedByNow,
      shiftedPastToTomorrow,
    };
  }

  function ensureFutureSlotsForLiveApi(slots, nowMs = Date.now()) {
    const minApiFutureMs = nowMs + 90 * 1000;
    const recentToleranceMs = 10 * 60 * 1000;
    const oneDayMs = 24 * 60 * 60 * 1000;
    let shiftedToTomorrow = false;

    const adjustedSlots = slots.map((slot) => {
      const t = slot.departureDate.getTime();
      if (t >= minApiFutureMs) {
        return { ...slot, queryDate: slot.departureDate };
      }
      // Slot is "now" (within 10 min of current time): query immediate live traffic instead of shifting to tomorrow
      if (nowMs - t <= recentToleranceMs) {
        return { ...slot, queryDate: new Date(minApiFutureMs) };
      }
      // Truly earlier today: shift that slot to tomorrow's same clock time
      let nextMs = t;
      while (nextMs < minApiFutureMs) {
        nextMs += oneDayMs;
      }
      shiftedToTomorrow = true;
      return { ...slot, queryDate: new Date(nextMs) };
    });

    return { adjustedSlots, shiftedToTomorrow };
  }

  // Sweet-spot departure recommendation engine (exact logic matching reference photo)
  function computeRecommendation(results) {
    if (!results || results.length === 0) {
      return null;
    }

    let minSlot = results[0];
    let maxSlot = results[0];
    for (const item of results) {
      if (item.durationMin < minSlot.durationMin) {
        minSlot = item;
      }
      if (item.durationMin > maxSlot.durationMin) {
        maxSlot = item;
      }
    }

    const plannedSlot = results.find((item) => item.isPlanned) || results[0];
    const spreadMin = maxSlot.durationMin - minSlot.durationMin;

    if (spreadMin <= 1) {
      const target = plannedSlot;
      return {
        recommendedIndex: target.index,
        headline: `「各時段車程相近，${target.label} 出發即可」`,
        reason: `所有查詢時段皆約 ${formatDurationMinutes(target.durationMin)}，預計 ${target.arrivalLabel} 抵達`,
        badgeMap: { [target.index]: "建議出發" },
      };
    }

    const toleranceMin = Math.max(3, Math.round(minSlot.durationMin * 0.08));
    let sweetSpot = null;

    for (const item of results) {
      if (item.index >= minSlot.index) {
        break;
      }
      const extraTravelMin = item.durationMin - minSlot.durationMin;
      const earlierArrivalMin = Math.round((minSlot.arrivalMs - item.arrivalMs) / 60000);
      const noticeablyBetterThanWorst = maxSlot.durationMin - item.durationMin >= 2;

      if (extraTravelMin <= toleranceMin && earlierArrivalMin >= 10 && noticeablyBetterThanWorst) {
        sweetSpot = {
          slot: item,
          extraTravelMin,
          earlierArrivalMin,
        };
        break;
      }
    }

    const badgeMap = {};

    if (sweetSpot) {
      const rec = sweetSpot.slot;
      badgeMap[rec.index] = "建議出發";
      if (minSlot.index !== rec.index) {
        badgeMap[minSlot.index] = "最短車程";
      }

      const verb = rec.isPlanned ? "維持" : "建議改成";
      const suffix = rec.isPlanned ? "最順暢" : "";
      const headline = `「${verb} ${rec.label} 出發${suffix}」`;
      const reason =
        sweetSpot.extraTravelMin === 0
          ? `與 ${minSlot.label} 同樣只需 ${formatDurationMinutes(rec.durationMin)}，卻能早 ${sweetSpot.earlierArrivalMin} 分鐘到`
          : `比 ${minSlot.label} 出發只多 ${sweetSpot.extraTravelMin} 分鐘，卻能早 ${sweetSpot.earlierArrivalMin} 分鐘到`;

      return {
        recommendedIndex: rec.index,
        headline,
        reason,
        badgeMap,
      };
    }

    badgeMap[minSlot.index] = "建議出發";
    const savedVsPlanned = plannedSlot.durationMin - minSlot.durationMin;
    const savedVsMax = maxSlot.durationMin - minSlot.durationMin;

    let headline;
    let reason;

    if (minSlot.isPlanned) {
      headline = `「維持 ${minSlot.label} 出發最省時」`;
      reason = `比最塞時段（${maxSlot.label}）少塞 ${savedVsMax} 分鐘，預計 ${minSlot.arrivalLabel} 抵達`;
    } else if (savedVsPlanned > 0) {
      headline = `「建議改成 ${minSlot.label} 出發」`;
      reason = `比原訂 ${plannedSlot.label} 少花 ${savedVsPlanned} 分鐘車程，預計 ${minSlot.arrivalLabel} 抵達`;
    } else {
      headline = `「建議改成 ${minSlot.label} 出發」`;
      reason = `查詢時段中最順暢，比 ${maxSlot.label} 省下 ${savedVsMax} 分鐘`;
    }

    return {
      recommendedIndex: minSlot.index,
      headline,
      reason,
      badgeMap,
    };
  }

  // Google Maps JS API Dynamic Loader
  function loadGoogleMapsApi(apiKey) {
    if (!apiKey) {
      return Promise.reject(new Error("尚未設定 Google Maps API Key"));
    }

    if (window.google && window.google.maps && state.googleMapsLoadedKey === apiKey) {
      return Promise.resolve(window.google.maps);
    }

    if (state.googleMapsLoadPromise && state.googleMapsLoadedKey === apiKey) {
      return state.googleMapsLoadPromise;
    }

    state.googleMapsLoadedKey = apiKey;
    state.googleMapsLoadPromise = new Promise((resolve, reject) => {
      const existing = document.getElementById("gmaps-dynamic-script");
      if (existing) {
        existing.remove();
      }

      const callbackName = "__gmapsInitCallback_" + Date.now();
      window[callbackName] = () => {
        delete window[callbackName];
        if (window.google && window.google.maps) {
          setupPlacesAutocomplete();
          resolve(window.google.maps);
        } else {
          reject(new Error("Google Maps SDK 載入後無法初始化。"));
        }
      };

      const script = document.createElement("script");
      script.id = "gmaps-dynamic-script";
      script.async = true;
      script.defer = true;
      script.src =
        `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}` +
        `&v=weekly&language=zh-TW&region=TW&libraries=places,routes&callback=${callbackName}`;
      script.onerror = () => {
        delete window[callbackName];
        state.googleMapsLoadPromise = null;
        reject(new Error("無法載入 Google Maps JavaScript API，請確認網路連線與 API 金鑰。"));
      };

      document.head.appendChild(script);
    });

    return state.googleMapsLoadPromise;
  }

  function setupPlacesAutocomplete() {
    // Handled via modern Places API (New) AutocompleteSuggestion inside unified dropdown
  }

  // Candidate Route Selector (Google Maps alternative routes on Step 2 / Desktop)
  function getCandidateCacheKey() {
    const o = el.originInput.value.trim();
    const d = el.destinationInput.value.trim();
    const avoidKey =
      state.mode === "DRIVING" || state.mode === "TWO_WHEELER"
        ? `t${state.avoidTolls ? 1 : 0}h${state.avoidHighways ? 1 : 0}`
        : "none";
    return `${o}|${d}|${state.mode}|${avoidKey}|${state.apiKey ? "live" : "demo"}`;
  }

  function updateAvoidOptionsUi() {
    const supportsAvoid = state.mode === "DRIVING" || state.mode === "TWO_WHEELER";
    if (el.routeAvoidRow) {
      el.routeAvoidRow.hidden = !supportsAvoid;
    }
    if (el.avoidTollsCheckbox) {
      el.avoidTollsCheckbox.checked = state.avoidTolls;
    }
    if (el.avoidHighwaysCheckbox) {
      el.avoidHighwaysCheckbox.checked = state.avoidHighways;
    }
  }

  function buildRouteModifiers(mode) {
    if ((mode === "DRIVING" || mode === "TWO_WHEELER") && (state.avoidTolls || state.avoidHighways)) {
      return {
        avoidTolls: Boolean(state.avoidTolls),
        avoidHighways: Boolean(state.avoidHighways),
      };
    }
    return null;
  }

  function getAvoidSummaryTags(mode) {
    if (mode !== "DRIVING" && mode !== "TWO_WHEELER") return [];
    const tags = [];
    if (state.avoidTolls) tags.push("避開收費站");
    if (state.avoidHighways) tags.push("避開高速公路");
    return tags;
  }

  function getSelectedCandidateRoute() {
    if (!state.candidateRoutes || state.candidateRoutes.length === 0) return null;
    return state.candidateRoutes[state.selectedCandidateIndex] || state.candidateRoutes[0];
  }

  function invalidateCandidates() {
    state.candidateQueryKey = "";
    state.candidateRoutes = [];
    state.selectedCandidateIndex = 0;
  }

  function pickMatchingRoute(routes, targetCandidate) {
    if (!Array.isArray(routes) || routes.length === 0) return null;
    if (!targetCandidate || routes.length === 1) return routes[0];

    const targetDesc = (targetCandidate.description || "").trim().toLowerCase();
    if (targetDesc) {
      const exact = routes.find((r) => (r.description || r.summary || "").trim().toLowerCase() === targetDesc);
      if (exact) return exact;

      const targetTokens = targetDesc.split(/[、,，\s和與]+/).filter((t) => t.length >= 2);
      if (targetTokens.length > 0) {
        let bestOverlap = null;
        let bestScore = 0;
        routes.forEach((r) => {
          const d = (r.description || r.summary || "").trim().toLowerCase();
          const score = targetTokens.filter((t) => d.includes(t)).length;
          if (score > bestScore) {
            bestScore = score;
            bestOverlap = r;
          }
        });
        if (bestOverlap && bestScore > 0) return bestOverlap;
      }
    }

    if (typeof targetCandidate.distanceMeters === "number") {
      let closest = routes[0];
      let minDiff = Infinity;
      routes.forEach((r) => {
        const dist = typeof r.distanceMeters === "number" ? r.distanceMeters : r.legs?.[0]?.distance?.value;
        if (typeof dist === "number") {
          const diff = Math.abs(dist - targetCandidate.distanceMeters);
          if (diff < minDiff) {
            minDiff = diff;
            closest = r;
          }
        }
      });
      return closest;
    }

    return routes[0];
  }

  function renderCandidateRoutes() {
    if (!el.routeCandidatesList) return;
    el.routeCandidatesList.innerHTML = "";

    if (state.isFetchingCandidates) {
      el.candidateRoutesHint.textContent = state.apiKey
        ? "正在向 Google Maps 取得建議路線..."
        : "正在取得建議路線...";
      return;
    }

    if (state.candidateRoutes.length === 0) {
      el.candidateRoutesHint.textContent = "設定出發地與目的地後，點「更新建議路線」即可選擇要走的路線。";
      return;
    }

    const modeInfo = MODE_META[state.mode] || MODE_META.DRIVING;
    el.candidateRoutesHint.textContent =
      state.candidateRoutes.length > 1
        ? `已找到 ${state.candidateRoutes.length} 條${modeInfo.label}建議路線，請點選你要走的路線再查各時段車程：`
        : `已取得${modeInfo.label}建議路線，設定下方出發時間後即可主動查詢各時段車程：`;

    state.candidateRoutes.forEach((route, idx) => {
      const isSelected = idx === state.selectedCandidateIndex;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "route-candidate-btn";
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(isSelected));

      const main = document.createElement("span");
      main.className = "route-candidate-main";

      const title = document.createElement("span");
      title.className = "route-candidate-title";
      title.textContent = route.title;
      main.appendChild(title);

      if (route.subtitle) {
        const sub = document.createElement("span");
        sub.className = "route-candidate-sub";
        sub.textContent = route.subtitle;
        main.appendChild(sub);
      }

      if (Array.isArray(route.warnings) && route.warnings.length > 0) {
        route.warnings.slice(0, 2).forEach((w) => {
          const warn = document.createElement("span");
          warn.className = "route-candidate-warn";
          warn.textContent = w;
          main.appendChild(warn);
        });
      }

      const meta = document.createElement("span");
      meta.className = "route-candidate-meta";
      const dur = document.createElement("span");
      dur.className = "route-candidate-duration";
      dur.textContent = formatDurationMinutes(route.durationMin);
      meta.appendChild(dur);

      if (route.distanceKm !== null && route.distanceKm !== undefined) {
        const dist = document.createElement("span");
        dist.className = "route-candidate-distance";
        dist.textContent = `${route.distanceKm} 公里`;
        meta.appendChild(dist);
      }

      btn.append(main, meta);
      btn.addEventListener("click", () => {
        state.selectedCandidateIndex = idx;
        renderCandidateRoutes();
      });
      el.routeCandidatesList.appendChild(btn);
    });
  }

  async function fetchCandidateRoutes({ force = false } = {}) {
    const origin = el.originInput.value.trim();
    const destination = el.destinationInput.value.trim();
    if (!origin || !destination) {
      state.candidateRoutes = [];
      renderCandidateRoutes();
      return;
    }

    const cacheKey = getCandidateCacheKey();
    if (!force && state.candidateQueryKey === cacheKey && state.candidateRoutes.length > 0) {
      renderCandidateRoutes();
      return;
    }

    state.isFetchingCandidates = true;
    if (el.refreshRoutesBtn) el.refreshRoutesBtn.disabled = true;
    renderCandidateRoutes();

    try {
      const planned = parseDateTime(el.departureDateInput.value, el.departureTimeInput.value);
      const nowPlus = Date.now() + 90 * 1000;
      const queryTime = planned.getTime() >= nowPlus ? planned : new Date(nowPlus);
      let candidates = [];

      if (state.apiKey) {
        await loadGoogleMapsApi(state.apiKey);
        let fetchedLive = false;

        try {
          const routesLib = await window.google.maps.importLibrary("routes");
          if (routesLib?.Route && typeof routesLib.Route.computeRoutes === "function") {
            const req = {
              origin: state.originCoords
                ? { lat: state.originCoords.lat, lng: state.originCoords.lng }
                : origin,
              destination: state.destCoords
                ? { lat: state.destCoords.lat, lng: state.destCoords.lng }
                : destination,
              travelMode: state.mode,
              computeAlternativeRoutes: true,
              fields: ["description", "durationMillis", "distanceMeters", "warnings", "routeLabels"],
            };

            if (state.mode === "DRIVING" || state.mode === "TWO_WHEELER") {
              req.routingPreference = "TRAFFIC_AWARE";
              req.departureTime = queryTime;
              const modifiers = buildRouteModifiers(state.mode);
              if (modifiers) req.routeModifiers = modifiers;
            } else if (state.mode === "TRANSIT") {
              req.departureTime = queryTime;
            }

            const resp = await routesLib.Route.computeRoutes(req);
            if (Array.isArray(resp?.routes) && resp.routes.length > 0) {
              candidates = resp.routes.map((r, idx) => {
                const desc = (r.description || "").trim();
                const labels = Array.isArray(r.routeLabels) ? r.routeLabels : [];
                const isDefault = labels.includes("DEFAULT_ROUTE") || idx === 0;
                const isFuel = labels.includes("FUEL_EFFICIENT");
                const durationMin =
                  typeof r.durationMillis === "number" ? Math.max(1, Math.round(r.durationMillis / 60000)) : 20;
                const distanceMeters = typeof r.distanceMeters === "number" ? r.distanceMeters : null;
                const distanceKm = distanceMeters !== null ? Number((distanceMeters / 1000).toFixed(1)) : null;

                return {
                  id: `g_${idx}`,
                  index: idx,
                  description: desc,
                  title: desc ? `途經 ${desc}` : `建議路線 ${idx + 1}`,
                  subtitle: isDefault ? "Google Maps 預設最快路線" : isFuel ? "節能建議路線" : "替代路線",
                  durationMin,
                  distanceKm,
                  distanceMeters,
                  warnings: Array.isArray(r.warnings) ? r.warnings.filter(Boolean) : [],
                  isDefault,
                };
              });
              fetchedLive = true;
            }
          }
        } catch {
          // Fallback to DirectionsService below
        }

        if (!fetchedLive && state.mode !== "TWO_WHEELER") {
          const directionsService = new window.google.maps.DirectionsService();
          const req = {
            origin: state.originCoords || origin,
            destination: state.destCoords || destination,
            travelMode: window.google.maps.TravelMode[state.mode] || window.google.maps.TravelMode.DRIVING,
            provideRouteAlternatives: true,
          };
          if (state.mode === "DRIVING") {
            req.drivingOptions = {
              departureTime: queryTime,
              trafficModel: window.google.maps.TrafficModel.BEST_GUESS,
            };
            if (state.avoidTolls) req.avoidTolls = true;
            if (state.avoidHighways) req.avoidHighways = true;
          } else if (state.mode === "TRANSIT") {
            req.transitOptions = { departureTime: queryTime };
          }
          const dirResp = await directionsService.route(req);
          if (Array.isArray(dirResp?.routes) && dirResp.routes.length > 0) {
            candidates = dirResp.routes.map((r, idx) => {
              const leg = r.legs?.[0];
              const desc = (r.summary || "").trim();
              const sec = leg?.duration_in_traffic?.value ?? leg?.duration?.value ?? 1800;
              const distM = leg?.distance?.value ?? null;
              return {
                id: `d_${idx}`,
                index: idx,
                description: desc,
                title: desc ? `途經 ${desc}` : `建議路線 ${idx + 1}`,
                subtitle: idx === 0 ? "Google Maps 預設路線" : "替代路線",
                durationMin: Math.max(1, Math.round(sec / 60)),
                distanceKm: distM !== null ? Number((distM / 1000).toFixed(1)) : null,
                distanceMeters: distM,
                warnings: Array.isArray(r.warnings) ? r.warnings.filter(Boolean) : [],
                isDefault: idx === 0,
              };
            });
          }
        }
      } else {
        // Offline / Demo mode: query OSRM alternatives when possible
        const originPt = state.originCoords || (await geocodePlaceFallback(origin));
        const destPt = state.destCoords || (await geocodePlaceFallback(destination));
        const mult = estimateTrafficMultiplier(planned, state.mode);

        if (originPt && destPt) {
          try {
            const osrmProfile = state.mode === "WALKING" ? "foot" : state.mode === "BICYCLING" ? "bike" : "driving";
            const osrmUrl = `https://router.project-osrm.org/route/v1/${osrmProfile}/${originPt.lng},${originPt.lat};${destPt.lng},${destPt.lat}?overview=false&alternatives=3`;
            const resp = await fetch(osrmUrl);
            if (resp.ok) {
              const data = await resp.json();
              if (Array.isArray(data?.routes) && data.routes.length > 0) {
                candidates = data.routes.slice(0, 3).map((r, idx) => {
                  const baseMin = Math.max(4, r.duration / 60);
                  const modeAdj = state.mode === "TRANSIT" ? baseMin * 1.28 + 6 : state.mode === "TWO_WHEELER" ? baseMin * 0.94 : baseMin;
                  const desc = (r.legs?.[0]?.summary || "").trim();
                  return {
                    id: `o_${idx}`,
                    index: idx,
                    description: desc,
                    title: desc ? `途經 ${desc}` : idx === 0 ? "建議最快路線（推估）" : `替代路線 ${idx + 1}（推估）`,
                    subtitle: idx === 0 ? "預設建議路線（連接 Google Maps 金鑰可查即時路線）" : "替代推估路線",
                    durationMin: Math.max(3, Math.round(modeAdj * mult)),
                    baseFreeFlowMin: modeAdj,
                    distanceKm: Number((r.distance / 1000).toFixed(1)),
                    distanceMeters: Math.round(r.distance),
                    warnings: [],
                    isDefault: idx === 0,
                  };
                });
              }
            }
          } catch {
            // Fall through to deterministic fallback below
          }
        }

        if (candidates.length === 0) {
          const isPhoto = state.activePresetId === "photo";
          const baseKm = isPhoto ? 9.4 : 14.2;
          const baseMin = isPhoto ? 24 : 26;
          candidates = [
            {
              id: "demo_0",
              index: 0,
              description: isPhoto ? "堤頂大道與基隆路" : "主要幹道",
              title: isPhoto ? "途經 堤頂大道與基隆路" : "建議主要路線（推估）",
              subtitle: "推估預設路線",
              durationMin: isPhoto ? 35 : Math.round(baseMin * mult),
              baseFreeFlowMin: baseMin,
              distanceKm: baseKm,
              distanceMeters: Math.round(baseKm * 1000),
              warnings: [],
              isDefault: true,
            },
            {
              id: "demo_1",
              index: 1,
              description: isPhoto ? "成功橋與松隆路" : "替代平面路線",
              title: isPhoto ? "途經 成功橋與松隆路" : "替代平面路線（推估）",
              subtitle: "推估替代路線",
              durationMin: isPhoto ? 38 : Math.round((baseMin + 4) * mult),
              baseFreeFlowMin: baseMin + 4,
              distanceKm: Number((baseKm + 1.6).toFixed(1)),
              distanceMeters: Math.round((baseKm + 1.6) * 1000),
              warnings: [],
              isDefault: false,
            },
          ];
        }
      }

      state.candidateRoutes = candidates;
      state.selectedCandidateIndex = 0;
      state.candidateQueryKey = cacheKey;
    } catch (err) {
      state.candidateRoutes = [];
      el.candidateRoutesHint.textContent = `暫時無法載入建議路線（${err?.message || "請確認 Google Maps 設定"}），仍可直接查詢。`;
    } finally {
      state.isFetchingCandidates = false;
      if (el.refreshRoutesBtn) el.refreshRoutesBtn.disabled = false;
      renderCandidateRoutes();
    }
  }

  // Live Google Maps Query (Primary: modern Route.computeRoutes; Fallback: DirectionsService)
  async function queryWithGoogleMaps({ origin, destination, mode, slots, selectedCandidate }) {
    await loadGoogleMapsApi(state.apiKey);

    const { adjustedSlots, shiftedToTomorrow } = ensureFutureSlotsForLiveApi(slots);
    const needAlternatives = Boolean(selectedCandidate && state.candidateRoutes.length > 1);
    let usedLegacyFallback = false;

    const queryOneSlot = async (slot) => {
      const targetTime = slot.queryDate || slot.departureDate;
      let modernError = null;

      try {
        const routesLib = await window.google.maps.importLibrary("routes");
        if (routesLib && routesLib.Route && typeof routesLib.Route.computeRoutes === "function") {
          const req = {
            origin: state.originCoords
              ? { lat: state.originCoords.lat, lng: state.originCoords.lng }
              : origin,
            destination: state.destCoords
              ? { lat: state.destCoords.lat, lng: state.destCoords.lng }
              : destination,
            travelMode: mode,
            computeAlternativeRoutes: needAlternatives,
            fields: needAlternatives
              ? ["description", "durationMillis", "distanceMeters"]
              : ["durationMillis", "distanceMeters"],
          };

          if (mode === "DRIVING" || mode === "TWO_WHEELER") {
            req.routingPreference = "TRAFFIC_AWARE";
            req.departureTime = targetTime;
            const modifiers = buildRouteModifiers(mode);
            if (modifiers) req.routeModifiers = modifiers;
          } else if (mode === "TRANSIT") {
            req.departureTime = targetTime;
          }

          const resp = await routesLib.Route.computeRoutes(req);
          const route = pickMatchingRoute(resp?.routes, selectedCandidate);
          if (route && typeof route.durationMillis === "number") {
            const durationMin = Math.max(1, Math.round(route.durationMillis / 60000));
            const distanceKm =
              typeof route.distanceMeters === "number"
                ? Number((route.distanceMeters / 1000).toFixed(1))
                : null;

            return {
              ...slot,
              durationMin,
              staticMin: durationMin,
              distanceKm,
              arrivalMs: slot.departureDate.getTime() + durationMin * 60000,
              arrivalLabel: formatTimeHHMM(new Date(slot.departureDate.getTime() + durationMin * 60000)),
            };
          }
          modernError = new Error("Routes API 查無此路線，請確認起點與目的地名稱是否正確。");
        }
      } catch (err) {
        modernError = err;
        if (mode === "TWO_WHEELER") {
          throw new Error(
            `機車模式需要於 Google Cloud 啟用「Routes API」（錯誤訊息：${err?.message || "未啟用"}）。`
          );
        }
        usedLegacyFallback = true;
      }

      try {
        const directionsService = new window.google.maps.DirectionsService();
        const request = {
          origin: state.originCoords || origin,
          destination: state.destCoords || destination,
          travelMode: window.google.maps.TravelMode[mode] || window.google.maps.TravelMode.DRIVING,
          provideRouteAlternatives: needAlternatives,
        };

        if (mode === "DRIVING") {
          request.drivingOptions = {
            departureTime: targetTime,
            trafficModel: window.google.maps.TrafficModel.BEST_GUESS,
          };
          if (state.avoidTolls) request.avoidTolls = true;
          if (state.avoidHighways) request.avoidHighways = true;
        } else if (mode === "TRANSIT") {
          request.transitOptions = {
            departureTime: targetTime,
          };
        }

        const dirResp = await directionsService.route(request);
        const matchedDirRoute = pickMatchingRoute(dirResp?.routes, selectedCandidate);
        const leg = matchedDirRoute?.legs?.[0];
        if (!leg) {
          throw new Error("Google Maps 查無此路線，請確認起點與目的地名稱是否正確。");
        }

        const trafficSec = leg.duration_in_traffic?.value ?? leg.duration?.value ?? 1800;
        const staticSec = leg.duration?.value ?? trafficSec;
        const durationMin = Math.max(1, Math.round(trafficSec / 60));
        const staticMin = Math.max(1, Math.round(staticSec / 60));
        const distanceKm = leg.distance?.value ? Number((leg.distance.value / 1000).toFixed(1)) : null;

        return {
          ...slot,
          durationMin,
          staticMin,
          distanceKm,
          arrivalMs: slot.departureDate.getTime() + durationMin * 60000,
          arrivalLabel: formatTimeHHMM(new Date(slot.departureDate.getTime() + durationMin * 60000)),
        };
      } catch (legacyErr) {
        const detail = modernError?.message || legacyErr?.message || "未知錯誤";
        throw new Error(
          `Google Maps 查詢失敗（${detail}）。請確認 Google Cloud 已啟用「Routes API」，且該 API Key 的「API 限制」有勾選 Routes API、「網站限制」包含目前網址。`
        );
      }
    };

    const items = await Promise.all(adjustedSlots.map((slot) => queryOneSlot(slot)));

    return {
      source: "live",
      sourceLabel: usedLegacyFallback ? "Google Maps 即時路況 (Directions)" : "Google Maps 即時路況",
      shiftedToTomorrow,
      items,
    };
  }

  // Fallback Geocoding & Routing via OpenStreetMap when no Google Maps API Key is configured
  async function geocodePlaceFallback(query) {
    const parsed = parseLocationString(query);
    if (parsed.lat !== null && parsed.lng !== null) {
      return { lat: parsed.lat, lng: parsed.lng };
    }

    const trimmed = query.trim();
    const known = KNOWN_PLACES.find((p) => p.match.some((m) => trimmed.includes(m)));
    if (known) {
      return { lat: known.lat, lng: known.lng };
    }

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=tw&q=${encodeURIComponent(trimmed)}`;
      const resp = await fetch(url, { headers: { Accept: "application/json" } });
      if (resp.ok) {
        const data = await resp.json();
        if (Array.isArray(data) && data.length > 0) {
          return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
        }
      }
    } catch {
      // Ignore network/rate limit
    }
    return null;
  }

  function haversineKm(a, b) {
    const R = 6371;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const h =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function estimateTrafficMultiplier(date, mode) {
    if (mode === "WALKING" || mode === "BICYCLING") {
      return 1.0;
    }

    const hourFloat = date.getHours() + date.getMinutes() / 60;
    const day = date.getDay();
    const isWeekend = day === 0 || day === 6;

    if (mode === "TRANSIT") {
      if (hourFloat >= 7 && hourFloat <= 9) return 1.04;
      if (hourFloat >= 17 && hourFloat <= 19) return 1.06;
      if (hourFloat >= 22 || hourFloat < 6) return 1.24;
      return 1.0;
    }

    const peakScale = mode === "TWO_WHEELER" ? 0.58 : 1.0;

    if (isWeekend) {
      const afternoonBump = Math.exp(-(((hourFloat - 15.5) / 2.2) ** 2)) * 0.28 * peakScale;
      return 1.0 + afternoonBump;
    }

    const morningPeak = Math.exp(-(((hourFloat - 8.1) / 0.85) ** 2)) * 0.44;
    let eveningPeak = 0;
    if (hourFloat >= 16.2 && hourFloat <= 20.5) {
      if (hourFloat <= 18.05) {
        eveningPeak = 0.46 * Math.exp(-(((hourFloat - 17.55) / 1.05) ** 2));
      } else {
        eveningPeak = 0.42 * Math.exp(-(((hourFloat - 18.0) / 0.65) ** 2));
      }
    }

    return 1.0 + (morningPeak + eveningPeak) * peakScale;
  }

  async function queryWithDemoEngine({ origin, destination, mode, slots, selectedCandidate }) {
    const photoPreset = PRESETS.photo;
    const isAltCandidate = Boolean(selectedCandidate && !selectedCandidate.isDefault);
    if (
      !isAltCandidate &&
      state.activePresetId === "photo" &&
      origin.trim() === photoPreset.origin &&
      destination.trim() === photoPreset.destination &&
      mode === "DRIVING" &&
      slots.length === 5 &&
      slots[0].label === "17:00" &&
      slots[4].label === "19:00"
    ) {
      const items = slots.map((slot, i) => {
        const durationMin = photoPreset.exactPhotoDemo.durationsMin[i];
        const arrivalMs = slot.departureDate.getTime() + durationMin * 60000;
        return {
          ...slot,
          durationMin,
          staticMin: photoPreset.exactPhotoDemo.staticMin,
          distanceKm: photoPreset.exactPhotoDemo.distanceKm,
          arrivalMs,
          arrivalLabel: formatTimeHHMM(new Date(arrivalMs)),
        };
      });

      return {
        source: "demo",
        sourceLabel: "範例推估模式（對照示範情境）",
        shiftedToTomorrow: false,
        items,
      };
    }

    if (selectedCandidate && typeof selectedCandidate.baseFreeFlowMin === "number") {
      const items = slots.map((slot) => {
        const mult = estimateTrafficMultiplier(slot.departureDate, mode);
        const durationMin = Math.max(3, Math.round(selectedCandidate.baseFreeFlowMin * mult));
        const arrivalMs = slot.departureDate.getTime() + durationMin * 60000;
        return {
          ...slot,
          durationMin,
          staticMin: Math.max(3, Math.round(selectedCandidate.baseFreeFlowMin)),
          distanceKm: selectedCandidate.distanceKm,
          arrivalMs,
          arrivalLabel: formatTimeHHMM(new Date(arrivalMs)),
        };
      });

      return {
        source: "demo",
        sourceLabel: "路況推估模式（未連接 Google Maps 金鑰）",
        shiftedToTomorrow: false,
        items,
      };
    }

    const originPt = state.originCoords || (await geocodePlaceFallback(origin));
    const destPt = state.destCoords || (await geocodePlaceFallback(destination));
    let baseDistanceKm = 11.5;
    let baseFreeFlowMin = 22;

    if (originPt && destPt) {
      let osrmOk = false;
      try {
        const osrmProfile = mode === "WALKING" ? "foot" : mode === "BICYCLING" ? "bike" : "driving";
        const osrmUrl = `https://router.project-osrm.org/route/v1/${osrmProfile}/${originPt.lng},${originPt.lat};${destPt.lng},${destPt.lat}?overview=false`;
        const resp = await fetch(osrmUrl);
        if (resp.ok) {
          const data = await resp.json();
          const route = data?.routes?.[0];
          if (route && route.distance && route.duration) {
            baseDistanceKm = Number((route.distance / 1000).toFixed(1));
            baseFreeFlowMin = Math.max(4, route.duration / 60);
            osrmOk = true;
          }
        }
      } catch {
        // Fallback to haversine approximation
      }

      if (!osrmOk) {
        baseDistanceKm = Number(Math.max(1.5, haversineKm(originPt, destPt) * 1.28).toFixed(1));
        const avgKmh =
          mode === "WALKING" ? 4.6 : mode === "BICYCLING" ? 15 : mode === "TRANSIT" ? 22 : mode === "TWO_WHEELER" ? 30 : 34;
        baseFreeFlowMin = Math.max(5, (baseDistanceKm / avgKmh) * 60);
      }

      if (mode === "TRANSIT") {
        baseFreeFlowMin = Math.max(10, baseFreeFlowMin * 1.28 + 6);
      } else if (mode === "TWO_WHEELER") {
        baseFreeFlowMin = Math.max(5, baseFreeFlowMin * 0.94);
      }
    } else {
      const seed = (origin.length * 7 + destination.length * 13) % 15;
      baseDistanceKm = Number((6.5 + seed * 1.1).toFixed(1));
      const avgKmh = mode === "WALKING" ? 4.6 : mode === "BICYCLING" ? 15 : mode === "TRANSIT" ? 21 : 30;
      baseFreeFlowMin = Math.max(8, (baseDistanceKm / avgKmh) * 60);
    }

    const items = slots.map((slot) => {
      const mult = estimateTrafficMultiplier(slot.departureDate, mode);
      const durationMin = Math.max(3, Math.round(baseFreeFlowMin * mult));
      const arrivalMs = slot.departureDate.getTime() + durationMin * 60000;
      return {
        ...slot,
        durationMin,
        staticMin: Math.max(3, Math.round(baseFreeFlowMin)),
        distanceKm: baseDistanceKm,
        arrivalMs,
        arrivalLabel: formatTimeHHMM(new Date(arrivalMs)),
      };
    });

    return {
      source: "demo",
      sourceLabel: "路況推估模式（未連接 Google Maps 金鑰）",
      shiftedToTomorrow: false,
      items,
    };
  }

  // UI Rendering
  function setPanelState(viewState) {
    el.resultPanel.dataset.state = viewState;
    el.loadingState.hidden = viewState !== "loading";
    el.emptyState.hidden = viewState !== "empty";
    el.errorState.hidden = viewState !== "error";
    el.fullState.hidden = viewState !== "full";
  }

  function resolveApiKey() {
    let localKey = (localStorage.getItem(STORAGE_KEY_API) || "").trim();
    if (!localKey) {
      const legacyKey = (localStorage.getItem(LEGACY_KEY_API) || "").trim();
      if (legacyKey) {
        localKey = legacyKey;
        localStorage.setItem(STORAGE_KEY_API, legacyKey);
      }
    }
    if (localKey) {
      state.apiKey = localKey;
      state.apiKeySource = "local";
      return;
    }
    const configKey = (window.APP_CONFIG?.defaultGoogleMapsApiKey || "").trim();
    if (configKey) {
      state.apiKey = configKey;
      state.apiKeySource = "config";
      return;
    }
    state.apiKey = "";
    state.apiKeySource = "none";
  }

  function updateConnectionUi() {
    const hasKey = Boolean(state.apiKey);
    const isMobile = state.deviceMode === "mobile";
    el.connectionPill.dataset.mode = hasKey ? "live" : "demo";
    if (state.apiKeySource === "config") {
      el.connectionPill.textContent = isMobile ? "Google Maps 已連線" : "已連接 Google Maps（站點預設）";
    } else if (state.apiKeySource === "local") {
      el.connectionPill.textContent = isMobile ? "Google Maps 已連線" : "已連接 Google Maps 金鑰";
    } else {
      el.connectionPill.textContent = isMobile ? "推估示範模式" : "目前：推估示範模式";
    }
    el.apiKeyInput.value = state.apiKeySource === "local" ? state.apiKey : "";
  }

  function updateProbePreview() {
    const probeMode = el.probeModeSelect.value;
    el.customStartGroup.hidden = probeMode !== "custom";

    const allowPastForDemo = !state.apiKey && state.activePresetId === "photo";
    const { slots, clampedByNow, shiftedPastToTomorrow } = generateDepartureSlots({
      dateStr: el.departureDateInput.value,
      timeStr: el.departureTimeInput.value,
      probeMode,
      intervalMin: Number(el.intervalSelect.value),
      count: Number(el.slotCountSelect.value),
      customStartStr: el.customStartTimeInput.value,
      allowPastForDemo,
    });

    el.probePreview.textContent = `將主動查詢：${slots.map((s) => s.label).join("、")}`;
    el.pipeCountNode.textContent = `${slots.length} 個時段的車程`;

    if (shiftedPastToTomorrow) {
      el.timeHint.textContent = "所選時間早於目前時刻，將自動查詢明天同時段的前後出發建議。";
      el.timeHint.classList.add("is-warn");
    } else if (clampedByNow) {
      el.timeHint.textContent = "已自動略過早於現在的時段，只比較現在之後的出發時間。";
      el.timeHint.classList.remove("is-warn");
    } else {
      el.timeHint.textContent = "";
      el.timeHint.classList.remove("is-warn");
    }
  }

  function renderResult(resultPayload, queryMeta) {
    const { items, source, sourceLabel, shiftedToTomorrow } = resultPayload;
    const rec = computeRecommendation(items);
    if (!rec) {
      setPanelState("empty");
      return;
    }

    state.lastResult = {
      ...resultPayload,
      recommendation: rec,
      queryMeta,
    };
    state.selectedSlotIndex = rec.recommendedIndex;

    const isLive = source === "live";
    el.resultSourcePill.dataset.mode = isLive ? "live" : "demo";
    el.resultSourcePill.textContent = isLive ? "已連線：主動查詢 Google Maps" : sourceLabel;
    el.pipeEngineNode.textContent = isLive ? "Google Maps" : "路況推估引擎";
    el.pipeCountNode.textContent = `${items.length} 個時段的車程`;

    const modeInfo = MODE_META[queryMeta.mode] || MODE_META.DRIVING;
    const summaryParts = [modeInfo.label, ...getAvoidSummaryTags(queryMeta.mode)];
    if (queryMeta.routeTitle) summaryParts.push(queryMeta.routeTitle);
    el.routeSummaryText.textContent = `${queryMeta.origin} 至 ${queryMeta.destination}（${summaryParts.join("，")}）`;

    const nowLabel = formatTimeHHMM(new Date());
    el.lastUpdatedText.textContent = shiftedToTomorrow
      ? `查詢時間 ${nowLabel}（已自動套用明日同時段預測）`
      : `最後查詢 ${nowLabel}`;

    const maxDuration = Math.max(...items.map((x) => x.durationMin), 1);

    el.slotChart.innerHTML = "";
    items.forEach((item) => {
      const isRec = item.index === rec.recommendedIndex;
      const isSelected = item.index === state.selectedSlotIndex;
      const scale = Math.max(0.14, item.durationMin / maxDuration);

      const tags = [];
      if (rec.badgeMap[item.index]) {
        tags.push(rec.badgeMap[item.index]);
      }
      if (item.isPlanned) {
        tags.push("原訂時間");
      }
      const tagText = tags.length > 0 ? tags.join(" / ") : "查詢時段";

      const rowBtn = document.createElement("button");
      rowBtn.type = "button";
      rowBtn.className = "slot-row";
      rowBtn.setAttribute("role", "listitem");
      if (isRec) rowBtn.classList.add("is-recommended");
      if (isSelected) rowBtn.classList.add("is-selected");
      rowBtn.dataset.slotIndex = String(item.index);

      const timeCell = document.createElement("span");
      timeCell.className = "slot-time-cell";
      const timeMain = document.createElement("span");
      timeMain.className = "slot-time-main";
      timeMain.textContent = `${item.label} 出發`;
      const tagSpan = document.createElement("span");
      tagSpan.className = "slot-tag";
      tagSpan.textContent = tagText;
      timeCell.append(timeMain, tagSpan);

      const barTrack = document.createElement("span");
      barTrack.className = "slot-bar-track";
      const barFill = document.createElement("span");
      barFill.className = "slot-bar-fill";
      barFill.style.setProperty("--bar-scale", scale.toFixed(3));
      barTrack.appendChild(barFill);

      const durCell = document.createElement("span");
      durCell.className = "slot-duration-cell";
      const durMain = document.createElement("span");
      durMain.className = "slot-duration-main";
      durMain.textContent = formatDurationMinutes(item.durationMin);
      const arrivalSpan = document.createElement("span");
      arrivalSpan.className = "slot-arrival";
      arrivalSpan.textContent = `${item.arrivalLabel} 抵達`;
      durCell.append(durMain, arrivalSpan);

      rowBtn.append(timeCell, barTrack, durCell);
      rowBtn.addEventListener("click", () => selectSlotDetail(item.index));
      el.slotChart.appendChild(rowBtn);
    });

    el.recommendationHeadline.textContent = rec.headline;
    el.recommendationReason.textContent = rec.reason;

    updateDetailStrip(items[rec.recommendedIndex]);

    el.demoNoticeBar.hidden = isLive;
    if (!isLive) {
      el.demoNoticeText.textContent =
        "目前顯示推估範例資料。連接你自己的 Google Maps API 金鑰後，即可直接查詢 Google Maps 即時與預測路況。";
    }

    const originQuery = state.originCoords ? `${state.originCoords.lat},${state.originCoords.lng}` : queryMeta.origin;
    const destQuery = state.destCoords ? `${state.destCoords.lat},${state.destCoords.lng}` : queryMeta.destination;
    const mapsUrl =
      `https://www.google.com/maps/dir/?api=1` +
      `&origin=${encodeURIComponent(originQuery)}` +
      `&destination=${encodeURIComponent(destQuery)}` +
      `&travelmode=${encodeURIComponent(modeInfo.gmapsDirMode)}`;
    el.openGoogleMapsLink.href = mapsUrl;

    setPanelState("full");
  }

  function selectSlotDetail(slotIndex) {
    if (!state.lastResult) return;
    state.selectedSlotIndex = slotIndex;
    const item = state.lastResult.items[slotIndex];
    if (!item) return;

    Array.from(el.slotChart.querySelectorAll(".slot-row")).forEach((row) => {
      row.classList.toggle("is-selected", Number(row.dataset.slotIndex) === slotIndex);
    });

    updateDetailStrip(item);
  }

  function updateDetailStrip(item) {
    if (!item) return;
    el.statDeparture.textContent = `${item.label} 出發`;
    el.statDuration.textContent = formatDurationMinutes(item.durationMin);
    el.statArrival.textContent = `${item.arrivalLabel} 抵達`;
    el.statDistance.textContent = item.distanceKm !== null ? `${item.distanceKm} 公里` : "依路線計算";
  }

  // URL state sync
  function syncStateToUrl() {
    const params = new URLSearchParams();
    if (el.originInput.value.trim()) params.set("from", el.originInput.value.trim());
    if (el.destinationInput.value.trim()) params.set("to", el.destinationInput.value.trim());
    params.set("mode", state.mode);
    if (el.departureTimeInput.value) params.set("time", el.departureTimeInput.value);
    params.set("probe", el.probeModeSelect.value);
    params.set("interval", el.intervalSelect.value);
    params.set("count", el.slotCountSelect.value);
    if (state.avoidTolls) params.set("avoidTolls", "1");
    if (state.avoidHighways) params.set("avoidHighways", "1");
    if (state.activePresetId) {
      params.set("preset", state.activePresetId);
    }

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, "", newUrl);
  }

  function loadStateFromUrlOrDefaults() {
    const params = new URLSearchParams(window.location.search);
    const todayStr = formatDateInput(new Date());
    el.departureDateInput.value = todayStr;

    if (params.has("from") || params.has("to")) {
      const presetParam = params.get("preset");
      state.activePresetId = presetParam && PRESETS[presetParam] ? presetParam : null;
      el.originInput.value = params.get("from") || "";
      el.destinationInput.value = params.get("to") || "";
      updateClearButtons();
      const modeParam = params.get("mode");
      setTravelMode(MODE_META[modeParam] ? modeParam : "DRIVING");
      el.departureTimeInput.value = params.get("time") || formatTimeHHMM(roundUpToInterval(new Date(), 15));
      if (["around", "forward", "custom"].includes(params.get("probe"))) {
        el.probeModeSelect.value = params.get("probe");
      }
      if (["15", "30", "60"].includes(params.get("interval"))) {
        el.intervalSelect.value = params.get("interval");
      }
      if (["5", "7"].includes(params.get("count"))) {
        el.slotCountSelect.value = params.get("count");
      }
      state.avoidTolls = params.get("avoidTolls") === "1";
      state.avoidHighways = params.get("avoidHighways") === "1";
      updateAvoidOptionsUi();
      updateProbePreview();
      return true;
    }

    applyPreset("photo", false);
    return true;
  }

  function setTravelMode(mode) {
    if (!MODE_META[mode]) return;
    state.mode = mode;
    el.modeButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.mode === mode));
    });
    el.modeNote.textContent = MODE_META[mode].note;
    updateAvoidOptionsUi();
  }

  function applyPreset(presetId, shouldQuery = true) {
    const preset = PRESETS[presetId];
    if (!preset) return;
    state.activePresetId = presetId;
    state.originCoords = null;
    state.destCoords = null;
    el.originInput.value = preset.origin;
    el.destinationInput.value = preset.destination;
    updateClearButtons();
    setTravelMode(preset.mode);
    el.departureDateInput.value = formatDateInput(new Date());
    el.departureTimeInput.value = preset.time;
    el.probeModeSelect.value = preset.probeMode;
    el.intervalSelect.value = String(preset.interval);
    el.slotCountSelect.value = String(preset.count);
    updateProbePreview();
    if (shouldQuery) {
      runQuery();
    }
  }

  // Scheduled auto-polling
  function stopAutoPolling() {
    if (state.pollTimerId) {
      window.clearInterval(state.pollTimerId);
      state.pollTimerId = null;
    }
    el.autoPollBar.hidden = true;
  }

  function configureAutoPolling() {
    if (state.pollTimerId) {
      window.clearInterval(state.pollTimerId);
      state.pollTimerId = null;
    }

    const minutes = Number(el.autoRefreshSelect.value);
    if (!minutes || minutes <= 0) {
      el.autoPollBar.hidden = true;
      return;
    }

    state.pollPaused = false;
    state.pollRemainingSec = minutes * 60;
    el.autoPollBar.hidden = false;
    el.togglePollPauseBtn.textContent = "暫停";
    el.pollCountdownText.textContent = `下次主動重查：${formatCountdown(state.pollRemainingSec)}`;

    state.pollTimerId = window.setInterval(() => {
      if (state.pollPaused || state.isQuerying) {
        return;
      }
      state.pollRemainingSec -= 1;
      if (state.pollRemainingSec <= 0) {
        state.pollRemainingSec = minutes * 60;
        runQuery();
      }
      el.pollCountdownText.textContent = `下次主動重查：${formatCountdown(state.pollRemainingSec)}`;
    }, 1000);
  }

  // Device Detection & Dynamic Viewport Size Adaptation
  function getViewportWidth() {
    return Math.round(window.visualViewport?.width || window.innerWidth || document.documentElement.clientWidth || 1024);
  }

  function detectAutoDevice() {
    const vw = getViewportWidth();
    const narrow = vw <= 768;
    const uaMobile = /Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(navigator.userAgent);
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (narrow || (uaMobile && vw <= 920) || (coarsePointer && vw <= 820)) {
      return "mobile";
    }
    return "desktop";
  }

  function updateViewportSizeAttr() {
    const vw = getViewportWidth();
    const sizeTier = vw <= 380 ? "compact" : vw <= 768 ? "mobile" : "desktop";
    document.body.dataset.screenSize = sizeTier;
  }

  function applyDeviceMode(mode) {
    const prev = state.deviceMode;
    state.deviceMode = mode;
    document.body.dataset.device = mode;
    updateViewportSizeAttr();
    updateConnectionUi();

    if (el.toggleDeviceModeBtn) {
      el.toggleDeviceModeBtn.textContent = mode === "mobile" ? "切換桌機版介面" : "切換手機版介面";
    }
    if (el.deviceModeIndicator) {
      const vw = getViewportWidth();
      el.deviceModeIndicator.textContent =
        mode === "mobile"
          ? `手機版單畫面介面（偵測寬度 ${vw}px）`
          : `桌機版雙欄介面（偵測寬度 ${vw}px）`;
    }

    if (mode === "mobile") {
      // If a desktop drawer was open, map it cleanly into mobile screen
      if (state.activeDrawer === "places" || state.activeDrawer === "saved") {
        state.mobileScreen = "places";
      } else if (state.activeDrawer === "settings") {
        state.mobileScreen = "settings";
      }
      state.activeDrawer = null;
      el.drawerBackdrop.hidden = true;
      setMobileScreen(state.mobileScreen, false);
    } else if (prev === "mobile") {
      // Returning to desktop: reset inline mobile panels back to hidden drawers
      el.settingsDrawer.hidden = true;
      el.savedPlacesDrawer.hidden = true;
      el.drawerBackdrop.hidden = true;
      el.formHeading.textContent = "路線與查詢條件";
    }
  }

  function setMobileScreen(screen, shouldScrollTop = true) {
    const valid = ["route", "schedule", "result", "places", "settings"];
    const target = valid.includes(screen) ? screen : "route";
    state.mobileScreen = target;
    document.body.dataset.mobileScreen = target;

    if (el.mobileScreenSelect && el.mobileScreenSelect.value !== target) {
      el.mobileScreenSelect.value = target;
    }

    if (state.deviceMode !== "mobile") {
      return;
    }

    if (target === "route") {
      el.formHeading.textContent = "路線與交通工具";
    } else if (target === "schedule") {
      el.formHeading.textContent = "建議路線與出發時間";
      fetchCandidateRoutes();
    }

    el.savedPlacesDrawer.hidden = target !== "places";
    el.settingsDrawer.hidden = target !== "settings";
    el.drawerBackdrop.hidden = true;

    if (target === "places") {
      updateSavedPlacesUi();
    } else if (target === "settings") {
      el.apiKeyInput.value = state.apiKeySource === "local" ? state.apiKey : "";
    }

    if (shouldScrollTop) {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  // Main Query Runner
  async function runQuery({ switchToResultOnMobile = false } = {}) {
    const origin = el.originInput.value.trim();
    const destination = el.destinationInput.value.trim();

    if (!origin || !destination) {
      if (state.deviceMode === "mobile") {
        setMobileScreen("route");
      } else {
        setPanelState("empty");
      }
      if (!origin) el.originInput.focus();
      else el.destinationInput.focus();
      return;
    }

    if (state.isQuerying) return;
    state.isQuerying = true;
    el.submitBtn.disabled = true;
    el.submitBtnLabel.textContent = "正在查詢多時段路況...";
    closePlaceDropdowns();

    if (switchToResultOnMobile && state.deviceMode === "mobile") {
      setMobileScreen("result");
    }

    const allowPastForDemo = !state.apiKey && state.activePresetId === "photo";
    const { slots } = generateDepartureSlots({
      dateStr: el.departureDateInput.value,
      timeStr: el.departureTimeInput.value,
      probeMode: el.probeModeSelect.value,
      intervalMin: Number(el.intervalSelect.value),
      count: Number(el.slotCountSelect.value),
      customStartStr: el.customStartTimeInput.value,
      allowPastForDemo,
    });

    el.loadingTitle.textContent = state.apiKey
      ? `正在主動向 Google Maps 查詢 ${slots.length} 個時段`
      : `正在計算 ${slots.length} 個出發時段的推估車程`;
    el.loadingDesc.textContent = `${origin} 至 ${destination}（${slots.map((s) => s.label).join("、")}）`;
    setPanelState("loading");
    syncStateToUrl();

    try {
      const selectedCandidate = getSelectedCandidateRoute();
      const result = state.apiKey
        ? await queryWithGoogleMaps({ origin, destination, mode: state.mode, slots, selectedCandidate })
        : await queryWithDemoEngine({ origin, destination, mode: state.mode, slots, selectedCandidate });

      renderResult(result, {
        origin,
        destination,
        mode: state.mode,
        routeTitle: selectedCandidate?.title || "",
      });
      configureAutoPolling();
    } catch (err) {
      el.errorMessageBox.textContent =
        err?.message || "查詢路況時發生未預期的錯誤，請確認起終點名稱與 Google Maps API 設定。";
      setPanelState("error");
      stopAutoPolling();
    } finally {
      state.isQuerying = false;
      el.submitBtn.disabled = false;
      el.submitBtnLabel.textContent = "主動查詢各時段車程";
    }
  }

  // Geolocation helper
  function handleUseGps() {
    if (!navigator.geolocation) {
      el.timeHint.textContent = "此瀏覽器不支援定位功能，請直接輸入出發地。";
      el.timeHint.classList.add("is-warn");
      return;
    }

    el.useGpsBtn.disabled = true;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        state.originCoords = { lat, lng };
        state.activePresetId = null;
        invalidateCandidates();
        el.originInput.value = `${lat}, ${lng}`;
        updateClearButtons();
        el.useGpsBtn.disabled = false;
      },
      () => {
        el.timeHint.textContent = "無法取得目前位置，請確認已允許瀏覽器定位權限或手動輸入地址。";
        el.timeHint.classList.add("is-warn");
        el.useGpsBtn.disabled = false;
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }

  // Drawer Management (Desktop: slide-over dialog; Mobile: inline single screen)
  function openSettingsDrawer() {
    el.keyStatusMsg.textContent = "";
    el.keyStatusMsg.className = "key-status-msg";
    el.apiKeyInput.value = state.apiKeySource === "local" ? state.apiKey : "";

    if (state.deviceMode === "mobile") {
      setMobileScreen("settings");
      return;
    }

    state.lastFocusedBeforeDrawer = document.activeElement;
    state.activeDrawer = "settings";
    el.savedPlacesDrawer.hidden = true;
    el.drawerBackdrop.hidden = false;
    el.settingsDrawer.hidden = false;
    el.apiKeyInput.focus();
  }

  function openSavedDrawer(focusField = null) {
    el.homeWorkStatusMsg.textContent = "";
    el.importStatusMsg.textContent = "";
    el.addPlaceStatusMsg.textContent = "";
    updateSavedPlacesUi();

    if (state.deviceMode === "mobile") {
      setMobileScreen("places");
      if (focusField === "home") el.homeAddressInput.focus();
      else if (focusField === "work") el.workAddressInput.focus();
      return;
    }

    state.lastFocusedBeforeDrawer = document.activeElement;
    state.activeDrawer = "saved";
    el.settingsDrawer.hidden = true;
    el.drawerBackdrop.hidden = false;
    el.savedPlacesDrawer.hidden = false;

    if (focusField === "home") {
      el.homeAddressInput.focus();
    } else if (focusField === "work") {
      el.workAddressInput.focus();
    } else {
      el.closeSavedPlacesBtn.focus();
    }
  }

  function closeActiveDrawer() {
    if (state.deviceMode === "mobile") {
      setMobileScreen("route");
      return;
    }
    state.activeDrawer = null;
    el.drawerBackdrop.hidden = true;
    el.settingsDrawer.hidden = true;
    el.savedPlacesDrawer.hidden = true;
    if (state.lastFocusedBeforeDrawer && typeof state.lastFocusedBeforeDrawer.focus === "function") {
      state.lastFocusedBeforeDrawer.focus();
    }
  }

  async function handleSaveApiKey(evt) {
    evt.preventDefault();
    const key = el.apiKeyInput.value.trim();
    if (!key) {
      el.keyStatusMsg.textContent = "請先貼上有效的 Google Maps API Key。";
      el.keyStatusMsg.className = "key-status-msg is-err";
      return;
    }

    el.keyStatusMsg.textContent = "正在驗證並載入 Google Maps API...";
    el.keyStatusMsg.className = "key-status-msg";

    try {
      await loadGoogleMapsApi(key);
      localStorage.setItem(STORAGE_KEY_API, key);
      resolveApiKey();
      updateConnectionUi();
      updateProbePreview();
      el.keyStatusMsg.textContent = "已儲存並載入 Google Maps，正在以即時路況重新查詢。";
      el.keyStatusMsg.className = "key-status-msg is-ok";
      window.setTimeout(() => {
        if (state.deviceMode === "mobile") {
          setMobileScreen("result");
        } else {
          closeActiveDrawer();
        }
        runQuery({ switchToResultOnMobile: true });
      }, 450);
    } catch (err) {
      el.keyStatusMsg.textContent = err?.message || "無法載入 Google Maps API，請檢查金鑰與網域限制。";
      el.keyStatusMsg.className = "key-status-msg is-err";
    }
  }

  function handleClearApiKey() {
    state.googleMapsLoadedKey = "";
    state.googleMapsLoadPromise = null;
    localStorage.removeItem(STORAGE_KEY_API);
    resolveApiKey();
    updateConnectionUi();
    updateProbePreview();
    el.keyStatusMsg.textContent =
      state.apiKeySource === "config"
        ? "已清除本機金鑰，改用站點 config.js 預設金鑰。"
        : "已清除本機金鑰，切換回推估示範模式。";
    el.keyStatusMsg.className = "key-status-msg is-ok";
    runQuery();
  }

  // Event Binding
  function bindEvents() {
    el.routeForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (state.deviceMode === "mobile" && state.mobileScreen === "route") {
        goToMobileStep2();
        return;
      }
      runQuery({ switchToResultOnMobile: true });
    });

    function goToMobileStep2() {
      const origin = el.originInput.value.trim();
      const destination = el.destinationInput.value.trim();
      if (!origin || !destination) {
        if (!origin) el.originInput.focus();
        else el.destinationInput.focus();
        return;
      }
      setMobileScreen("schedule");
      fetchCandidateRoutes();
    }

    if (el.mobileNextToStep2Btn) {
      el.mobileNextToStep2Btn.addEventListener("click", goToMobileStep2);
    }

    if (el.refreshRoutesBtn) {
      el.refreshRoutesBtn.addEventListener("click", () => fetchCandidateRoutes({ force: true }));
    }

    const onAvoidChange = () => {
      state.avoidTolls = Boolean(el.avoidTollsCheckbox?.checked);
      state.avoidHighways = Boolean(el.avoidHighwaysCheckbox?.checked);
      state.activePresetId = null;
      invalidateCandidates();
      fetchCandidateRoutes({ force: true });
    };
    if (el.avoidTollsCheckbox) {
      el.avoidTollsCheckbox.addEventListener("change", onAvoidChange);
    }
    if (el.avoidHighwaysCheckbox) {
      el.avoidHighwaysCheckbox.addEventListener("change", onAvoidChange);
    }

    if (el.mobileScreenSelect) {
      el.mobileScreenSelect.addEventListener("change", (e) => {
        setMobileScreen(e.target.value);
      });
    }

    document.querySelectorAll("[data-go-screen]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setMobileScreen(btn.dataset.goScreen);
      });
    });

    if (el.toggleDeviceModeBtn) {
      el.toggleDeviceModeBtn.addEventListener("click", () => {
        const next = state.deviceMode === "mobile" ? "desktop" : "mobile";
        state.deviceOverride = next;
        sessionStorage.setItem(SESSION_KEY_DEVICE, next);
        applyDeviceMode(next);
      });
    }

    const mqMobile = window.matchMedia("(max-width: 768px)");
    const onViewportChange = () => {
      updateViewportSizeAttr();
      const targetMode = state.deviceOverride || detectAutoDevice();
      applyDeviceMode(targetMode);
    };
    if (typeof mqMobile.addEventListener === "function") {
      mqMobile.addEventListener("change", onViewportChange);
    }
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("orientationchange", onViewportChange);
    if (window.visualViewport && typeof window.visualViewport.addEventListener === "function") {
      window.visualViewport.addEventListener("resize", onViewportChange);
    }

    el.originInput.addEventListener("focus", () => renderPlaceDropdown("origin"));
    el.originInput.addEventListener("input", () => {
      state.originCoords = null;
      state.activePresetId = null;
      invalidateCandidates();
      updateClearButtons();
      renderPlaceDropdown("origin");
      scheduleRemotePlaceSearch("origin");
    });
    el.originInput.addEventListener("blur", () => {
      window.setTimeout(() => {
        el.originDropdown.hidden = true;
      }, 160);
    });

    el.destinationInput.addEventListener("focus", () => renderPlaceDropdown("destination"));
    el.destinationInput.addEventListener("input", () => {
      state.destCoords = null;
      state.activePresetId = null;
      invalidateCandidates();
      updateClearButtons();
      renderPlaceDropdown("destination");
      scheduleRemotePlaceSearch("destination");
    });
    el.destinationInput.addEventListener("blur", () => {
      window.setTimeout(() => {
        el.destinationDropdown.hidden = true;
      }, 160);
    });

    if (el.clearOriginBtn) {
      el.clearOriginBtn.addEventListener("click", () => {
        el.originInput.value = "";
        state.originCoords = null;
        state.activePresetId = null;
        state.remoteSuggestions.origin = [];
        state.remoteSearchNotice.origin = "";
        invalidateCandidates();
        updateClearButtons();
        el.originInput.focus();
        renderPlaceDropdown("origin");
      });
    }

    if (el.clearDestinationBtn) {
      el.clearDestinationBtn.addEventListener("click", () => {
        el.destinationInput.value = "";
        state.destCoords = null;
        state.activePresetId = null;
        state.remoteSuggestions.destination = [];
        state.remoteSearchNotice.destination = "";
        invalidateCandidates();
        updateClearButtons();
        el.destinationInput.focus();
        renderPlaceDropdown("destination");
      });
    }
    el.destinationInput.addEventListener("blur", () => {
      window.setTimeout(() => {
        el.destinationDropdown.hidden = true;
      }, 140);
    });

    // Quick Home / Work chips under Origin & Destination
    document.querySelectorAll("[data-quick-slot]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slot = btn.dataset.quickSlot; // "home" | "work"
        const target = btn.dataset.target; // "origin" | "destination"
        const savedVal = (state.savedPlaces[slot] || "").trim();
        if (!savedVal) {
          openSavedDrawer(slot);
          el.homeWorkStatusMsg.textContent = `請先填入「${slot === "home" ? "住家" : "公司"}」地址並儲存，之後即可一鍵帶入。`;
          el.homeWorkStatusMsg.className = "key-status-msg";
          return;
        }
        const parsed = parseLocationString(savedVal);
        applyPlaceToField(target, {
          name: slot === "home" ? "住家" : "公司",
          address: parsed.address,
          queryValue: parsed.address,
          lat: parsed.lat,
          lng: parsed.lng,
        });
      });
    });

    document.querySelectorAll("[data-open-saved]").forEach((btn) => {
      btn.addEventListener("click", () => openSavedDrawer());
    });

    el.useGpsBtn.addEventListener("click", handleUseGps);

    el.swapBtn.addEventListener("click", () => {
      const prevOrigin = el.originInput.value;
      const prevOriginCoords = state.originCoords;
      el.originInput.value = el.destinationInput.value;
      el.destinationInput.value = prevOrigin;
      state.originCoords = state.destCoords;
      state.destCoords = prevOriginCoords;
      state.activePresetId = null;
      invalidateCandidates();
      updateClearButtons();
      if (state.deviceMode === "desktop") {
        fetchCandidateRoutes({ force: true });
      }
    });

    el.modeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        setTravelMode(btn.dataset.mode);
        invalidateCandidates();
        if (state.deviceMode === "desktop" && el.originInput.value.trim() && el.destinationInput.value.trim()) {
          fetchCandidateRoutes({ force: true }).then(() => runQuery());
        }
      });
    });

    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        applyPreset(btn.dataset.preset, false);
        invalidateCandidates();
        if (state.deviceMode === "mobile") {
          setMobileScreen("schedule");
          fetchCandidateRoutes({ force: true });
        } else {
          fetchCandidateRoutes({ force: true }).then(() => runQuery());
        }
      });
    });

    document.querySelectorAll("[data-quick-time]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.dataset.quickTime;
        const now = new Date();
        if (val === "now") {
          const currentMin = getNowMinuteFloor(now);
          el.departureDateInput.value = formatDateInput(currentMin);
          el.departureTimeInput.value = formatTimeHHMM(currentMin);
          el.probeModeSelect.value = "forward";
        } else if (val === "08:00-tomorrow") {
          const tmr = new Date(now.getTime() + 24 * 60 * 60 * 1000);
          el.departureDateInput.value = formatDateInput(tmr);
          el.departureTimeInput.value = "08:00";
          el.probeModeSelect.value = "around";
        } else {
          el.departureDateInput.value = formatDateInput(now);
          el.departureTimeInput.value = val;
          el.probeModeSelect.value = "around";
        }
        state.activePresetId = null;
        updateProbePreview();
      });
    });

    [el.departureDateInput, el.departureTimeInput].forEach((input) => {
      input.addEventListener("change", () => {
        state.activePresetId = null;
        if (el.probeModeSelect.value !== "custom") {
          const picked = parseDateTime(el.departureDateInput.value, el.departureTimeInput.value);
          const nowFloorMs = getNowMinuteFloor(new Date()).getTime();
          el.probeModeSelect.value = picked.getTime() > nowFloorMs + 5 * 60 * 1000 ? "around" : "forward";
        }
        updateProbePreview();
      });
    });

    [
      el.probeModeSelect,
      el.intervalSelect,
      el.slotCountSelect,
      el.customStartTimeInput,
    ].forEach((input) => {
      input.addEventListener("change", () => {
        state.activePresetId = null;
        updateProbePreview();
      });
    });

    el.autoRefreshSelect.addEventListener("change", configureAutoPolling);

    el.togglePollPauseBtn.addEventListener("click", () => {
      state.pollPaused = !state.pollPaused;
      el.togglePollPauseBtn.textContent = state.pollPaused ? "繼續" : "暫停";
    });

    el.pollNowBtn.addEventListener("click", () => {
      const minutes = Number(el.autoRefreshSelect.value);
      if (minutes > 0) {
        state.pollRemainingSec = minutes * 60;
      }
      runQuery();
    });

    el.loadSampleBtn.addEventListener("click", () => applyPreset("photo", true));
    el.retryQueryBtn.addEventListener("click", runQuery);

    // Drawers
    [el.openSettingsBtn, el.footerSettingsBtn, el.noticeOpenSettingsBtn, el.errorOpenSettingsBtn].forEach((btn) => {
      btn.addEventListener("click", openSettingsDrawer);
    });
    el.openSavedPlacesBtn.addEventListener("click", () => openSavedDrawer());

    el.closeSettingsBtn.addEventListener("click", closeActiveDrawer);
    el.closeSavedPlacesBtn.addEventListener("click", closeActiveDrawer);
    el.drawerBackdrop.addEventListener("click", closeActiveDrawer);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.activeDrawer) {
        closeActiveDrawer();
      }
    });

    el.apiKeyForm.addEventListener("submit", handleSaveApiKey);
    el.clearKeyBtn.addEventListener("click", handleClearApiKey);

    // Saved places drawer forms & Takeout import
    el.homeWorkForm.addEventListener("submit", (e) => {
      e.preventDefault();
      state.savedPlaces.home = el.homeAddressInput.value.trim();
      state.savedPlaces.work = el.workAddressInput.value.trim();
      persistSavedPlaces();
      el.homeWorkStatusMsg.textContent = "已儲存住家與公司地址，現在可在主畫面一鍵帶入。";
      el.homeWorkStatusMsg.className = "key-status-msg is-ok";
    });

    el.pickTakeoutFileBtn.addEventListener("click", () => {
      el.takeoutFileInput.value = "";
      el.takeoutFileInput.click();
    });

    el.takeoutFileInput.addEventListener("change", (e) => {
      handleImportFiles(e.target.files);
    });

    el.takeoutDropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      el.takeoutDropzone.classList.add("is-dragover");
    });

    el.takeoutDropzone.addEventListener("dragleave", () => {
      el.takeoutDropzone.classList.remove("is-dragover");
    });

    el.takeoutDropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      el.takeoutDropzone.classList.remove("is-dragover");
      if (e.dataTransfer?.files?.length) {
        handleImportFiles(e.dataTransfer.files);
      }
    });

    el.addPlaceForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = el.customPlaceNameInput.value.trim();
      const rawQuery = el.customPlaceQueryInput.value.trim();
      const listName = el.customPlaceListSelect.value;

      if (!name || !rawQuery) {
        el.addPlaceStatusMsg.textContent = "請填寫地點名稱與地址（或 Google Maps 連結）。";
        el.addPlaceStatusMsg.className = "key-status-msg is-err";
        return;
      }

      const parsed = parseLocationString(rawQuery);
      state.savedPlaces.items.unshift({
        id: makeId(),
        name,
        address: parsed.address || rawQuery,
        listName,
        lat: parsed.lat,
        lng: parsed.lng,
        url: parsed.url,
      });

      persistSavedPlaces();
      el.customPlaceNameInput.value = "";
      el.customPlaceQueryInput.value = "";
      el.addPlaceStatusMsg.textContent = `已加入「${name}」，點擊出發地或目的地欄位即可選取。`;
      el.addPlaceStatusMsg.className = "key-status-msg is-ok";
    });

    el.savedFilterInput.addEventListener("input", renderSavedPlacesList);
    el.exportPlacesBtn.addEventListener("click", handleExportPlaces);

    el.clearAllPlacesBtn.addEventListener("click", () => {
      if (state.savedPlaces.items.length === 0) return;
      if (!state.clearConfirmArmed) {
        state.clearConfirmArmed = true;
        el.clearAllPlacesBtn.textContent = "再點一次確認清空";
        state.clearConfirmTimer = window.setTimeout(() => {
          state.clearConfirmArmed = false;
          el.clearAllPlacesBtn.textContent = "清空全部收藏";
        }, 4000);
        return;
      }

      window.clearTimeout(state.clearConfirmTimer);
      state.clearConfirmArmed = false;
      el.clearAllPlacesBtn.textContent = "清空全部收藏";
      state.savedPlaces.items = [];
      persistSavedPlaces();
      el.importStatusMsg.textContent = "已清空所有收藏地點（住家與公司保留）。";
      el.importStatusMsg.className = "key-status-msg";
    });
  }

  // Initialization
  function init() {
    resolveApiKey();
    loadSavedPlaces();
    updateConnectionUi();
    updateSavedPlacesUi();
    bindEvents();

    const params = new URLSearchParams(window.location.search);
    const hasUrlRoute = params.has("from") || params.has("to");
    loadStateFromUrlOrDefaults();

    const savedOverride = sessionStorage.getItem(SESSION_KEY_DEVICE);
    if (savedOverride === "mobile" || savedOverride === "desktop") {
      state.deviceOverride = savedOverride;
    }
    state.mobileScreen = hasUrlRoute ? "result" : "route";
    applyDeviceMode(state.deviceOverride || detectAutoDevice());

    if (state.apiKey) {
      loadGoogleMapsApi(state.apiKey).catch(() => {
        // Defer error display until query runs
      });
    }

    runQuery({ switchToResultOnMobile: false });
    fetchCandidateRoutes();
  }

  init();
})();
