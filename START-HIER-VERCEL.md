# START HIER – med.i.tap v22 · PostHog EU über Vercel-Proxy

**Stand: 26.11.2026.** Basierend auf der med.i.tap v20 mit Consent (nicht der alternativen Web-Analytics-v21). Die nachweislich in PostHog funktionierende Capture-Transportlösung aus med.i.scroll v6.11 wurde übernommen. Piano und med.i.tap-Funktionen bleiben erhalten.

## Deployment (Vercel Production)
1. ZIP entpacken. **Inhalt des Projektordners** inklusive `vercel.json` vollständig in das mit dem med.i.tap-Vercel-Projekt verknüpfte Git-Repository übernehmen. Commit/Push auf den Production-Branch (alternativ Vercel CLI aus dem entpackten Projektordner).
2. In Vercel unter **med.i.tap-Projekt → Environment Variables → Production** diese Variablen setzen (Typ **Config**, da Vite `VITE_` browseröffentlich macht):

```dotenv
VITE_POSTHOG_ENABLED=true
VITE_POSTHOG_PROJECT_TOKEN=phc_IHR_POSTHOG_EU_PROJECT_TOKEN
VITE_POSTHOG_DEPLOY_ENV=production
VITE_PIANO_ENABLED=false
VITE_PIANO_ESSENTIAL_APPROVED=false
VITE_PIANO_CUSTOM_VIDEO_EVENTS=false
```

   **Keinen echten Token in `.env.example` oder Git committen.** Die numerische PostHog-Project-ID wird nicht benötigt. Der `phc_`-Token ist bewusst öffentlich für Frontend-Capture; persönliche API-Schlüssel dürfen nicht im Frontend verwendet werden.
3. Neuen **Production-Build** deployen. Bestehende Vite-Umgebungsvariablen werden nur beim Build übernommen. `vercel.json` muss dieselbe Verzeichnisebene wie `package.json` haben.
4. Deployments auf der bisherigen `*.vercel.app`-Domain kontrollieren.

## Tracking-/Datenschutztest
- Aufruf mit `?medi_debug=1` an der **med.i.tap-Produktionsdomain** (nicht die med.i.scroll-Domain!).
- Vor Zustimmung: keine Event-Anfragen. Zustimmung verweigern: keine Event-Anfragen. Beim ersten Besuch sollte die gelbe Consent-Box erscheinen.
- `Datenschutz → Analytics zustimmen`; Diagnose muss **Integration aktiv: Ja**, **Project Token konfiguriert: Ja**, **Analytics-Einwilligung: Ja**, **Deployment: production**, **Übertragung: Vercel Same-Origin Proxy (/_medi/r)** zeigen.
- `Testevent senden` wählen: im Browser-Netzwerk auf **POST /_medi/r** prüfen und in **PostHog EU → Activity** auf `med.i.qa` (nicht nur HTTP 200) kontrollieren.
- Home, Modul 1, mehrere Screens, Kontakt und PWA-Installationsinteraktionen testen. Erwartet: `page.display`, `$pageview`, `click.action`, bei Modul-Sichtbarkeit `pop_in.display`, zusätzliche Eigenschaften `project_id`, `module_id`, `module_title`, `screen_id`, `screen_number`, `screen_title`, `standalone_mode`, `install_outcome` je nach Ereignis.
- **Event-Properties einzeln öffnen**: Nicht jedes Event kann alle med.i.tap- und med.i.scroll-Properties besitzen.
- Datenschutz-Schaltfläche erneut öffnen, mit X schließen: bestehende Einwilligung unverändert. Zustimmung widerrufen: keine weiteren Event-Anfragen; lokale Analytics-Kennungen entfernt.

## Hinweise
- Die gelbe Consent-Box enthält keinen langen Anbietertext und keine lokale Platzhalter-Datenschutzseite; der bisherige Footer-Link verweist auf `https://www.gelbe-liste.de/datenschutz`. Diese zentrale Datenschutzerklärung muss vor Kundeneinsatz die konkrete PostHog-Verarbeitung, Widerrufsmöglichkeit und Empfänger abdecken und datenschutzrechtlich freigegeben sein.
- Testevents mit `med.i.qa` beziehungsweise `qa_only=true` und `deployment_environment=production` bei Kundenreportings ausschließen.
- Piano bleibt **deaktiviert**, bis das Data Model und die Datenschutzeinbindung freigegeben sind.
- Die Vercel-Rewrite-Regel ist **nur für Capture** (`/_medi/r` → `https://eu.i.posthog.com/i/v0/e/`), nicht für PostHog SDK oder Session Recordings.
- Vercel-Rewrites können Netzwerk-/Edge-Kosten verursachen. PostHog nennt diese Proxy-Variante in seiner Dokumentation.

## Lokal testen
`npm ci && npm run build` sowie `npm run test:analytics` (Node 22).
