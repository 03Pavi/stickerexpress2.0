# StickerApp (stickerapp.eu) — inspection notes for the mobile app

Inspected: 2026-11-27, public pages only, via the in-app browser (read_page / get_page_text).
Scope: what the web shop does and how it is laid out. No checkout, login or account pages were used.

## What the business is

- Online printer of custom stickers, labels, decals, temporary tattoos, UV DTF transfers and heat transfers.
- Factories in Sweden and the US (per the About text). Prices shown in EUR.
- Trust signals on the page: Trustpilot 4.7 from 21,213 reviews, 1–2 day production, free shipping, live proof before print.

## Information architecture (observed)

Top bar: Menu, AI chat (support), Stickers, Labels, Reorder, Quote, Change language or region, Account, Checkout.

Products menu:
- Stickers (any shape) — `/stickers`
- Labels — `/labels`
- Decals — `/custom-decals`
- Tattoos — `/transfer/temporary-tattoo`
- UV DTF — `/stickers/transfer-stickers`
- Heat Transfers — `/transfer/dtf-heat-transfer`
- Samples — `/samples`

Home page order: hero (title, Trustpilot, two CTAs: "Make custom stickers", "All sticker products") → product cards (Sample Packs, Stickers, Sticker Sheets, Labels on Roll) → sample-pack band (€2) → "Customize and create with confidence" → product tiles (Stickers, Sticker Materials, Labels, Label Materials) → 3-step ordering (Upload design → Choose material & shape → Add to cart & checkout) → video → FAQ → blog ("Sticker Academy") → case studies (Porsche, Beaumier, Klin d'oeil, The Creative Pain, Red Halftone, Lumps) → Instagram artists → footer with About.

## The core flow: the sticker configurator (`/custom-stickers`)

This is the screen the mobile app must match first. Controls, in order:

1. Product: Die Cut (default options below)
2. Shape: Contour Cut, Square, Circle, Rounded Corners
3. Material (13+): Vinyl, Holographic, Transparent, Glitter, Mirror, Pixie Dust, Prismatic, Brushed Aluminum, Kraft Paper, Hi-Tack Vinyl, Low-Tack Vinyl, Reflective, Glow In The Dark
4. Finish: Glossy (others referenced in copy, e.g. matte and holographic cracked ice)
5. Size (W×H): 4×4 cm up to 24×24 cm, plus Custom size
6. Quantity tiers with unit-to-total pricing:

| Qty | Price | Discount |
|---|---|---|
| 44 | €29 | — |
| 50 | €31 | −6% |
| 100 | €45 | −32% |
| 200 | €66 | −50% |
| 300 | €83 | −58% |
| 500 | €111 | −66% |
| 600 | €124 | −69% |
| 900 | €158 | −73% |
| 1200 | €189 | −76% |
| Custom quantity | — | — |

7. Upload file (artwork)
8. Then the "wizard" continues to cart (not inspected).

Other screens reached from the site: `/stickers` (product grid + materials + FAQ), `/stickers/materials`, `/labels`, `/labels/materials`, `/samples` (sample pack), `/get-a-quote`, `/reorder`, `/blog`, `/support`, `/endorsements/*`.

## What this means for the mobile app

- The app's centre of gravity is the configurator, not the homepage: shape → material → finish → size → quantity → upload → price.
- Price updates as the user changes quantity; the tiers are the main conversion lever. Show them as a list or slider, not as free input.
- The file upload step is the one place a phone needs a native path: camera roll / files picker, then a proof preview.
- Reorder and account matter for repeat buyers (both are top-bar items).
- Support lives in an AI chat in the top bar; keep it in the app's header too.
- Multi-language/region switch is in the top bar; the app needs at least a region setting from day one (EUR).

## Not verified

- Checkout, cart, login, reorder, and the upload wizard were not opened.
- Pricing shown is the public page as of this visit; it may change.
- The public site's JavaScript bundles were not analysed with the reverse-engineering tools. That is only needed if the app should reuse the site's API; the page content above does not require it.
