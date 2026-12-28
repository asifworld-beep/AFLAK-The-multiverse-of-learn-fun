# Customising AFLĀK

## Visual theme

Edit `assets/css/styles.css`. The main palette is defined near the top in `:root` (`--bg`, `--panel`, `--cyan`, `--violet`, `--gold`, `--mint`). Family-space styles and the optional cosmic events are grouped near the end of the file.

## Page structure

Edit `index.html`. Each app destination is a `<section class="view">` with an ID such as `view-home`, `view-family` or `view-ideas`. Add navigation controls using `data-view="view-name"` to route to a destination.

## App behavior

Edit `assets/js/app.js`. Important functions include:

- `setView(name)` — page navigation.
- `renderMissions()` — goals for the active profile.
- `openMissionModal()` — create/edit goals and sharing choice.
- `renderFamily()` — family dashboard.
- `exportFamilyUpdate()` — export only records that are covered by a mutually approved person/viewer pair and a per-item share choice.
- `startVoiceCommand()` — opt-in voice navigation.
- `spawnCosmicEvent()` — occasional visual event.

## Data storage

The app currently uses browser `localStorage`. The existing storage key is preserved for older AFLĀK data. Do not rename the key unless you also implement a migration. Export a full backup before experimenting with storage changes.
