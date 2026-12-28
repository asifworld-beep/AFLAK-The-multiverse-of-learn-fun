# AFLĀK family space and privacy — V8.1

## Product principle
AFLĀK is first and foremost a personal resolution and mission tracker. Users set meaningful yearly resolutions and break them into quarterly, monthly, weekly and daily actions. Family visibility is an optional support feature, never the product's purpose and never a productivity ranking.

## Two-sided consent
Each sharing relationship stores two separate permissions:

- **Person sharing permission:** the person whose goals/check-ins are being shared must switch this on from their own profile.
- **Family viewer permission:** the parent/guardian or other named family viewer must independently switch this on from their own profile.

Sharing is active only while both permissions are on. Even then, each mission requires its own “share this goal” choice and each check-in requires its own share choice. Private notes, books, ideas and other personal content are not automatically shared.

Either side can switch their permission off at any time. The app removes that pair from visible shared goals, check-ins and events. Re-enabling the pair does not automatically restore items whose per-item sharing choice was removed during revocation.

## What AFLĀK does not monitor
The app does not monitor screen time, app usage, websites, messages, keystrokes, location, camera or device activity. Focus minutes and check-ins are user-entered. There is no covert monitoring.

## Current prototype limitations
This local prototype uses profile switching on a single browser/device. That is a demonstration of the two-sided consent experience, not secure proof of identity: someone with access to the browser may be able to switch profiles. Do not use it as a production parental-control or remote supervision system.

For real family use across separate phones and laptops, build a hosted backend with individual accounts, verified invitations, server-side authorization on every read/write, consent timestamps and audit history, data export/deletion, account recovery, child-appropriate controls and a clear revocation model. Do not trust client-side flags as authorization.

Manual JSON exports contain the shared records and consent snapshot intentionally exported. An exported copy cannot be remotely deleted or recalled. Treat it like a document shared with another person.

## Suggested family practice
Explain what will be visible before enabling sharing. Let children and students understand what is shared and why. Encourage parents to use progress as a conversation starter, not a scorecard. Never infer wellbeing, effort or character from completion percentages alone.
