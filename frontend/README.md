# ShopSphere Frontend

Next.js + TypeScript + Tailwind CSS v4 frontend for the ShopSphere e-commerce management dashboard.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Validation and confirmation

- Products: trims and validates product name, requires price > 0, requires integer stock >= 0, checks duplicate product names, and validates image uploads.
- Categories & Promotions: rejects blank and duplicate category names / promotion codes; discount must be 1–100.
- Orders: trims customer/product names, validates quantity and price, and checks that a new order date is not in the past. Existing orders can still be edited even when their original order date is in the past.
- Customers: trims fields, validates email and phone format, and rejects duplicate email addresses.
- All delete actions use the shared confirmation modal in `src/components/dialogs/delete-confirmation.tsx`.
- Validation messages appear inline in the corresponding form.

## Structure

Application routes and feature code live under `src/`. Shared UI components live under `src/components/`; feature types and localStorage services live under `src/services/`.

## Scripts

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
```

Data is stored in browser localStorage. Keep the same browser profile when testing persisted records.
