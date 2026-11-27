import { initPosthogTracking, setPosthogTrackingContext, sendToPosthog } from "./posthog.js";
type PianoValue = string | number | boolean | string[] | number[] | boolean[];
type PianoProperties = Record<string, PianoValue | undefined | null>;

type QueuedEvent = {
  eventName: string;
  properties: Record<string, PianoValue>;
  at: number;
};

const sentOnce = new Set<string>();
const pendingEvents: QueuedEvent[] = [];
let persistentContext: Record<string, PianoValue> = { is_PAP: 1 };
let initPromise: Promise<void> | null = null;
let pianoAllowed = false;
let latestPianoPage: QueuedEvent | null = null;

const pianoEnabled = String(import.meta.env.VITE_PIANO_ENABLED || "false").toLowerCase() === "true";
const pianoSiteId = Number(import.meta.env.VITE_PIANO_SITE_ID || 640794);
const pianoCollectDomain = String(import.meta.env.VITE_PIANO_COLLECT_DOMAIN || "https://rwwnhth.pa-cd.com");
const pianoSdkUrl = "https://tag.aticdn.net/piano-analytics.js";
const customVideoEventsEnabled = String(import.meta.env.VITE_PIANO_CUSTOM_VIDEO_EVENTS || "false").toLowerCase() === "true";
const customVideoEventNames = new Set(["video.start", "video.progress", "video.complete"]);
// Governance gate: ohne explizite Freigabe kein Essential-Override im SDK.
const essentialApproved = String(import.meta.env.VITE_PIANO_ESSENTIAL_APPROVED || "false").toLowerCase() === "true";

const essentialProperties = [
  // Bereits in der Gelbe-Liste-Produktivkonfiguration vorhanden
  "is_PAP",
  "page",
  "page_url",
  "de_page_category",
  "de_page_tags",
  "product_name",
  "product_mol",
  "product_titulaire",
  "product_ATC_class_code",
  "product_ATC_class_name",
  "product_UCD10_codes",
  "page_type",
  "visitor_type",
  "occupation",
  "article_category",
  "pop_in_name",
  "pop_in_type",
  "click",
  // Ergänzungen für med.i.tap – vor Livegang im Piano Data Model validieren
  "project_id",
  "module_id",
  "module_title",
  "screen_id",
  "screen_number",
  "screen_title",
  "document_id",
  "element_id",
  "destination_path",
  "standalone_mode",
  "install_outcome",
  "trigger_source"
];

// consent.update (consent_action, consent_version, trigger_source) ist ein reguläres
// opt-in-only Event. NICHT als Essential-Event definieren; Piano Data Model benötigt Freigabe.
const essentialEvents = ["page.display", "pop_in.display", "click.action"];

function cleanProperties(properties: PianoProperties = {}) {
  return Object.fromEntries(
    Object.entries(properties).filter(([, value]) => value !== undefined && value !== null && value !== "")
  ) as Record<string, PianoValue>;
}

function configureConsentLayer() {
  const w = window as any;

  w._pac = w._pac || {};
  w._pac.cookieSecure = true;

  // Eine Cookie-Domain .gelbe-liste.de darf nur auf dieser Domain gesetzt werden.
  // Auf Vercel/Preview-Domains wird cookieDomain bewusst nicht erzwungen.
  if (/(^|\.)gelbe-liste\.de$/i.test(window.location.hostname)) {
    w._pac.cookieDomain = ".gelbe-liste.de";
  }

  w.pdl = w.pdl || {};
  w.pdl.requireConsent = "v2";
  const previousConsent = w.pdl.consent || {};
  w.pdl.consent = {
    ...previousConsent,
    products: Array.from(new Set([...(previousConsent.products || []), "PA"])),
    defaultPreset: {
      ...(previousConsent.defaultPreset || {}),
      PA: "opt-out" // Sicherer Standard; Opt-in erst bei bewusster Einwilligung.
    }
  };
  if (!essentialApproved) return; // Keine pauschale Essential-Klassifikation ohne zusätzliche Freigabe.

  w.pdl.consent_items = w.pdl.consent_items || {};
  const previousPaItems = w.pdl.consent_items.PA || {};
  w.pdl.consent_items.PA = {
    ...previousPaItems,
    properties: {
      ...(previousPaItems.properties || {}),
      ...Object.fromEntries(essentialProperties.map((property) => [property, "essential"]))
    },
    events: {
      ...(previousPaItems.events || {}),
      ...Object.fromEntries(essentialEvents.map((eventName) => [eventName, "essential"]))
    }
  };
}

