# OpsPulse

OpsPulse is a responsive B2B operations dashboard for monitoring SLA health, critical cases, account risk, queue volume, and analyst capacity.

## Run locally

Node.js 22.13 or newer is required.

```bash
npm install
npm run dev
```

Vite prints the local URL in the terminal. The default is `http://localhost:5173`.

## Checks

```bash
npm run lint
npm test
```

## Included interactions

- global and queue-specific search;
- status, priority, and region filters;
- SLA sorting and bulk selection;
- case detail drawer with timeline and escalation action;
- notifications, toasts, and responsive navigation;
- loading, empty, error, no-results, stale-data, and restricted-action states;
- mobile case list designed for scanning rather than a compressed table.

The application uses local data from `src/mock-data.ts` and does not require a backend.
