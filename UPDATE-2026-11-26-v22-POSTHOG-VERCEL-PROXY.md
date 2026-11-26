# v22 – Übernahme der erfolgreichen med.i.scroll v6.11 Proxy-Lösung

- Wechsel des PostHog-Capture-Transports von direktem `https://eu.i.posthog.com/i/v0/e/` auf **`/_medi/r`**, inklusive Vercel-Rewrite. Der Request-Body mit `api_key` und `distinct_id` entspricht dem erfolgreich getesteten scroll-Adapter.
- Diagnose per `?medi_debug=1` (nur nach Consent testfähig) und sichtbarem HTTP-Status, Serverstatus, maskiertem Token-Ende und Testkennung `qa_trace_id` ergänzt.
- Gelben Consent-Dialog mit einheitlichem Text aus med.i.scroll v6.11 übernommen, inklusive X bei erneutem Öffnen. Link und zusätzliche Anbieterinformationen aus Consent-Box entfernt; zentralen Datenschutz-Link im Footer beibehalten.
- Ungeprüfte lokale Datenschutz-Vorlagenseite entfernt; der Footer verweist auf die zentrale Gelbe-Liste-Seite (inhaltliche Aktualisierung für PostHog noch von Vidal/Datenschutz zu prüfen).
- **Piano und sämtliche med.i.tap-Tracking-Aufrufe** beibehalten. Kein Vercel Web Analytics in diesem Stand.
- Vorherige Installation/Custom-Event-Logik unberührt. Die 30 Keys gehören zum **gemeinsamen** med.i.tap/med.i.scroll-Datenmodell, nicht zu jedem einzelnen Event.
- Laufzeit- und Proxy-Tests ergänzt; tatsächliche Eventaufnahme für med.i.tap muss noch auf dessen Domain bestätigt werden.
