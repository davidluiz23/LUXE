# ALKEBULAN search cleanup — 2026-11-02

Local implementation. No deployment, Search Console changes, indexing request or live removal has been performed.

`scripts/atelier/seo.cjs` exports `applySeo(frontend)` for the final stage of the presentation build. It provides one metadata policy for all 24 HTML pages. The origin remains the repository's existing `https://alkebulan.boutique`; this is not a fresh verification of domain ownership or hosting.

| Pages | Search policy |
| --- | --- |
| Home, collection, heritage, contact | Indexable, self-canonical, included in the four-URL sitemap |
| Published product URLs | Existing catalog-driven metadata, canonical and Product JSON-LD retained; no guessed IDs in sitemap |
| Empty product route, invalid product after a successful catalog load, unpublished design preview | Rendered noindex; valid products remain eligible |
| Men and women edits | Noindex, follow; omitted from sitemap. Their filters include unisex and category-specific products, so they are not falsely declared equivalent to the entire shop |
| Journal | Noindex while it lacks substantial published editorial content |
| FAQ, shipping, returns | Indexable, self-canonical, accessible through customer care; omitted from the primary sitemap |
| Privacy, terms | Noindex, follow; still accessible through the footer |
| Bag, checkout, wishlist, account, sign-in/sign-up, verification, password reset, admin, 404 | Noindex, follow |
| Collection internal search (`?q=`) | Rendered noindex; normal filter variants canonicalize to the collection |

All routes remain crawlable in robots.txt so crawlers can read the noindex directives. These directives do not provide access control; existing authentication remains responsible for private data. The sitemap omits stale modification dates, unsupported priorities and the unparameterized product template.

Titles, descriptions and social metadata use specific descriptions of the actual store. Keyword tags and unsupported claims such as organic fabrics, bespoke tailoring or handcrafted production have been removed from metadata. The homepage has minimal Organization and WebSite structured data containing the existing brand name, origin and local logo. No invented location, contact details, ratings, endorsements or commercial promises are added. Indexable content pages use the corresponding WebPage type. Product metadata IDs remain intact for `js/product.js`.

## Product indexing limitation

The storefront loads published inventory in the browser. Product-specific descriptions, canonical URLs, prices and Product structured data still require the live catalog and JavaScript. The initial product HTML must not contain a blanket noindex because that could stop Google from rendering valid product details. A small head script excludes the empty route; after a successful catalog load it excludes a route with no published Product schema. Temporary catalog outages do not trigger noindex. Reliable HTML product rendering and a catalog-generated sitemap are useful next steps once the hosting/catalog delivery path is in scope. No product URLs or stock/prices are invented here.

## After deployment

1. Confirm the live canonical host and ensure alternate hosts/homepage aliases redirect consistently. Check real HTTP 404 responses for missing pages.
2. Verify the domain in the client's Google Search Console and Bing Webmaster Tools; submit the live sitemap. Inspect the homepage, collection, a valid product and a utility page to confirm the rendered directives.
3. If unwanted URLs are already indexed and urgent removal is necessary, use Search Console's removal tool in addition to the persistent noindex policy. Removal requires an authorized connected account; local edits alone do not remove existing results.
4. Track branded and relevant product queries, crawl/index coverage, product-rich-result errors and real-user performance. Titles and technical cleanup improve eligibility and clarity; they cannot guarantee rankings or that every search will show the store.
5. Expand discovery with useful published product details, original editorial content and genuine links to the store. Restore Journal indexing only when substantive content is published; revisit category indexing when the edits have distinct inventory and landing-page value.

## Official implementation references

- [Google: noindex must remain crawlable](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
- [Google: include preferred canonical URLs in the sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google: canonicalization and duplicate URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Google: JavaScript indexing and initial noindex](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Google: Organization structured data](https://developers.google.com/search/docs/appearance/structured-data/organization)
- [Google: SEO starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)

Verified against copies of all 24 HTML pages: one title, description, robots directive and canonical per page; correct index policy; parseable JSON-LD; preserved product metadata IDs; repeat-build tag counts; a four-URL sitemap; and crawlable noindex routes. Nine behavior cases cover bare/invalid/published/missing products, unpublished previews, a temporary catalog outage and search/filter queries. Evidence: `D:/ALKEBULAN-redesign-reference/seo-validation.json`. Final browser checks and the parent build verify the generated storefront; these local checks do not prove live indexing.
