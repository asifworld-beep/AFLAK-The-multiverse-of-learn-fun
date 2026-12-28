# Localization and accessibility — V11.4

AFLĀK includes language switching for English, Hindi, Urdu, Arabic, Persian, Bengali, Telugu, Tamil, Spanish and French. Locale selection updates document language/direction and date formatting. The V11.4 calendar uses `Intl.DateTimeFormat` for month, weekday and selected-day labels. The new calendar and ISL labels have curated translations in the phrase map; user-entered event titles, notes and names are not machine-translated.

For RTL locales, the document `dir` is set to `rtl` by the localization module. New calendar cards, toolbar and event forms inherit text direction. The phone layout uses a single circular voice button above the bottom navigation and respects safe-area insets. Focus-visible outlines and button active states are retained.

## Sign language and gestures

Indian Sign Language is the learning default because AFLĀK's initial audience and content use India as a primary locale. The Sign Language Studio links to official ISLRTC resources, the official video dictionary, DIKSHA and an ISL alphabet/fingerspelling guide. It deliberately does not invent sign descriptions. Simple camera hand poses are named **Hand shortcuts** and only navigate the app; they are not sign language and do not translate speech.

## Verification boundary

Translations are curated in source and syntax-checked, but they have not been reviewed by native speakers or Deaf ISL educators in this build. Before public release, have each language reviewed by a native speaker and the ISL resources reviewed with Deaf educators/interpreters. Sign language is regional and community-specific; do not label generic gestures as universal signs.
