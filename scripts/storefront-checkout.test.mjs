import assert from "node:assert/strict";
import fs from "node:fs";
import {
  isBuyStripeUrl,
  isPlainEmail,
  resolveCheckout,
  sanitizeSubject,
} from "../docs/storefront.js";

const root = new URL("../", import.meta.url);
const config = JSON.parse(fs.readFileSync(new URL("docs/checkout-config.json", root), "utf8"));
const html = fs.readFileSync(new URL("docs/index.html", root), "utf8");
const css = fs.readFileSync(new URL("docs/styles.css", root), "utf8");
const setup = fs.readFileSync(new URL("STOREFRONT_SETUP.md", root), "utf8");

const planIds = [
  "convergent_solid",
  "cra_cpc",
  "atlas_pro_monthly",
  "atlas_pro_annual",
  "atlas_team_monthly",
  "atlas_team_annual",
];

for (const id of planIds) {
  assert.ok(config.plans[id], `missing plan ${id}`);
  assert.equal(config.plans[id].paymentLink, "");
  assert.match(html, new RegExp(`data-plan="${id}"`));
}

assert.equal(config.contactEmail, "cmiller9851@gmail.com");
assert.equal(config.stripeAccount, "acct_1SWSFl91rcBNOGHh");
assert.equal(config.plans.atlas_pro_monthly.priceId, "price_1UHoyl91rcBNOGHhWlBqbZDt");
assert.equal(config.plans.atlas_pro_monthly.amount, "19.00");
assert.equal(config.plans.atlas_pro_annual.priceId, "price_1UHoyl91rcBNOGHhq5eU2Jvn");
assert.equal(config.plans.atlas_pro_annual.amount, "190.00");
assert.equal(config.plans.atlas_team_monthly.priceId, "price_1UHoyl91rcBNOGHhOhbAsSbZ");
assert.equal(config.plans.atlas_team_monthly.amount, "79.00");
assert.equal(config.plans.atlas_team_annual.priceId, "price_1UHoym91rcBNOGHhvaS0tQsf");
assert.equal(config.plans.atlas_team_annual.amount, "790.00");

assert.match(html, /85\/85 determinism and negative tests/);
assert.match(html, /aos<\/code> 2\.0\.4 WASM runtime/);
assert.match(html, /3× fresh-instance replays with byte-identical responses and hashes/);
assert.match(html, /18\/18 automated tests passing on <code>main<\/code>/);
assert.match(html, /https:\/\/github\.com\/cmiller9851-wq\/REDA-Corporate/);
assert.match(html, /The truth sits in the gap between what a model sounds like and what actually happens when code runs\./);

for (const surface of [html, css, setup]) {
  assert.doesNotMatch(surface, /Cory|Neuralink|buyout|sk_live|sk_test|whsec_/);
}

assert.equal(isBuyStripeUrl(""), false);
assert.equal(isBuyStripeUrl("   "), false);
assert.equal(isBuyStripeUrl("https://buy.stripe.com"), false);
assert.equal(isBuyStripeUrl("https://buy.stripe.com/"), false);
assert.equal(isBuyStripeUrl("http://buy.stripe.com/test_abc"), false);
assert.equal(isBuyStripeUrl("https://buy.stripe.com.evil.example/abc"), false);
assert.equal(isBuyStripeUrl("https://evil.example/buy.stripe.com/abc"), false);
assert.equal(isBuyStripeUrl("https://checkout.stripe.com/c/pay_abc"), false);
assert.equal(isBuyStripeUrl("javascript:alert(1)"), false);
assert.equal(isBuyStripeUrl("https://user:pass@buy.stripe.com/abc"), false);
assert.equal(isBuyStripeUrl("https://buy.stripe.com/abc extra"), false);
assert.equal(isBuyStripeUrl(null), false);
assert.equal(isBuyStripeUrl("https://buy.stripe.com/test_abc"), true);
assert.equal(isBuyStripeUrl("  https://BUY.STRIPE.COM/live_abc?prefilled_promo=x  "), true);

const inquiry = resolveCheckout({
  paymentLink: "",
  email: config.contactEmail,
  subject: "Convergent Solid commercial source licence",
});
assert.equal(inquiry.mode, "inquiry");
assert.equal(inquiry.label, "Request Access");
assert.equal(inquiry.external, false);
assert.equal(
  inquiry.href,
  "mailto:cmiller9851@gmail.com?subject=Convergent%20Solid%20commercial%20source%20licence",
);

const stripe = resolveCheckout({
  paymentLink: "https://buy.stripe.com/test_123",
  email: "not-an-email",
  subject: "ignored",
});
assert.equal(stripe.mode, "stripe");
assert.equal(stripe.label, "Complete Checkout");
assert.equal(stripe.external, true);
assert.equal(stripe.href, "https://buy.stripe.com/test_123");

const injected = resolveCheckout({
  paymentLink: "https://checkout.stripe.com/c/pay_abc",
  email: "attacker@example.com\r\nBcc: x@y.z",
  subject: "Hello\r\nBcc: x@y.z",
});
assert.equal(injected.mode, "inquiry");
assert.equal(injected.href.startsWith("mailto:cmiller9851@gmail.com?subject="), true);
assert.equal(/[\r\n]|%0a|%0d/i.test(injected.href), false);
assert.equal(sanitizeSubject("Hello\nthere"), "Hello there");
assert.equal(isPlainEmail("cmiller9851@gmail.com"), true);
assert.equal(isPlainEmail("a@b.com?bcc=x"), false);

console.log("storefront checkout checks passed");
