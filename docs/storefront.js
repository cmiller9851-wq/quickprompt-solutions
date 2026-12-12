/**
 * Checkout wiring for the QuickPrompt Solutions storefront.
 * A plan opens Stripe Checkout only when paymentLink is an https://buy.stripe.com/ URL.
 * Every other value stays on the email inquiry.
 */

const FALLBACK_EMAIL = "cmiller9851@gmail.com";
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export function isPlainEmail(value) {
  return typeof value === "string" && EMAIL_RE.test(value.trim());
}

export function sanitizeSubject(value) {
  const raw = typeof value === "string" ? value : "";
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]+/g, " ")
    .replace(/%0a|%0d/gi, " ")
    .trim();
  return (cleaned || "Licence inquiry").slice(0, 180);
}

export function isBuyStripeUrl(value) {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  let url;
  try {
    url = new URL(trimmed);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  if (url.username || url.password) return false;
  if (url.hostname !== "buy.stripe.com") return false;
  const path = url.pathname.replace(/\/+$/, "");
  return path.length > 1;
}

export function resolveCheckout({ paymentLink, email, subject }) {
  const to = isPlainEmail(email) ? email.trim() : FALLBACK_EMAIL;
  const cleanSubject = sanitizeSubject(subject);
  if (isBuyStripeUrl(paymentLink)) {
    return {
      mode: "stripe",
      href: paymentLink.trim(),
      label: "Complete Checkout",
      external: true,
      note: "Opens Stripe Checkout in a new tab.",
    };
  }
  return {
    mode: "inquiry",
    href: `mailto:${to}?subject=${encodeURIComponent(cleanSubject)}`,
    label: "Request Access",
    external: false,
    note: "Opens an email to QuickPrompt Solutions, LLC.",
  };
}

function planSubject(plan, anchor) {
  if (plan && typeof plan.inquirySubject === "string" && plan.inquirySubject.trim()) {
    return plan.inquirySubject;
  }
  return anchor.getAttribute("data-subject") || "Licence inquiry";
}

export function applyCheckout(doc, config) {
  const plans = config && config.plans && typeof config.plans === "object" ? config.plans : {};
  const email = config && config.contactEmail;
  const resolvedEmail = isPlainEmail(email) ? email.trim() : FALLBACK_EMAIL;

  doc.querySelectorAll("[data-contact-email]").forEach((node) => {
    if (!node.hasAttribute("data-email-href-only")) node.textContent = resolvedEmail;
    if (node.tagName === "A") node.href = `mailto:${resolvedEmail}`;
  });

  doc.querySelectorAll("a[data-plan]").forEach((anchor) => {
    const planId = anchor.getAttribute("data-plan");
    const plan = plans[planId] || {};
    const result = resolveCheckout({
      paymentLink: plan.paymentLink,
      email: resolvedEmail,
      subject: planSubject(plan, anchor),
    });
    anchor.href = result.href;
    const label = anchor.querySelector(".btn-label");
    if (label) label.textContent = result.label;
    const tab = anchor.querySelector(".new-tab");
    if (result.external) {
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      if (tab) {
        tab.hidden = false;
        tab.textContent = " (opens in a new tab)";
      }
    } else {
      anchor.removeAttribute("target");
      anchor.removeAttribute("rel");
      if (tab) {
        tab.hidden = true;
        tab.textContent = "";
      }
    }
    const noteId = anchor.getAttribute("aria-describedby");
    const note = noteId ? doc.getElementById(noteId) : null;
    if (note) note.textContent = result.note;
    anchor.dataset.checkoutMode = result.mode;
  });
}

function setupTheme(doc) {
  const button = doc.querySelector("[data-theme-toggle]");
  if (!button) return;
  const applyLabel = () => {
    const theme = doc.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = theme === "light" ? "dark" : "light";
    button.setAttribute("aria-label", `Switch to ${next} theme`);
  };
  applyLabel();
  button.addEventListener("click", () => {
    const current = doc.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = current === "light" ? "dark" : "light";
    doc.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("qps-theme", next);
    } catch {
      /* Private browsing can reject storage. The toggle still applies for this view. */
    }
    applyLabel();
  });
}

function setupNav(doc) {
  const toggle = doc.querySelector("[data-nav-toggle]");
  const nav = doc.querySelector("[data-nav]");
  if (!toggle || !nav) return;
  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.textContent = open ? "Close" : "Menu";
  };
  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });
  doc.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
}

export async function loadCheckoutConfig(doc, fetchImpl = globalThis.fetch) {
  const status = doc.getElementById("checkout-status");
  try {
    const configUrl = new URL("checkout-config.json", import.meta.url);
    const response = await fetchImpl(configUrl, { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const config = await response.json();
    applyCheckout(doc, config);
    if (status) status.textContent = "";
    return config;
  } catch {
    if (status) {
      status.textContent =
        "Checkout configuration did not load. Email inquiry is still available.";
    }
    return null;
  }
}

export function initStorefront(doc = document) {
  setupTheme(doc);
  setupNav(doc);
  return loadCheckoutConfig(doc);
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      initStorefront(document);
    });
  } else {
    initStorefront(document);
  }
}
