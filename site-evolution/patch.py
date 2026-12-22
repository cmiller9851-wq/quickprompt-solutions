import pathlib
p=pathlib.Path.home()/"workspace/production/site-evolution-2026-12-22/worker.patched.js"
s=p.read_text()
AUDIT="https://buy.stripe.com/7sY3cp3yP4d0aNW0wE8IU0W"
def schema(name,desc,url):
 return f'<script type="application/ld+json">{{"@context":"https://schema.org","@type":"Service","name":"{name}","description":"{desc}","url":"https://quickprompt.solutions{url}","provider":{{"@type":"Organization","name":"QuickPrompt Solutions","url":"https://quickprompt.solutions"}},"offers":{{"@type":"Offer","price":"999","priceCurrency":"USD","url":"{AUDIT}"}}}}</script>'
ladder=f'''<div class="card"><span class="tag">Start here</span><h2>Free check &rarr; plans &rarr; $999 audit</h2><ol><li><strong>Free 3-line check:</strong> Authority / Provenance / Finality on one artifact.</li><li><strong>Creator Pro $19/mo ($190/yr) or Team $79/mo ($790/yr):</strong> <a href="/plans">plans</a>.</li><li><strong>Fail-Closed Gate Audit QP-FCGA-999:</strong> $999 fixed, 48h, one target. <a class="btn" href="{AUDIT}">Start audit</a></li></ol></div>'''
pages={
"STRIPE_WEBHOOK_BODY":("Stripe Webhook Audit","Duplicate invoices? Credits before payment settled? Webhook 500s and retries?","/stripe-webhook-audit","One webhook/billing flow checked for signature verification, event-id idempotency in the same transaction, fast 200, and settlement-gated entitlement. ALLOW/BLOCKED, SHA-256 proof chain, exact remediation."),
"AI_RELIABILITY_BODY":("AI Agent Reliability Check","Your agent acted. Can you prove who authorized it?","/ai-agent-reliability-check","One agent flow checked at the action boundary: authority, provenance hash chain, external finality. Fail-closed disposition and minimal fix, 48 hours."),
"PR_REVIEW_BODY":("Fail-Closed PR Review","Merged is not verified.","/fail-closed-pr-review","One GitHub PR/repo reviewed for fail-open booleans, auth gaps, idempotency and settlement holes before merge. ALLOW/BLOCKED with proof chain."),
}
insert=""
for const,(name,hook,url,desc) in pages.items():
 insert+=f'const {const} = MONETIZE_STYLE + `{schema(name,desc,url)}<p class="tag">{name}</p><h1>{hook}</h1><p class="lead">{desc}</p>{ladder}<div class="card"><h2>Intake</h2><p>Checkout collects target_type, target_url_or_id, artifact_sha256. 48h starts on intake receipt. No open-ended consulting.</p><p><a href="/audits">All audits</a> &middot; <a href="/stripe-webhook-audit">Stripe webhook audit</a> &middot; <a href="/ai-agent-reliability-check">AI reliability</a> &middot; <a href="/fail-closed-pr-review">PR review</a> &middot; <a href="/plans">Plans</a> &middot; <a href="/store">Store</a></p></div>`;\n'
assert "const AUDITS_BODY" in s and "STRIPE_WEBHOOK_BODY" not in s
s=s.replace("const AUDITS_BODY",insert+"const AUDITS_BODY",1)
routes='''else if (path === "/stripe-webhook-audit") res = page({title: "Stripe Webhook Audit — QuickPrompt Solutions", desc: "Duplicate invoices, webhook retries, credits before settlement: one billing flow, $999 fixed, 48h, ALLOW/BLOCKED proof chain.", body: STRIPE_WEBHOOK_BODY});
else if (path === "/ai-agent-reliability-check") res = page({title: "AI Agent Reliability Check — QuickPrompt Solutions", desc: "Fail-closed agent boundary audit: authority, provenance, external finality. $999 fixed, 48h, one target.", body: AI_RELIABILITY_BODY});
else if (path === "/fail-closed-pr-review") res = page({title: "Fail-Closed PR Review — QuickPrompt Solutions", desc: "One PR/repo gate review for fail-open auth, boolean and idempotency holes. $999 fixed, 48h.", body: PR_REVIEW_BODY});
'''
anchor='else if (path === "/audits")'
assert anchor in s
s=s.replace(anchor,routes+anchor,1)
for u in ["/stripe-webhook-audit","/ai-agent-reliability-check","/fail-closed-pr-review"]:
 s=s.replace("<url><loc>https://quickprompt.solutions/audits</loc>",f"<url><loc>https://quickprompt.solutions{u}</loc><lastmod>2026-12-22</lastmod></url>\n<url><loc>https://quickprompt.solutions/audits</loc>",1)
p.write_text(s)
print("patched",len(s))
