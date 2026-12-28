# Changelog

All notable changes to this project will be documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.12.3] - 2026-12-28

### Security

- Patched versions of three transitive development dependencies are forced via pnpm
  overrides, resolving all 14 open Dependabot alerts: `vite` 8.4.6 (through Vitest),
  `js-yaml` 4.3.3 and `brace-expansion` 1.1.22 (both through ESLint).

## [1.12.2] - 2026-12-28

### Dependencies

- better-auth 1.7.32, lucide-react 1.96.0, nodemailer 10.6.11.

## [1.12.1] - 2026-12-21

### Security

- `cross-spawn` is forced to `^7.1.1` via a pnpm override (it came in through ESLint at
  7.0.6), fixing command/argument injection on Windows (GHSA alerts #113, #115, #116).

### Dependencies

- Next.js and `eslint-config-next` 16.5.3, lucide-react 1.94.0, nodemailer 10.6.7,
  radix-ui 1.9.1, tw-animate-css 1.5.0, `@types/node` 22.20.8, `@types/react` 19.3.4.

## [1.12.0] - 2026-12-09

### Changed

- **Compose files split by purpose**. **`docker-compose.yml` is now
  `docker-compose.prod.yml`**: self-hosters run
  `docker compose -f docker-compose.prod.yml up -d`, or set
  `COMPOSE_FILE=docker-compose.prod.yml` in `.env`. The Compose project name and volumes
  are unchanged, so existing data is kept.
- **`pnpm db:up` uses the new `docker-compose.local.yml`**: CouchDB on
  `127.0.0.1:5984` plus Mailpit (SMTP `127.0.0.1:1025`, UI `127.0.0.1:8025`), no app.
  `.env.example` now points `SMTP_HOST` / `SMTP_PORT` at it. Existing local CouchDB data
  is kept (same volume).
- **`docker-compose.dev.yml` is now a full stack** (app, CouchDB) that builds
  the app image from the local `Dockerfile`, as the separate Compose project
  `tidatra-dev`. It replaces the old port-only override.

### Dependencies

- Next.js and `eslint-config-next` 16.5.0, better-auth 1.7.29, lucide-react 1.87.0,
  nodemailer 10.6.3, tailwind-merge 3.7.3, `@types/better-sqlite3` 9.6.0.
- Dependabot PRs are now auto-assigned, with update cooldowns for all ecosystems.

## [1.11.0] - 2026-12-02

### Added

- **`pnpm db:up` / `pnpm db:down`**: start or stop a local CouchDB for development.
  Reuses the `couchdb` service from `docker-compose.yml`. The new
  `docker-compose.dev.yml` override publishes it on `127.0.0.1:5984` only and is never
  loaded automatically, so `docker compose up -d` in production is unchanged.

### Removed

- **Dev container** (`.devcontainer/`), including its Mailpit and `couchdb:latest`
  services. Develop on the host with Node 22, pnpm and Docker instead. For local
  magic-link sign-in, leave `SMTP_HOST` unset: the link is printed to the `pnpm dev`
  console.

### Changed

- **`.env.example` targets the host**: `COUCHDB_URL=http://localhost:5984`, and the
  `SMTP_*` values are commented out (they previously pointed at the dev container's
  `couchdb` / `mailpit` hostnames).

### Fixed

- **Generic OAuth (Authentik) sign-in with better-auth 1.7**: generic OAuth providers
  are now registered as regular social providers, so sign-in goes through
  `signIn.social`. **The OAuth callback URL moved to `/api/auth/callback/<id>`**:
  update the redirect URI configured in your identity provider (see `.env.example`).
- **Production build failed with better-sqlite3 13**: the instrumentation hook's
  Node-only startup work moved to `instrumentation-node.ts` and is skipped in the
  Edge runtime, so the Edge bundle no longer tries to resolve the native binding.
  SQLite migrations still run at startup when `NEXT_RUNTIME` is unset.

### Dependencies

- Next.js 16.2 to 16.4.6, React 19.3.1, better-auth 1.7.28, better-sqlite3 13.2.0
  (ships its own prebuilt binaries, no `prebuild-install`), nodemailer 10,
  TypeScript 6, Vitest 5, `@types/node` 22, plus minor and patch updates.
- GitHub Actions bumped; Dependabot configured for npm and GitHub Actions updates.

## [1.10.1] - 2026-08-20

### Fixed

- **Docker container couldn't create the SQLite database on first run**: the
  `/app/data` directory (where the `tidatra-data` volume mounts) is now created
  and `chown`'d to the non-root `nextjs` user during the image build, so
  `better-sqlite3` can create `tidatra.db` there instead of failing with a
  permission error on a fresh volume.
- **Duplicate `depends_on` block in `docker-compose.yml`**: removed a redundant
  second `depends_on: couchdb` entry for the `app` service.

### Changed

- **CI build job no longer sets placeholder `DATABASE_URL`, `BETTER_AUTH_SECRET`,
  and `BETTER_AUTH_URL`**: none of these are read until a request is handled
  (better-auth is initialized lazily via `getAuth()`), so `next build` doesn't
  need them.

## [1.10.0] - 2026-07-31

### Added

- **Quick-add buttons on series detail view**: the entries section header now has
  "Add point" and "Start duration" quick-add buttons, positioned to the left of the
  "Add entry" button, matching the dashboard's quick-add behavior. An "End duration"
  button also appears whenever the series has an open duration, letting you close it
  in one tap. Quick-add actions are hidden for archived series and trigger a sync plus
  a success toast on completion.

## [1.9.1] - 2026-07-01

### Fixed

- **Context menu on long-press buttons inside series cards**: native context menu
  (e.g. browser link sheet on mobile) no longer appears when long-pressing the quick-add
  action buttons inside series list cards. The fix also adds `pointercancel` handling so
  the long-press timer is properly cancelled if the browser takes over the touch gesture.

## [1.9.0] - 2026-07-01

### Added

- **Entry navigation in timeline**: clicking an entry row in the list now jumps to the
  corresponding day in the timeline and briefly highlights the matching span, point, or
  orphan marker for ~1.5 s, making it easy to locate any entry visually.

- **Future-span indication in timeline**: open durations that extend past the current
  moment are now visually flagged in the timeline, and labels are improved throughout.

### Fixed

- **Add-point failed on wrong timeline click target**: tapping a non-interactive area of
  the timeline no longer silently dropped the add-point action.

- **Context menu on long-press buttons**: native context menus are suppressed on
  long-press/right-click for touch-friendly action buttons.

## [1.8.1] - 2026-06-09

### Fixed

- **Analytics snippet injection**: app is now always dynamicly rendered, therfore the
  snipping should work. Downside: no staticly renderd pages anymore, everything is rendered
  at when requested.

## [1.8.0] - 2026-06-09

### Added

- **Analytics snippet injection**: operators can now inject arbitrary HTML into `<head>`
  and/or immediately after `<body>` opens by setting two optional environment variables —
  `ANALYTICS_HEAD_SNIPPET` and `ANALYTICS_BODY_SNIPPET`. Supports any tracker that ships a
  head snippet (Umami, Plausible, Matomo, PostHog) as well as GTM's two-part injection.
  Variables are server-side only (no `NEXT_PUBLIC_` prefix), so no image rebuild is needed
  — update `.env` and restart the container. Both default to empty; the app is unaffected
  when neither is set.

- **PWA Health Panel on maintenance page**: a new diagnostic card at the bottom of the
  maintenance page surfaces the live status of all PWA capabilities in one place:
  - **Service Worker** — shows current state (none / installing / waiting / active),
    displays the active cache key, and provides buttons to register, force-refresh, and
    unregister the service worker.
  - **Notifications** — shows the current permission state (default / granted / denied)
    with a button to request permission and send a test notification.
  - **Geolocation** — shows permission state and lets you trigger a live position lookup
    to verify GPS access is working.
  - **Periodic Background Sync** — shows whether the API is supported and the current
    permission state, with a button to register the sync tag used by the app.
  - **Online / Offline** — shows the current `navigator.onLine` state and the time of
    the last detected change, updating in real time.
  - **Install Prompt** — shows whether a pending `beforeinstallprompt` event is held and
    provides a button to trigger the native install prompt.

## [1.7.4] - 2026-06-03

### Changed

- **Duplicate duration links — per-group fix with keep selection**: the "Duplicate
  duration links" section on the maintenance page now shows each conflicting group
  individually instead of offering a single "Fix all" button. For each group, all
  candidate end entries are listed with a radio selector so you can choose which one
  to keep linked to the start. A "Fix this" button then unlinks only the extra ends
  for that group, leaving the rest untouched.

### Fixed

- **Entries missing from series view and export due to stale pouchdb-find index**: entries
  that existed in the local PouchDB (confirmed by the maintenance data comparison) could
  silently disappear from the series overview and export. Root cause: the `pouchdb-find`
  mango query index (`["type", "seriesId"]`) can fail to re-emit a document after an
  update when neither indexed field changed, leaving the index out of sync with the
  underlying store. `db.allDocs()` (used by the maintenance page) was unaffected.
  Fixed by replacing all entry queries with a key-range `allDocs` scan over the
  `"entry:"` ID prefix, which uses PouchDB's built-in B-tree and is always consistent.
  Affected queries: `listEntries`, `listAllEntries`, `listAllActiveEntries`,
  `listDeletedEntries`, `deleteSeries`, and `purgeSeries`. The now-unused
  `["type", "seriesId"]` mango index has been removed.
- **Export with dangling span_end reference**: if a `span_end`'s `startEntryId` points
  to an entry absent from the export (e.g. because the start was hard-purged), the
  export file would contain an unresolvable reference. The export now strips such
  dangling `startEntryId` values, producing a self-consistent file.

## [1.7.3] - 2026-06-03

### Changed

- **Maintenance page data viewer**: show buttons in accourdion. And show force button not
  not only on diff.

## [1.7.2] - 2026-06-03

### Added

- **Force sync buttons on data comparison items**: each document with a diff (local and
  server versions differ) now displays "Force to local" and "Force to server" buttons
  below the side-by-side JSON comparison. These resolve sync conflicts by trusting
  one side:
  - **Force to local**: overwrites the local copy with the server version
  - **Force to server**: overwrites the server copy with the local version, bumping
    its `updatedAt` timestamp to ensure it passes server-side last-write-wins logic

### Fixed

- **Data comparison card when not signed in**: when no active session exists, the
  comparison card now loads and displays only local data (series and entries counts)
  instead of attempting a server fetch. A hint prompts the user to sign in to enable
  the full local-vs-server comparison.

## [1.7.1] - 2026-06-02

### Changed

- **Maintenance page data viewer**: the separate "Local data" and "Server data" cards
  have been consolidated into a single "Data Comparison" card that loads both sides
  simultaneously via parallel API calls. All unique document IDs are listed with a
  status badge indicating the relationship between local and server versions:
  - **in-sync**: doc exists on both sides with identical `updatedAt`
  - **diff**: doc exists on both sides but they differ; badge shows which side is newer
  - **local-only**: doc exists in PouchDB but missing on server
  - **server-only**: doc exists on server but missing in local database
    The summary row shows a breakdown of all four status counts plus soft-deleted count.
    Expanding a diff or single-sided row automatically displays the JSON side-by-side
    for easy comparison.

### Fixed

- **Imported data not syncing to CouchDB**: when data was imported via the export/import
  page, or when clicking the manual sync button, the series and entries were written to
  the local PouchDB but not pushed to the server. Root cause: imported docs retain their
  original historical `updatedAt` timestamps from the export file, which predate the
  sync checkpoint's `lastSync` timestamp; the incremental push filter treated them as
  already-synced and skipped them. Fixed by resetting `lastSync` to empty after a
  successful import, forcing the next sync cycle to push all local docs.
- **Entry doc ID visible on hover**: the type icon on point, span-start, span-end, and
  orphan-end items now carries a `title` attribute with the document `_id`, making it
  easy to cross-reference entries with the maintenance data comparison view.

## [1.7.0] - 2026-06-02

### Added

- **Export / Import page** (`/export-import`): new page reachable from the account
  menu that lets users back up their data to a JSON file and restore it on any device.
  - **Export**: checkbox list of all active series (pre-selected) with an expandable
    section for archived series (unchecked by default). "Select all / Deselect all"
    toggle. Clicking **Download JSON** produces a `tidatra-export-YYYY-MM-DD.json` file
    containing only non-deleted series and their non-deleted entries, with PouchDB
    revision fields stripped for portability.
  - **Import**: file picker that accepts `.json` files. Each document in the file is
    merged into the local database using `updatedAt` last-write-wins: new documents are
    inserted, documents whose imported version is newer than the local copy are updated,
    and already-up-to-date documents are skipped. A result summary (series / entries
    imported and skipped) is shown after each import.
  - File format is versioned (`version: 1`) so future format changes can be detected and
    rejected with a clear error message.

## [1.6.4] - 2026-06-02

### Fixed

- **Invisible entries after adding a span_end**: when two `span_end` entries both
  referenced the same `span_start` via `startEntryId`, the `resolveSpans` function in
  `EntryList` added both to `pairedEndIds` (hiding both from the list) but only stored
  the last one in `endByStartId`. The first end silently disappeared — not shown as a
  paired span, not shown as an orphan end, just gone. Fixed by guarding with
  `!endByStartId.has(startEntryId)`: only the chronologically earliest end is paired;
  any further claimers stay visible as orphan ends.

### Added

- **Duplicate end-link detection and repair** on the maintenance page: the scan button
  now also checks for `span_start` entries that have more than one `span_end` claiming
  them. The results section lists each affected start, which end is kept (earliest
  timestamp), and how many extras will be unlinked. A **Fix end links** button clears
  `startEntryId` on the extra ends (making them visible orphan ends that can be
  re-linked or deleted), then runs a sync.

## [1.6.3] - 2026-06-02

### Fixed

- **Silent pull loss during sync**: `applyPulledDocs` now checks PouchDB `bulkDocs`
  results for per-doc conflicts instead of silently dropping them while counting them
  as pulled. When a conflict occurs (the doc changed locally between `db.get` and the
  write), the function re-fetches the current `_rev` and retries once using last-write-wins
  comparison. This prevents pulled changes from being lost when a local write races with
  an incoming sync.

### Added

- **Maintenance page for de-duplication** (`/maintenance`): provides tooling to detect
  and merge duplicate series and entries. Series/entries created independently on
  multiple devices before sync existed share the same logical identity but have different
  random `_id`s, causing edits and deletes to appear not to sync. The maintenance page
  scans for logical duplicates, displays a dry-run plan (grouped by canonical and
  duplicate copies), and provides a guarded merge button. Merging soft-deletes the
  duplicate copies (recoverable from trash for 30 days), repoints all `seriesId` and
  `startEntryId` references to the canonical doc, then runs a full sync cycle.
- **Raw data viewer** on the maintenance page: side-by-side browsable lists of all
  local (PouchDB) and server (CouchDB) documents with an inline compare button (`⇄`)
  on each doc. Clicking compare fetches the same `_id` from the opposite store and
  displays both versions together or shows "Not found" if absent. Useful for
  diagnosing sync issues and confirming the de-duplication plan.
- **API endpoint `/api/maintenance/docs`**: POST route to fetch specific docs from the
  authenticated user's CouchDB database by `_id`. Used by the maintenance page's
  raw data viewer to load server copies for comparison.

## [1.6.2] - 2026-06-02

### Fixed

- **Unsynced changes lost on clear-and-sign-out**: the "Clear data and sign out"
  handler now awaits a full sync cycle before destroying the local database. If
  the sync fails (e.g. offline), a confirmation dialog appears so the user can
  choose to force-clear or abort. Previously, unsynced changes were silently
  discarded without any sync attempt, making them unrecoverable even after
  signing back in.

## [1.6.1] - 2026-06-02

### Fixed

- **Hydration mismatch on sync button**: the sync button in the app header now carries
  `suppressHydrationWarning` so React no longer warns about the `disabled` attribute
  differing between the server render (where better-auth has already read the session
  cookie) and the client's initial render (where `useSession()` has not yet fetched).
- **Deleted entries counted on the dashboard**: `useAllEntries()` now calls the new
  `listAllActiveEntries()` helper, which excludes soft-deleted entries. Previously,
  entry counts and open-span detection on series cards could include trashed entries.

## [1.6.0] - 2026-06-02

### Added

- **Trash view for soft-deleted content**: a dedicated `/trash` page (linked from
  the app footer) lists all soft-deleted series and entries. Deleted series show their
  title, description, tags, deletion age, child-entry count, and a purge-eligibility
  badge. Standalone deleted entries (whose series is still active) show their
  timestamp, label/value, and parent series name.
- **Edit and restore from trash**: each trash item exposes an inline edit form —
  series can have their title, description, and tags updated while remaining
  soft-deleted (`deletedAt` is preserved); entries can have their timestamp and
  label/value updated. A separate **Restore** action clears `deletedAt` and moves
  the item back into the active views.
- **Purge-eligibility badge**: items soft-deleted for more than 30 days are marked
  "Eligible for purge"; items still within the window show "Purge in N day(s)".
- **Manual purge action**: each trash item shows a **Purge now** button that
  permanently hard-deletes the doc from local PouchDB. Purging a series cascades
  to all its child entries in a single pass.
- **Owner-only destructive actions**: purge is limited to the owner of the record
  (`series.ownerId`). Local-only series (`ownerId: null`) can be purged by anyone.
  Non-owners see an explanatory note instead of the purge button. Restore and edit
  are not subject to the owner guard.
- **Automatic 30-day purge flush**: during every authenticated sync cycle, any
  soft-deleted doc older than 30 days that the user owns is automatically
  hard-deleted — from the per-user CouchDB database first (via the new
  `POST /api/purge` endpoint), then from local PouchDB. The flush is best-effort:
  errors are swallowed so sync is never blocked.
- **`POST /api/purge`**: new server route that accepts `{ docIds: string[] }` and
  hard-deletes those documents from the authenticated user's CouchDB database using
  `_bulk_docs` with `_deleted: true`.

### Changed

- **`purgeSeries` cascades to entries**: hard-deleting a series from the trash
  removes all entries belonging to that series in the same operation, leaving no
  orphaned records.
- **Soft-delete replication unchanged**: docs inside the 30-day window continue to
  sync via `deletedAt` as before; the purge pass is a separate hard-delete path that
  does not affect normal replication.

## [1.5.0] - 2026-06-01

### Added

- **Max duration per series**: each series can now have an optional _Max duration (min)_
  field. When set, any open or closed span that exceeds this limit is visually flagged:
  closed spans show their duration badge in red on the entry list; open spans show a pulsing
  red dot on both the entry list and the dashboard series card.
- **Foreground overrun notifications**: while the series detail page is open, a 60-second
  interval checks every open span against `maxDurationMinutes`. If the limit is exceeded and
  the browser has notification permission, a `Notification` is shown. localStorage
  deduplication prevents repeated alerts for the same span. Clearing a span (closing it)
  automatically removes the deduplication flag.
- **Background overrun notifications via Periodic Background Sync**: when the app is closed
  or in the background, the service worker's `periodicsync` handler now calls the new
  `/api/notify-overrun` endpoint. The endpoint returns all overrun open spans for the signed-in
  user; the service worker shows a notification for each, tagged to deduplicate per span.
- **Dashboard overrun indicator**: the "Open duration" badge on each series card gains a
  small pulsing red dot when any open span in that series is overrunning. The indicator
  refreshes every 30 seconds.
- **Quick-add series picker**: the series label in the Quick Add card is now an
  interactive dropdown trigger. Clicking it opens a menu listing all non-archived series;
  the current default is marked with a checkmark. Selecting a different series calls
  `setDefaultSeries` and immediately switches the quick-add target without navigating away.
  Each menu item also contains an external-link icon that navigates to the series detail
  page. The picker is disabled while a switch is in flight to prevent race conditions.

### Changed

- **Series form and header** now include the max-duration field, with inline validation
  (must be a positive integer when provided).
- **`/api/notify-overrun` endpoint**: new GET route that requires authentication and returns
  `OverrunItem[]` — `{ seriesId, seriesTitle, startEntryId, elapsedMinutes }` — for all
  overrun open spans belonging to the signed-in user.
- **Service worker** (`public/sw.js`) handles the `periodicsync` event tagged
  `tidatra-sync`: triggers `/api/sync` followed by `/api/notify-overrun` and dispatches
  system notifications.
- **Security headers** (`next.config.ts`) now include
  `Permissions-Policy: periodic-background-sync=(self)`.

### Changed

- **Foreground periodic sync**: `SyncProvider` now runs a 1-minute interval timer while
  the user is signed in, ensuring changes from other devices are pulled even when no local
  writes occur. This is independent of the Periodic Background Sync (which requires
  Chromium and a closed tab). A shared `SYNC_INTERVAL_MS` constant (5 min) is exported
  from `sync-context.tsx` and used by the service-worker registration so both sync paths
  stay aligned.
- **Sync re-entrancy guard**: a `syncInProgressRef` flag in `SyncProvider` suppresses the
  PouchDB change-listener debounce while a sync run is in flight. This prevents pulled docs
  (written to the local PouchDB during a pull) from immediately scheduling a redundant
  follow-on sync.
- **Immediate sync on every local write**: creating, editing, or deleting an entry or
  series now triggers a sync immediately (rather than waiting for the 2-second debounce)
  when the user is signed in. Affected components: `AddEntryDialog`, `QuickAdd`,
  `SeriesCard`, `SeriesForm`, `SeriesHeader`, `OpenStartItem`, `PointItem`,
  `PairedSpanItem`, `OrphanEndItem`. The existing debounce remains as a fallback for any
  other writes. No-op when the user is not signed in.

### Fixed

- **Deleted entries and series now sync correctly across devices**: deletions were
  previously invisible to the sync pipeline because PouchDB tombstones (`_deleted: true`)
  are excluded from `db.find()` queries (used to gather docs to push) and were also
  filtered out on the server side in `getChangesSince`. Switched to **soft delete**: a
  `deletedAt` timestamp is written to the doc alongside an updated `updatedAt`, so deleted
  docs flow through the normal last-write-wins push/pull cycle and are applied on all other
  devices on the next sync. UI queries (`listEntries`, `listSeries`, `getSeries`, etc.)
  filter out soft-deleted docs; `listAllEntries` / `listAllSeries` (sync-only) return the
  full set.

## [1.4.0] - 2026-05-29

### Added

- **Long-press on quick-add buttons to enter a label**: pressing and holding any quick-add
  button (_Add point_, _Start duration_, _End duration_) for 500 ms opens a **Quick Label**
  modal instead of immediately saving. The modal shows a text input pre-populated with the
  most recently used label for that series, lists the five most recent labels as one-click
  chips, and confirms with Enter or the _Add_ button. A short press still saves immediately
  with no label. Implemented via a new `useLongPress` hook (`lib/use-long-press.ts`) and a
  new `QuickLabelModal` component (`components/entries/quick-label-modal.tsx`).

### Removed

- Unused default Next.js SVG icon files (`public/file.svg`, `globe.svg`, `next.svg`,
  `vercel.svg`, `window.svg`, `app/favicon.ico`) removed from the repository.

## [1.3.0] - 2026-05-27

### Added

- **Daily duration total on the series detail view**: below the timeline, the sum of all
  duration spans that overlap the currently displayed day is shown as "Total duration: Xh
  YYm". Open spans (no end entry) whose start is before the current time contribute their
  elapsed time up to now. The total updates automatically as time passes (via `useNow`)
  and disappears when the day has no duration data. Implemented via a new pure helper
  `sumDurationsForDay` in `lib/spans.ts` and an `onDayChange` callback prop added to
  `Timeline`.

### Changed

- **Duration display no longer shows seconds**: `formatDurationDetailed` now formats
  durations as `"Xh YYm"`, `"Xm"`, or `"< 1m"` — seconds are omitted everywhere
  (paired span items, open-start items, and the daily total).

- **Quick-add buttons on every series card**: each active series card on the home page
  now shows icon-only action buttons (_Add point_ `CircleDot`, _Start duration_ `Play`)
  at the bottom-right of the card. When an open duration exists for that series a _End
  duration_ `Square` button also appears. Buttons use `e.stopPropagation()` so clicking
  them does not navigate to the series detail page. Archived series cards show no
  quick-add buttons.
- **Toast feedback on quick-add actions**: a `sonner` success toast appears at the top
  center after every quick-add button press ("Point added", "Duration started", "Duration
  ended") — both from the default-series quick-add bar and from the per-card buttons.

- **Drag-to-create duration on the timeline**: dragging (mouse/pen) along the timeline
  lane creates a new duration entry. A dashed preview rectangle shows the time range
  while dragging; releasing fires `onCreateDuration(startIso, endIso)`. Touch input
  intentionally falls back to tap-to-add to avoid conflicting with scroll. A hint text
  is shown at the bottom of the timeline when the callback is wired up.
- **Full-duration mode in the Add Entry dialog**: when the dialog is opened via
  drag-to-create, it pre-fills both start and end timestamps and saves a linked
  `span_start` + `span_end` pair atomically on submit. The Point/Duration type toggle is
  hidden in this mode; only the duration and GPS parts are shown.
- **Add Entry sub-components extracted to own files** (`components/entries/add-entry-form/`):
  `TypeSwitch`, `PointPart`, `DurationSinglePart` (single span_start or span_end),
  `DurationFullPart` (linked start+end pair), and `GpsPart`. `AddEntryForm` in
  `add-entry-dialog.tsx` is now a lean orchestrator that delegates rendering to these
  focused components.

## [1.2.0] - 2026-05-26

### Added

- **"Sign out and clear local data" action**: a second logout button in the account
  dropdown clears the local PouchDB database (`destroyDb`) before signing out, allowing
  users to wipe all locally cached data from the device in one step.
- **Default series**: exactly one series is flagged as the default at all times. The
  first series created is auto-promoted; `setDefaultSeries` moves the flag and clears it
  from all others; deleting the default series promotes the next-newest remaining one.
  The default is indicated by a ★ icon on the series card and the series detail header;
  a ☆ button in the detail header lets users reassign the default.
- **Quick-add bar on the home page**: three one-tap buttons above the series list add an
  entry directly to the default series without opening a dialog — _Add point_ (blank
  `point_label`), _Start duration_ (blank `span_start`), and _End duration_ (blank
  `span_end` linked to the most recent open start). The _End duration_ button is only
  shown when an open duration exists in the default series.
- **Archive flag for series**: a series can be archived via the series detail header.
  Archived series are hidden from the overview list and are fully read-only (no new
  entries, no editing of existing entries, no renaming). Archiving the default series
  auto-promotes the next active series as the new default. A "Show archived" toggle on
  the home page reveals archived series in a separate section; archived series can be
  unarchived or permanently deleted from their detail page.

### Changed

- **"New time series" opens in a modal**: clicking _New time series_ on the home page
  now opens a dialog instead of navigating to a separate `/series/new` page. After
  successful creation the dialog closes and the app navigates to the new series.
- **Responsive header buttons on the home page**: the "Add entry" and "New series"
  buttons collapse to icon-only on small screens to avoid overflow on mobile. Labels
  reappear on `sm` (≥ 640 px) and wider viewports.
- **"Show archived" button placement**: moved from the header button group to a
  full-width ghost button below the active series list, preventing the header from
  overflowing on narrow screens.

## [1.1.2] - 2026-05-26

### Fixed

- **Service worker caching auth endpoints**: the PWA service worker now bypasses all
  `/api/*` routes and never serves them from cache. Previously, `GET /api/auth/*`
  responses could be cached and replayed, breaking login on production. Cache version
  bumped to `tidatra-v2` to force eviction of stale cached auth responses on existing clients.
- **Instrumentation test isolation**: mocked `ensureSystemDbs` from `lib/couch` in
  `instrumentation.test.ts` so the test no longer attempts a real CouchDB connection
  on `127.0.0.1:5984` and passes without a running database.

## [1.1.1] - 2026-05-26

### Fixed

- **Production SQLite auth schema migration**: better-auth migrations now run
  unconditionally during server startup instrumentation so production instances
  reliably create the required auth tables.

## [1.1.0] - 2026-05-26

### Added

- **Precise duration display**: entry list now shows an exact duration alongside the
  natural-language badge (e.g. `2h 15m 34s` next to "2 hours") for both completed
  and open spans. A new `formatDurationDetailed` helper in `lib/format.ts` computes
  this from millisecond difference.
- **Live running duration for open spans**: `OpenStartItem` subscribes to a 10-second
  clock tick via `useNow` and shows the elapsed time since the span started —
  `37m 42s until now` — updated in real time without a page refresh.
- **Running duration badge in open-span header**: a natural-language badge
  (e.g. "37 minutes") appears in the metadata row while the span is open, giving
  an at-a-glance overview without reading the content area.

### Changed

- **Entry list visual distinction**: completed spans now use a `Timer` icon and a
  subtle primary-tinted background/border; open (in-progress) spans use an amber
  `Play` icon matching the existing amber card tint. Point entries remain neutral,
  making all three types immediately distinguishable at a glance.
- **Detailed duration placed in content row**: the precise duration string is shown
  inline after the label (or fallback type name) rather than in the crowded metadata
  header row.
- **Timeline: unlabelled spans show time range instead of type name**: when a span
  has no user label the timeline block now renders the time range
  (e.g. `14:30 – 15:45`) directly instead of the generic "Duration start" text.
  Labelled spans still show the label with the time range below (for taller blocks).
- **Mobile-friendly "End duration" button**: the button text is hidden on small screens
  (`hidden sm:inline`) so only the stop icon is visible, preventing the action row from
  overflowing on narrow viewports.

## [1.0.0] - 2026-05-25

### Added

- **Backend-mediated CouchDB sync (Phase 3)**: data syncs bidirectionally between
  the local PouchDB store and a per-user CouchDB database on the server whenever
  the user is signed in and online.
  - `GET /api/sync?since=<seq>` — incremental pull via the CouchDB `_changes` feed;
    returns only live `series` and `entry` docs with the CouchDB revision stripped.
  - `POST /api/sync` — push with last-write-wins on `updatedAt`; the server fetches
    existing revisions and skips docs the server already has at the same or newer
    version.
  - Per-user database isolation: each account gets its own CouchDB database
    (`tidatra_<userId>`), created automatically on first sync.
  - Sequence-based checkpoint persisted in local PouchDB (`sync:checkpoint`) so
    subsequent syncs transfer only the delta.
  - **Guest → account migration**: on first login, all local series that still have
    `ownerId: null` are claimed for the signed-in user before the first push.
- **Automatic sync on data changes**: a `SyncProvider` in the app layout subscribes
  to the PouchDB `changes` feed; any local write (series or entry create / edit /
  delete) triggers a sync automatically after a 2-second debounce — no need to touch
  individual mutation components.
- **Sync button in header**: always-visible sync button in the app header.
  - Idle: `RefreshCw` icon, clickable to trigger a manual sync.
  - Syncing: animated spinner.
  - Synced: green check mark, fades back to idle after 3 s.
  - Error: red Wi-Fi-off icon, clickable to retry.
  - Not signed in: button rendered but disabled with a "Sign in to sync" tooltip.
- Sync also fires automatically on login and whenever the browser regains network
  connectivity (`window.online` event).
- **Authentication (Phase 2)**: sign-in via magic link (email) or OAuth — Google,
  GitHub, and Authentik OIDC. Powered by `better-auth` with a local SQLite store.
- **Magic-link email via SMTP**: any SMTP server; in development the link is printed
  to the server console when no SMTP host is configured.
- **Login page** (`/login`) and account menu in the header (name, sign-out).
- **Mailpit dev service**: catches outgoing emails locally; port 8025 forwarded to host.

### Changed

- `COUCHDB_URL` env var now holds the **base URL** of the CouchDB server (no database
  path). Two new companion vars `COUCHDB_USER` and `COUCHDB_PASSWORD` carry the admin
  credentials. The dev container defaults (`admin` / `password`) are pre-filled in
  `.env.example`.
- Removed the unused `GET /api/config` route and `lib/config.ts` module — the client
  no longer needs the CouchDB URL because all sync is server-mediated.
- Sync state management moved from `AppHeader` into a new `SyncProvider` /
  `useSyncContext` React context so any component in the tree can read or trigger sync.
- `AppHeader` converted to a client component to display live session state via
  `useSession()`.

### Fixed

- `server-only` package now aliased to a no-op stub in `vitest.config.ts` so
  server-side modules (e.g. `lib/couch.ts`) can be imported in the Vitest test
  environment without throwing.

## [0.3.0] - 2026-05-24

### Added

- **Quick-add entry from dashboard**: an "Add entry" button in the dashboard header opens
  a modal where the target series is selected via a dropdown, then the full entry form is
  presented inline — no need to navigate into a series first.
- **Reversed-duration warning**: paired duration entries whose end timestamp is earlier
  than the start timestamp are highlighted with a red border and a ⚠ "End is before start"
  label so data errors are immediately visible in the entry list.

### Changed

- **Entry type selector redesigned**: the type `<Select>` dropdown is replaced by two
  segmented toggle buttons. The top toggle switches between **Point** (● icon) and
  **Duration** (⏱ icon). A second, smaller sub-toggle appears left of the input field:
  **Text | Number** for point entries and **Start | End** for duration entries. Field labels
  are aligned to the input field only, not the toggle buttons.

## [0.2.0] - 2026-05-24

### Added

- **GPS location map**: entries that have a recorded GPS location now show a clickable
  pin badge. Clicking it opens a modal with an embedded OpenStreetMap view centred on
  the coordinates, an accuracy indicator, and an "Open in OpenStreetMap" link. Applies
  to all entry types (point, paired span, open start, orphan end).
- **Series locations map**: when at least one entry in a series has a GPS location, a
  "Show on map" button appears in the entries section header. Clicking it opens a modal
  with a Leaflet map showing all located entries as markers; each marker popup shows the
  entry's timestamp and label. The map auto-fits its bounds to include all markers.

## [0.1.1] - 2026-05-24

### Fixed

- **PWA offline navigation**: series detail pages that were prefetched by Next.js while online
  (via `<Link>` viewport prefetching) are now correctly served from the service worker cache
  when offline. Previously the `Vary: Next-Router-Prefetch` response header caused cache
  lookups to miss the stored prefetch response, falling back to a network request that failed.
  Fixed by using `{ ignoreVary: true }` in all `caches.match()` calls.
- **Service worker unhandled rejection**: cache-first fetch handler no longer throws an
  unhandled `TypeError` when a resource is not in cache and the network is unavailable.
  Offline misses now return a `503` response instead of a broken promise.

## [0.1.0] - 2026-05-23

### Added

- **Series management**: create, edit, and delete time series with title, description, and
  free-form tags.
- **Entry types**: record point-in-time entries (numeric value or text label) and duration
  spans (start/end pairs).
- **Span linking**: link an orphan duration-end to an open duration-start and vice versa;
  unlink paired spans back to individual entries.
- **Open-span detection**: open duration starts and orphan ends are visually flagged in the
  entry list and surfaced on the dashboard.
- **Timeline**: per-series day-by-day timeline view with forward/back navigation and
  click-to-add-entry support.
- **Offline-first PWA**: all data is stored in a local PouchDB database; a service worker
  caches the app shell and visited pages so the app works without a network connection.
- **Docker support**: `Dockerfile` and `docker-compose.yml` for self-hosted production
  deployments.
- **CI/CD**: GitHub Actions workflow that builds and publishes a Docker image on every push
  to `master`.
- **App footer**: displays the current app version and a link to the GitHub repository.

[Unreleased]: https://github.com/danielraab/time-data-tracker/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/danielraab/time-data-tracker/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/danielraab/time-data-tracker/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/draab/time-data-tracker/compare/v0.3.0...v1.0.0
[0.3.0]: https://github.com/draab/time-data-tracker/compare/v0.2.0...v0.3.0
[0.1.1]: https://github.com/draab/time-data-tracker/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/draab/time-data-tracker/releases/tag/v0.1.0
