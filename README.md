# SWink

## Quotation API

The Express API is separate from the Vite frontend. Configure MySQL and copy
`.env.example` to `.env`, then apply `server/database/schema.sql` to the
configured database.

Start the API with `npm run dev:api` (watch mode) or `npm run start:api`.
It listens on port `3000` by default. `POST /api/quotations` accepts
`multipart/form-data` with a `cart` field containing a JSON array. Each entry
has `service_type`, `item_details`, and an optional `quantity` (items whose
service does not ask for quantity store `NULL`). Attach one `artwork` file for
each cart item; files are associated with items in array order. JPEG, PNG, PDF,
and PostScript files are accepted up to 300 MB each. Include `name`,
`phoneNumber`, and `address`; `company` and `remark` are optional. The
quotation and all its items are saved in one database transaction. Successful
requests return the new `quotation_id`. Legacy quotation columns are retained
as nullable for existing database compatibility.

## Customer dashboard API

The customer dashboard is the home page (`/`) and is also available at
`/dashboard/products`; quotation history is at
`/dashboard/quotations?customer_id=<id>`. The Sprint 1 quotation form is at
`/request-quotation`. The dashboard uses read-only endpoints:
`GET /api/products`, `GET /api/customer/quotations?customer_id=<id>`, and
`GET /api/customer/quotations/:id?customer_id=<id>`.

These endpoints expect a `products` table with `category`, `product_name`, and
`placeholder_price`, a `customer_id` column on `quotations`, and an `artwork`
table with `artwork_id`, `item_id`, and `artwork_path`. The artwork detail
query joins `artwork.item_id` to `quotation_items.item_id`. These dashboard
structures are not part of the current `server/database/schema.sql`; they
must exist in the database before the dashboard APIs can return data.

The `customer_id` query parameter is only a development placeholder, not
authentication. The existing quotation form does not associate submissions
with a customer ID, so those requests will not appear in customer history
without a separate customer identity integration. Do not use this prototype
customer scoping for production customer data.

## Run locally

1. Start MySQL (XAMPP Control Panel) and apply `server/database/schema.sql` once.
2. Copy `.env.example` to `.env`.
3. Run `npm install` (first time only), then `npm run dev:all`.

`npm run dev:all` starts the API (port 3000) and the website (port 5173) together
and opens the site in your browser. Press Ctrl+C to stop both. You can still start
them separately with `npm run dev:api` and `npm run dev`.
