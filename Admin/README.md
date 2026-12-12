# Royal Fitness — Admin Panel

Next.js (App Router) admin panel for managing gym members and admins. Runs on
port `3001` so it can sit alongside the member-facing `Frontend` app on `3000`.

## Running it

```bash
npm install
cp .env.local.example .env.local   # then set NEXT_PUBLIC_API_BASE_URL
npm run dev
```

With `NEXT_PUBLIC_USE_SAMPLE_DATA=true` the panel renders bundled sample rows so
you can browse the UI before the API is wired up. Set it to `false` (or remove
it) to hit the real endpoint.

## Connecting the Lambda

The panel calls `GET {NEXT_PUBLIC_API_BASE_URL}/users?role=user` (and
`?role=admin`) and expects a JSON array, or an object wrapping one under
`Items`, `items`, `data` or `users`.

Two files are all you need to touch:

| File | Change it when |
| --- | --- |
| `lib/api/users.js` | The path is not `/users`, or the role filter is passed differently |
| `lib/api/normalizeUser.js` | Attribute names differ from the shape the UI expects |

`normalizeUser.js` is the only place that knows about raw record names.
Columns, sorting, search and CSV export all read the normalized shape, so a
rename there flows everywhere.

Active vs inactive is read from the record's own `status` field (a string
`"active"`/`"inactive"`, or a boolean `isActive`). If neither is present it
falls back to comparing `membershipEndDate` against today.

## Structure

```
app/
  (panel)/            Routes sharing the sidebar + topbar shell
    dashboard/        Coming soon
    members/          role = user, with Active/Inactive tabs
    admins/           role = admin
components/
  layout/             AdminShell, Topbar, Sidebar, Breadcrumb
  users/              UsersView and the table, toolbar, tabs, pagination
    columns.jsx       Every available column; defines sorting + CSV output
  ui/                 Checkbox, IconButton, Spinner
lib/
  api/                client, users, normalizeUser, sampleUsers
  config/             navigation
  hooks/              useUsers, useDataTable, useColumnVisibility
  utils/              format, sort, csv
```

## Notes

- Search, sort and pagination run client-side over the fetched list.
- Column choices are stored per view in `localStorage`.
- The reminder button enables on row selection but has no backend yet; wire
  `handleSendReminder` in `components/users/UsersView.jsx` when it exists.
