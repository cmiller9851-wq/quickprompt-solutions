# Storefront setup

The commercial storefront for **QuickPrompt Solutions, LLC** is a static site in [`docs/`](docs/). It has no build step. The repository root already has a different `index.html`; that file is left in place. GitHub Pages should publish the `/docs` folder, not the repository root.

Checkout URLs live only in [`docs/checkout-config.json`](docs/checkout-config.json). The page reads that file and wires each button by plan id:

| Plan id | Offer | Verified Stripe price | Price id |
| --- | --- | --- | --- |
| `convergent_solid` | Convergent Solid, commercial source licence | Set when you create the Payment Link | — |
| `cra_cpc` | CRA-CPC, commercial / enterprise licence | Set when you create the Payment Link | — |
| `atlas_pro_monthly` | Atlas Pro | $19 / month | `price_1UHoyl91rcBNOGHhWlBqbZDt` |
| `atlas_pro_annual` | Atlas Pro | $190 / year | `price_1UHoyl91rcBNOGHhq5eU2Jvn` |
| `atlas_team_monthly` | Atlas Team | $79 / month | `price_1UHoyl91rcBNOGHhOhbAsSbZ` |
| `atlas_team_annual` | Atlas Team | $790 / year | `price_1UHoym91rcBNOGHhvaS0tQsf` |

The Atlas price ids were checked on Stripe account `acct_1SWSFl91rcBNOGHh`. Convergent Solid and CRA-CPC do not have a price id in this file yet.

## Paste the Payment Links

1. In the Stripe Dashboard for that account, create a Payment Link for each price. For the two licences, create the product and price you intend to sell, then create the link.
2. Copy the link. It looks like `https://buy.stripe.com/…`.
3. Open `docs/checkout-config.json` and paste the URL into the matching plan’s `paymentLink` value. Keep the surrounding quotes. Leave the field as `""` for any plan that should stay on email.
4. Commit and push to the branch GitHub Pages publishes.
5. Reload the site. A valid link changes that plan’s button from **Request Access** to **Complete Checkout** and opens the link in a new tab.

The page accepts a payment link only when all of these are true:

- The scheme is `https`
- The host is exactly `buy.stripe.com`
- The path is more than `/`
- The URL has no embedded username or password

An empty string, another host, `http://`, or a `javascript:` URL keeps **Request Access**. That button is a `mailto:` to `cmiller9851@gmail.com` with the plan name in the subject. The address comes from `contactEmail` in the same JSON file.

Put Payment Link URLs in this file. Do not put secret keys, restricted keys, or webhook signing secrets here. The file is public once Pages is on.

## Preview locally

Module scripts and `checkout-config.json` need a web server. Opening the HTML file directly will not load them.

```bash
cd docs
python3 -m http.server 4173
```

Then open `http://127.0.0.1:4173/`.

The checkout rules can be checked without a browser:

```bash
node scripts/storefront-checkout.test.mjs
```

## Enable GitHub Pages

The repository is `cmiller9851-wq/quickprompt-solutions`.

1. Merge the storefront to `main` when you want it published. Pages serves the branch you select.
2. In the repository on GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Choose branch `main` and folder **`/docs`**. Save.

The project URL is `https://cmiller9851-wq.github.io/quickprompt-solutions/`.

Select `/docs` specifically. The folder at the repository root is a different page. `docs/` also contains `docs/quickprompt/`, which stays in the tree and is reachable by its path once Pages is on. The storefront does not link to it.

To look at this branch on Pages before it is merged, point Pages at this branch and `/docs`, then point it back at `main` and `/docs` after the merge.

`docs/.nojekyll` is present so GitHub Pages serves the files as written and does not run Jekyll.

## Point quickprompt.solutions at the storefront

Checked 12 December 2026: `quickprompt.solutions` and `www.quickprompt.solutions` use Cloudflare nameservers (`vida.ns.cloudflare.com`, `hunts.ns.cloudflare.com`). Both names answer from Cloudflare’s proxy addresses, and the apex currently returns a site titled “QuickPrompt Solutions — The Humanity-Run AI”. Changing the apex to GitHub Pages replaces that site. Do this step only when that replacement is intended.

A subdomain such as `licences.quickprompt.solutions` can serve this storefront while the apex stays as it is. In Cloudflare, add a CNAME from that name to `cmiller9851-wq.github.io`. In GitHub Pages, set the custom domain to the same hostname. GitHub writes `docs/CNAME` for you; if you add the file yourself, its only line should be the hostname, with no scheme and no path.

To serve the storefront on the apex:

1. Publish Pages from `/docs` first and confirm the `github.io` URL.
2. In Cloudflare DNS, point `quickprompt.solutions` at GitHub Pages. Cloudflare can use a flattened CNAME to `cmiller9851-wq.github.io`. GitHub’s A records, if you use them instead, are `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`. Remove the records that currently send the apex somewhere else.
3. For certificate provisioning, start with the Cloudflare record set to **DNS only** (grey cloud). After GitHub reports the domain as verified, you can proxy it again if you want, with Cloudflare SSL set to **Full**.
4. In **Settings → Pages**, set the custom domain to `quickprompt.solutions`. Add a `www` CNAME to `cmiller9851-wq.github.io` only if `www` should follow the same site.
5. After the certificate is issued, enable **Enforce HTTPS**.

Until `docs/CNAME` exists, `github.io` stays the public URL and is not redirected at the apex. Add the CNAME when the DNS change is ready, because a CNAME file makes GitHub Pages redirect the `github.io` URL to that hostname.
