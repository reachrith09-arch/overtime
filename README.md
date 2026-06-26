# Overtime

**The OVERthinker's TIMEline.**

Overtime is an AI-powered planning app that turns overwhelming goals into realistic timelines with milestones, subgoals, tasks, microtasks, dependencies, calendar blocks, and adaptive rescheduling.

## Run

```bash
pnpm install
pnpm ios
```

This builds **Overtime** as a standalone native app on the iOS Simulator (or device) with the Overtime icon — not Expo Go.

For development with hot reload after the first build:

```bash
pnpm start
```

Metro will connect to your standalone app automatically.

Optional: use Expo Go for quick previews without a native build:

```bash
pnpm start:go
```

## Demo sign-in

No backend keys required. Use any email and a password with 4+ characters to explore the app with seeded sample projects.

Example: `alex@demo.overtime.app` / `demo1234`

## Environment (optional)

Copy `.env.example` to `.env`:

| Variable | Purpose |
|----------|---------|
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `EXPO_PUBLIC_OPENAI_API_KEY` | OpenAI for live AI planning |
| `EXPO_PUBLIC_OPENAI_MODEL` | Model id (default `gpt-4o-mini`) |
| `EXPO_PUBLIC_CLOUD_SYNC_ENABLED` | Set to `1` to enable Sign in with Apple + cloud sync (requires Supabase + native rebuild) |

Without these keys, the app uses local storage and the built-in mock AI planner.

## Cloud sync (App Store)

By default Overtime is **local-first**: tap **Get started** with no account. Settings shows **Sync & backup → Coming soon**.

To enable cloud sync early:

1. Configure Supabase (URL + anon key) and enable Apple Sign In in Supabase Auth.
2. Set `EXPO_PUBLIC_CLOUD_SYNC_ENABLED=1` in `.env`.
3. Rebuild native iOS (`pnpm run ios`) — `usesAppleSignIn` is set in `app.json`.

Users can link an account from **Settings → Sync & backup** or at login when sync is enabled.

## Architecture

```
app/           Expo Router screens (auth, tabs, modals)
components/    UI, timeline, tasks, projects, AI cards
lib/           AI planner, scheduling, prioritization, Supabase, notifications, calendar
store/         Zustand stores (user, projects, tasks, timeline, settings)
types/         Shared TypeScript models
constants/     Theme, copy, UX language
hooks/         Bootstrap, haptics
data/          Seed data generator
utils/         Date helpers, progress calculations
```

### Core engines

- **`lib/ai/mockPlanner.ts`** — Realistic offline plan generation
- **`lib/ai/openaiPlanner.ts`** — OpenAI JSON planner with mock fallback
- **`lib/prioritization/getNextBestTask.ts`** — Next-best-task scoring
- **`lib/scheduling/rescheduleTimeline.ts`** — Adaptive rescheduling + slot assignment

### Tabs

Home · **To-do** · Timeline · Projects · Settings

**To-do tab:** Add tasks one at a time or paste a full list, then tap **Build my schedule** — AI estimates time, prioritizes, and slots tasks on your timeline.

## Tests

```bash
pnpm test
```

Covers prioritization, rescheduling, mock planner output, and progress calculation.

## Known limitations

- Drag-and-drop timeline rescheduling is simplified (postpone via task detail)
- Supabase CRUD helpers are scaffolded; primary persistence is AsyncStorage + Zustand
- Calendar sync creates events when permissions granted; web has limited calendar support
- OpenAI requires network; always falls back to mock planner on failure

## Roadmap

- [ ] Full Supabase sync for projects/tasks (scaffold: `lib/sync/`, Settings sync screen)
- [ ] Gesture-based timeline drag-and-drop
- [ ] Apple Calendar two-way sync
- [ ] Widget: today's focus task
- [ ] Collaborative project sharing
- [ ] Voice input for goal creation
