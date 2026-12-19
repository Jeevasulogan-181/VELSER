# Port 3001: adding and editing products (Google Sheet)

The black & gold site has no admin panel. Its products come from one Google Sheet.

## The sheet
One row per fragrance. The first row holds these headings (any order):

| Heading | Who fills it | What to write |
|---|---|---|
| Name | Client | e.g. CALYREN. Becomes the page address: /product/calyren |
| Price | Client | e.g. 169 or RM 169. Leave empty for "Coming soon" |
| Description | Client | A paragraph or two. A new line inside the cell starts a new paragraph |
| Available | Client | yes = can be ordered. no = shown, but not orderable |
| Photo | Us | The photo's file name, e.g. calyren-card.jpg (file goes in public/images/products/), or an https:// image link |
| Tagline | Client, optional | e.g. A Trace of Joy |
| Size | Client, optional | e.g. 50ml |
| Was price | Client, optional | Shown crossed out, e.g. 189 |

Start the sheet by importing content/products-sheet.csv (File → Import → Upload).

## Connecting it
1. In the sheet: Share → General access → "Anyone with the link" → Viewer.
2. Copy the link into .env.local: `PRODUCTS_SHEET_URL=https://docs.google.com/spreadsheets/d/.../edit`
3. Restart `npm run dev:gold`.

The site re-reads the sheet every 2 minutes (SHEET_REFRESH_SECONDS). If the sheet can't be read,
the site keeps showing the last good copy and retries.

## New product flow
1. The client adds or edits a row.
2. The client sends the product photo to us on WhatsApp.
3. We save the photo in public/images/products/, type its file name in the Photo column, and deploy.
