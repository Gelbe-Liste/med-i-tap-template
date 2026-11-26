# PostHog EU – med.i.tap v22

Tracking über den **Vercel Same-Origin Capture Proxy** `/_medi/r`, per Rewrite zu `https://eu.i.posthog.com/i/v0/e/`.
Es gibt **kein PostHog SDK**, kein Autocapture und kein Session Recording. Alle Events stammen aus der vorhandenen Piano/med.i.tap-Tracking-Logik und werden über den Adapter nach Einwilligung an PostHog weitergeleitet.

- Konfiguration ausschließlich in **Vercel Production** über `VITE_POSTHOG_ENABLED=true`, `VITE_POSTHOG_PROJECT_TOKEN=phc_...`, `VITE_POSTHOG_DEPLOY_ENV=production`.
- `VITE_PIANO_ENABLED=false` bis Freigabe; separater Adapter ist weiterhin im Projekt.
- POST-Anfragen beginnen erst nach `medi:analytics-consent` mit `posthog:true`.
- QA-Diagnose: Aufruf `?medi_debug=1`; prüft nur die *HTTP-Annahme*, tatsächliche Speicherung muss in PostHog Activity kontrolliert werden.
- Zum Nachweis mindestens `page.display`, `$pageview`, `click.action`, optional `pop_in.display` sowie modul- und screenbezogene Properties prüfen.
- Details: `START-HIER-VERCEL.md`.
