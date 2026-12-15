# Pennant

Pennant is a free storefront theme for **Wave**, the Swell storefront app with a visual editor and an AI agent. It is a type-led theme for creators and small studios selling things people download or join: templates, presets, ebooks, fonts, music and memberships. Big headlines and a monospace for the facts do the work, and a product without a photo becomes a cover set in its own name, so the store looks finished before it has a single mockup.

![Pennant on a desktop screen](assets/preview.png)

- Listing copy (the Swell Theme Store page): [`DESCRIPTION.md`](DESCRIPTION.md)
- The installable theme app: [`app/`](app)

## Using it

1. Install Pennant from the Swell Theme Store. It is free, and it installs the **Digital Downloads** app with it.
2. Customize it in the Wave editor: click any section or line of text to change it, set fonts, colors, spacing and Pennant's own settings in the Theme tab, or ask the AI agent for a change in plain words.
3. Publish when it's ready. Until then every change stays a draft.

Pennant reads the store's own Swell data (products with their variants, subscription plans, bundle items, cross-sells, up-sells and attributes; categories, content pages, menus and store details), so set those up in the Swell dashboard first. Shoppers check out on Swell's hosted checkout.

## Digital Downloads

Pennant requires the [Digital Downloads](https://github.com/swellstores/digital-downloads-app) app (`digital_downloads`, 2.0.2 or later). Digital Downloads delivers the files, links and license keys shoppers buy: by email, on each order's private downloads page and in their account. Pennant itself never links to a purchased file; its account page holds the app's Your downloads block, so signed-in buyers find everything they bought there.

License tiers, memberships, bundles and preview files are Swell's own variants, subscription plans, bundle items and product attributes, so Pennant shows them with or without the app.

## What's inside

Pennant is built for digital goods: its previews, license tiers, memberships and bundles read Swell's own products, variants and plans. Its own sections:

- `creator_hero`: the home page opening, set in type: a large headline with a marked phrase, two links and the creator's portrait, name and role, beside the store's products fanned out as covers
- `product_shelf`: products as cards: the photo or a type cover, a line of attribute values such as the format, the price ("Free" at zero, "From" for products with choices), badges, a reviews app's rating and quick add; on category and search pages, the count, folded filters, sort and pages, and on search the search box
- `collection_index`: categories as a numbered index of large names with small photos, or as tiles; also the categories page
- `bundle_offer`: a bundle: its products fanned out as covers, what's in it, its price and saving, what the chosen products cost bought separately, and a button that adds it
- `membership_plans`: a subscription product's plans as cards: the price and period, the monthly cost of longer plans, the saving, a Best value mark and a free trial, beside the perks every plan includes
- `creator_profile`: the person behind the store: a portrait, name and role, a bio (typed, or from a content page), the store's social links, and the merchant's own links and facts
- `quote_wall`: customers' quotes as a wall of cards in columns
- `product_showcase`: the product page: previews (a large image with thumbnails, a strip of pages to swipe, or a grid) beside the buy box
- `license_compare`: license tiers side by side as cards or a table: each tier's price from Swell and its button, and the merchant's terms as ticks, dashes or words; on the Licenses page, the tiers' names without prices
- `media_preview`: audio, video and PDF samples from the product's attributes: a track list, video players with the product's photo as their poster, and "Read a sample" links; nothing loads until the shopper presses play
- `whats_included`: the product's facts as tiles (format, file size, pages, software, version, length and more) from its attributes, then the merchant's list of what every product includes
- `before_after`: pairs of the product's own photos side by side, labeled before and after
- `collection_masthead`: a category page's opening, set in type: its name very large, the product count, its description, subcategories and photo
- `creator_newsletter`: the email sign-up band: a large headline, the perks subscribers get, an optional freebie cover and the form
- `assurance_strip`: buying reassurance: the merchant's promises, then secure checkout with the logos of the store's payment methods, the refund policy and how to get support

The product showcase's buy box is a column of blocks the merchant can reorder, hide and add to. Pennant's own blocks (`theme/blocks/`) are chips of the product's formats and software, purchase options, add-ons (the product's cross-sells as tick boxes), the quantity box, the delivery and checkout promise with a link to the license comparison, Pairs with (the product's up-sells with one-click add) and bundle items.

Its own templates are home, product, collection, categories, search, account and password, plus Membership and Presets and actions product templates and About and Licenses page layouts; its own Header group holds the announcement bar and header, and its Footer group the newsletter band, the promises strip and the footer, so both run on every page. Its theme settings (`theme/config/settings_content.json`) cover: the product cards' second photo on hover, badges, "From" prices, quick add and star rating; the name of the product option that holds license tiers (License by default); the quantity box (off by default); a sticky header; what happens after adding to the cart; Powered by Swell. Its colors (ink on an off-white ground, with an orange highlight), its fonts (Space Grotesk for headings, Inter for text and JetBrains Mono for the facts) and style choices are in `theme/config/settings.json`.

Pennant sends no JavaScript of its own: every control is a link or a plain form.

## How it's built

Pennant is built on Swell's shared theme core, like every Wave theme. The core provides the sections every theme has (header, footer, cart, account, search, blog, policies and the rest) and Store text, and every theme must show a Header and a Footer group on every page; Pennant adds its own sections, templates, settings and design over it. `app/` is the assembled theme, built from the core and the files here; change Pennant's own files and rebuild it, never edit `app/` by hand. [`AGENTS.md`](AGENTS.md) has the build commands and how releases work.

How a section is written, the repository layout and how a theme is assembled are the same for every theme on the core: see the README of [Tide](https://github.com/swellstores/wave-tide-theme), Swell's first free theme.

## License

Pennant is open source under the MIT license (`LICENSE`).
