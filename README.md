# Summit

Goal-based training app (frontend only, mock data). React + Vite + TypeScript + Tailwind v4 + React Router.

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # Vitest (progress math)
npm run build   # typecheck + production build
```

## Routes

| Route | Screen |
| --- | --- |
| `/` | Home: pixel summit header (one goal at a time, tap to cycle), last-session line, pinned Next workout card |
| `/goals` | All goals (reached from the summit header or Profile; not a tab) |
| `/goals/new` | Add goal |
| `/goals/:id` | Goal detail (progress + its activities) |
| `/goals/:id/edit` | Edit goal |
| `/record` | Record workout (accepts `?equipment=&duration=&intensity=&distance=` to pre-fill) |
| `/activity/:id` | Activity detail, with edit and delete (reached from Profile → History or the Home last-session line) |
| `/profile` | History (grouped by month) first, then Account: dark mode, Goals link, reset demo data, sign out |
| `/login` | Placeholder login (no auth) |

There is no `/activity` list page any more; the full list is Profile → History.

## Next workout recommendations

The Home screen opens with a **Next workout** card. After each session you rate how it felt
(Easy / Right / Hard) and Summit recommends the next session for the same equipment.

- Rules and every tunable number (baselines, step sizes, rounding) live in **`src/lib/recommend.ts`**
  (`recommendNext(activities, equipment)`, a pure function; tests in `recommend.test.ts`).
- Uses the most recent session for that equipment:
  - **No history:** baseline (Stairmaster 20 min L3, Treadmill 20 min incline 1, Run 20 min / 3 km, Hike 60 min / 3 km, Strength 20, Other 20).
  - **Easy:** one step up. Stairmaster/Treadmill alternate +5 min and +1 level/incline, based on which kind of increase happened most recently in the history. Others add 5 min (Run with a distance adds 0.5 km).
  - **Right:** repeat; after two Right in a row, +2 minutes.
  - **Hard:** repeat; after two Hard in a row, drop one level (or 5 min if there is no level).
  - Never below the baseline. Durations round to the nearest 5 min, except the +2 step (so a Right streak can keep climbing).
- The card defaults to the equipment of your latest activity; "Pick a different workout" reveals the selector.
  "Start this session" opens `/record?equipment=…&duration=…&intensity=…&distance=…` pre-filled.

## Resetting the seed data

Data lives in `localStorage` (`summit.goals.v1`, `summit.activities.v1`) and is seeded from
`src/data/seed.ts` on first load. To reset, either:

- tap **Reset demo data** on the Profile page, or
- run `localStorage.clear()` in the browser console and reload.

Activities saved before equipment/effort existed are migrated on load (`type` becomes `equipment`, missing `effort` becomes `right`) but won't contain the new Stairmaster history, so reset to see it.

Seed dates are relative to today, so there is always an upcoming goal, a past-due goal and a goal with no activities.

## Plugging in a backend

All reads/writes go through `src/lib/store.ts` (`listGoals`, `saveGoal`, `deleteGoal`, `listActivities`,
`addActivity`, `resetData`, plus the `useGoals` / `useActivities` hooks). Replace those bodies with API
calls (make them async and have the hooks fetch/cache, or swap in React Query/SWR). Pages never touch
`localStorage` directly. The `Goal` / `Activity` shapes are in `src/types.ts`; the `.env` / Supabase
setup already in this repo is untouched and unused by the UI.

## Where things are

`src/lib/progress.ts` holds the progress math (tests alongside); `src/components/GoalCard.tsx` has the
marked `summit-illustration` placeholder slot.