function loadPianoSdk() {
  return new Promise<void>((resolve, reject) => {
    const w = window as any;
    if (w.pa?.sendEvent) {
      resolve();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>(`script[src="${pianoSdkUrl}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Piano Analytics SDK konnte nicht geladen werden.")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = pianoSdkUrl;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Piano Analytics SDK konnte nicht geladen werden."));
    document.head.appendChild(script);
  });
}

function flushQueue() {
  const pa = (window as any).pa;
  if (!pianoAllowed || !pa?.sendEvent) return;
  while (pendingEvents.length) {
    const queued = pendingEvents.shift();
    if (queued) pa.sendEvent(queued.eventName, queued.properties);
  }
}

export function sanitizePageUrl(url = window.location.href) {
  try {
    const parsed = new URL(url, window.location.origin);
    parsed.search = "";
    parsed.hash = "";
    return parsed.toString();
  } catch {
    return window.location.origin + window.location.pathname;
  }
}


export function sanitizeDestinationPath(url: string) {
  try {
    const parsed = new URL(url, window.location.origin);
    return `${parsed.hostname}${parsed.pathname}`.slice(0, 255);
  } catch {
    return String(url).split(/[?#]/, 1)[0].slice(0, 255);
  }
}


export function getStandaloneMode() {
  const iosNavigator = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia("(display-mode: standalone)").matches || iosNavigator.standalone === true;
}

export function setTrackingContext(properties: PianoProperties) {
  persistentContext = cleanProperties({ ...persistentContext, ...properties });
  setPosthogTrackingContext(persistentContext);
  const pa = (window as any).pa;
  if (pianoEnabled && pianoAllowed && pa?.setProperties) {
    pa.setProperties(persistentContext, { persistent: true });
  }
}

function ensurePianoInitialized(): Promise<void> {
  if (!pianoEnabled || !pianoAllowed) return Promise.resolve();
  const w = window as any;
  if (w.pa?.sendEvent && initPromise) {
    w.pa.consent?.setMode?.("opt-in");
    return initPromise;
  }
  if (initPromise) return initPromise;
  initPromise = (async () => {
    configureConsentLayer();
    await loadPianoSdk();
    const pa = (window as any).pa;
    if (!pa?.sendEvent) throw new Error("Piano Analytics SDK konnte nicht initialisiert werden.");
    // Einwilligung könnte während des asynchronen SDK-Ladens widerrufen worden sein.
    if (!pianoAllowed) { pa.consent?.setMode?.("opt-out"); return; }
    pa.setConfigurations({site: pianoSiteId, collectDomain: pianoCollectDomain});
    pa.consent?.setMode?.("opt-in");
    if (Object.keys(persistentContext).length) pa.setProperties?.(persistentContext, { persistent: true });
    flushQueue();
  })().catch(error => { console.warn("[Piano] Initialisierung fehlgeschlagen:", error); initPromise = null; });
  return initPromise;
}

export function initPianoTracking(properties: PianoProperties = {}): Promise<void> {
  persistentContext = cleanProperties({ ...persistentContext, ...properties });
  initPosthogTracking(persistentContext);
  // VOR der ausdrücklichen Zustimmung kein Laden des Piano-SDK und keine Requests.
  return ensurePianoInitialized();
}

export function trackEvent(eventName: string, properties: PianoProperties = {}) {
  sendToPosthog(eventName, properties);
  if (customVideoEventNames.has(eventName) && !customVideoEventsEnabled) return; // Nur wenn Custom Video statt A/V Insights freigegeben ist.
  const clean = cleanProperties(properties);
  if (eventName === "page.display") latestPianoPage = { eventName, properties: clean, at: Date.now() };
  const debugPayload = { ...persistentContext, ...clean };

  if (import.meta.env.DEV || !pianoEnabled) {
    console.info("[Tracking]", eventName, debugPayload);
  }

  if (!pianoEnabled || !pianoAllowed) return;

  const pa = (window as any).pa;
  if (pa?.sendEvent) {
    pa.sendEvent(eventName, clean);
  } else {
    pendingEvents.push({ eventName, properties: clean, at: Date.now() });
  }
}

export function trackOnce(key: string, eventName: string, properties: PianoProperties = {}) {
  if (sentOnce.has(key)) return;
  sentOnce.add(key);
  trackEvent(eventName, properties);
}

// Einheitlicher Consent-Vertrag für Piano und PostHog, unabhängig schaltbar.
if (typeof window !== "undefined") {
  window.addEventListener("medi:analytics-consent", (event: Event) => {
    const next = (event as CustomEvent<{ piano?: boolean }>).detail?.piano === true;
    if (next === pianoAllowed) return;
    pianoAllowed = next;
    const pa = (window as any).pa;
    if (!next) {
      pendingEvents.length = 0;
      pa?.consent?.setMode?.("opt-out");
      return;
    }
    if (!pianoEnabled) return;
    void ensurePianoInitialized();
    // Nur die aktuell angezeigte Seite nachmelden, keine vergangenen Interaktionen.
    if (latestPianoPage) {
      const page = latestPianoPage;
      if (pa?.sendEvent) pa.sendEvent("page.display", page.properties);
      else pendingEvents.push(page);
    }
  });
}
