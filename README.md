> **Aktueller Stand v22.1:** TypeScript-Buildkorrektur der PostHog-Diagnose. Siehe `UPDATE-2026-11-26-v22.1-BUILD-FIX.md`.

# Gelbe Liste · med.i.tap Mastertemplate v22.1

Dieses Paket beruht auf **med.i.tap v20 (Piano + PostHog + Consent)**. Zusätzlich übernommen: der auf `med.i.scroll v6.11` nachweislich funktionierende **PostHog EU Same-Origin Vercel-Proxy** (`/_medi/r`). Die frühere Vercel-Web-Analytics-Variante v21 ist **nicht** Bestandteil dieser Version.

## Funktionaler Umfang

- Unverändert: Inhalte, Module, Screens, Kontakte, PWA-Installation und das vollständige Piano-Event- und Property-Mapping von med.i.tap.
- PostHog-EU-Erfassung über Vercel-Proxy, nicht direkt über eine fremde Browser-Domain; keine zusätzliche PostHog-SDK-Abhängigkeit.
- Einwilligung vor Erfassung, jederzeitiger Widerruf und gelbe Consent-Box mit X-Schließen ohne Änderung einer vorherigen Entscheidung.
- Diagnose nur auf ausdrücklichen Aufruf mit `?medi_debug=1`.

## Bereitstellung

**Bitte zuerst `START-HIER-VERCEL.md` lesen.** Die `.env.example` enthält ausdrücklich *keinen* echten Token. Dieser muss als Vercel-Production-Umgebungsvariable hinterlegt werden. Das Projekt benötigt einen erneuten Build.

## Qualitätssicherung

```sh
npm ci
npm run test:analytics
npm run build
```

Die automatisierten Adapter-/Consent-Tests können offline ausgeführt werden. Der vollständige React-/TypeScript-Build und die Live-Erfassung können erst mit allen npm-Abhängigkeiten bzw. auf Vercel bestätigt werden.

Bei einer Freigabe für Kunden muss die öffentliche Datenschutzerklärung die konkrete PostHog-Verarbeitung abdecken. Piano bleibt bis zur Freigabe deaktiviert.
