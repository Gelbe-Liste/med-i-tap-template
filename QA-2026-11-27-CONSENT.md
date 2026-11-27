# Automatisierte Consent-Tests (inklusive expliziter Projekt-ID)

```
TAP version 13
# Subtest: Nur eine neue ausdrückliche Zustimmung wird als Consent-Analytics vorbereitet
ok 1 - Nur eine neue ausdrückliche Zustimmung wird als Consent-Analytics vorbereitet
  ---
  duration_ms: 1.090999
  type: 'test'
  ...
# Subtest: UI: kompaktes Dialogdesign, neue Bezeichnungen und rahmenloser Hover-Consent-Button
ok 2 - UI: kompaktes Dialogdesign, neue Bezeichnungen und rahmenloser Hover-Consent-Button
  ---
  duration_ms: 1.331872
  type: 'test'
  ...
# Subtest: Dialog erlaubt Schließen ohne Consent-Änderung nur bei früherer Entscheidung; Datenschutz-Vorlage entfernt
ok 3 - Dialog erlaubt Schließen ohne Consent-Änderung nur bei früherer Entscheidung; Datenschutz-Vorlage entfernt
  ---
  duration_ms: 1.102447
  type: 'test'
  ...
# Subtest: Diagnose-Ansicht ist nur per URL-Parameter aktiv und zeigt keinen Token
ok 4 - Diagnose-Ansicht ist nur per URL-Parameter aktiv und zeigt keinen Token
  ---
  duration_ms: 0.459991
  type: 'test'
  ...
# Subtest: Consent wird nicht implizit gewährt; erlaubt Ablehnung, spätere Zustimmung, Widerruf und Ablauf
ok 5 - Consent wird nicht implizit gewährt; erlaubt Ablehnung, spätere Zustimmung, Widerruf und Ablauf
  ---
  duration_ms: 6.504631
  type: 'test'
  ...
# Subtest: Piano SDK und Events warten auf Consent; Widerruf stoppt Übermittlung
ok 6 - Piano SDK und Events warten auf Consent; Widerruf stoppt Übermittlung
  ---
  duration_ms: 90.299083
  type: 'test'
  ...
# Subtest: Vercel same-origin PostHog proxy routes only capture to EU Cloud
ok 7 - Vercel same-origin PostHog proxy routes only capture to EU Cloud
  ---
  duration_ms: 2.433807
  type: 'test'
  ...
# Subtest: PostHog adapter: Consent, events, sessions and revocation
ok 8 - PostHog adapter: Consent, events, sessions and revocation
  ---
  duration_ms: 13.408677
  type: 'test'
  ...
1..8
# tests 8
# suites 0
# pass 8
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 554.594337

```
