-- Atlas D1 schema (SQLite dialect of the FastAPI/Postgres model, 7 tables + audit)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE,
  auth0_sub TEXT UNIQUE,
  display_name TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS arena_comparisons (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id),
  prompt TEXT NOT NULL,
  model_a TEXT, model_b TEXT,
  result TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS stripe_webhook_events (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  payload TEXT NOT NULL,
  processed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS stripe_subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id),
  stripe_customer_id TEXT,
  status TEXT,
  price_id TEXT,
  current_period_end TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS stripe_payments (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id),
  amount INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'usd',
  status TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS payment_checkout_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id),
  price_id TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  url TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS payment_collection_ledger (
  id TEXT PRIMARY KEY,
  session_id TEXT REFERENCES payment_checkout_sessions(id),
  amount INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'usd',
  state TEXT NOT NULL DEFAULT 'pending',
  evidence TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Append-only governance audit ledger (hash-chained)
CREATE TABLE IF NOT EXISTS audit_ledger (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  prev_hash TEXT NOT NULL,
  entry_hash TEXT NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  detail TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Permission registry: deny by default. Only the human admin grants.
CREATE TABLE IF NOT EXISTS permissions (
  id TEXT PRIMARY KEY,
  actor TEXT NOT NULL,
  model TEXT NOT NULL DEFAULT '*',
  task TEXT NOT NULL DEFAULT '*',
  max_calls_per_day INTEGER NOT NULL DEFAULT 100,
  expires_at TEXT,
  revoked_at TEXT,
  granted_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Human approval tokens: single-use, bound to exact action hash.
CREATE TABLE IF NOT EXISTS approvals (
  id TEXT PRIMARY KEY,
  action_hash TEXT NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  approved_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- User accounts: sign-ups like a normal platform. Passwords PBKDF2-hashed,
-- sessions stored as token hashes only.
ALTER TABLE users ADD COLUMN password_hash TEXT;
ALTER TABLE users ADD COLUMN password_salt TEXT;
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS login_attempts (
  email TEXT NOT NULL,
  attempted_at TEXT NOT NULL DEFAULT (datetime('now')),
  success INTEGER NOT NULL DEFAULT 0
);
-- Social core: graph edges, posts, likes, blocks, moderation queue.
-- Inferred from platform architecture research 2026-12-11: chronological
-- fan-out-on-read feed (Mastodon shape) until scale demands fan-out-on-write.
CREATE TABLE IF NOT EXISTS follows (
  follower_id TEXT NOT NULL REFERENCES users(id),
  followee_id TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (follower_id, followee_id)
);
CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  author_id TEXT NOT NULL REFERENCES users(id),
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_posts_author ON posts(author_id, created_at DESC);
CREATE TABLE IF NOT EXISTS likes (
  post_id TEXT NOT NULL REFERENCES posts(id),
  user_id TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (post_id, user_id)
);
CREATE TABLE IF NOT EXISTS blocks (
  blocker_id TEXT NOT NULL REFERENCES users(id),
  blocked_id TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (blocker_id, blocked_id)
);
CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  reporter_id TEXT NOT NULL REFERENCES users(id),
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Labels-not-walls moderation (Bluesky labeler pattern) + SHA-256 exact-match
-- blocklist (Meta HMA / Content ID pattern). Feed filter stage applies labels.
CREATE TABLE IF NOT EXISTS labels (
  id TEXT PRIMARY KEY,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  label TEXT NOT NULL,
  applied_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_labels_target ON labels(target_type, target_id);
CREATE TABLE IF NOT EXISTS hash_blocklist (
  sha256 TEXT PRIMARY KEY,
  reason TEXT,
  added_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Age gate: store only the 13+ flag + date and teen defaults. Never the
-- birth date. Under-13 attempts store nothing.
ALTER TABLE users ADD COLUMN age_verified_13plus INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN age_verified_at TEXT;
ALTER TABLE users ADD COLUMN is_teen INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN profile_private INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN dms_from_strangers INTEGER NOT NULL DEFAULT 1;
ALTER TABLE users ADD COLUMN search_opt_in INTEGER NOT NULL DEFAULT 1;

CREATE TABLE IF NOT EXISTS friends (
  id TEXT PRIMARY KEY, requester_id TEXT NOT NULL, addressee_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', created_at TEXT DEFAULT (datetime('now')),
  UNIQUE(requester_id, addressee_id));
CREATE TABLE IF NOT EXISTS conversations (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT, created_by TEXT,
  created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS conversation_members (
  conversation_id TEXT NOT NULL, user_id TEXT NOT NULL,
  joined_at TEXT DEFAULT (datetime('now')), PRIMARY KEY (conversation_id, user_id));
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY, conversation_id TEXT NOT NULL, sender_id TEXT NOT NULL,
  body TEXT NOT NULL, created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS hangouts (
  id TEXT PRIMARY KEY, host_id TEXT NOT NULL, title TEXT NOT NULL, topic TEXT,
  starts_at TEXT, conversation_id TEXT, created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS creations (
  id TEXT PRIMARY KEY, creator_id TEXT NOT NULL, kind TEXT NOT NULL,
  title TEXT NOT NULL, description TEXT, link_url TEXT, sealed_hash TEXT,
  created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS collaborators (
  id TEXT PRIMARY KEY, creation_id TEXT NOT NULL, user_id TEXT NOT NULL,
  role TEXT, status TEXT NOT NULL DEFAULT 'invited',
  created_at TEXT DEFAULT (datetime('now')), UNIQUE(creation_id, user_id));
CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY, submitter_id TEXT NOT NULL, kind TEXT NOT NULL,
  title TEXT NOT NULL, body TEXT, status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS follow_requests (
  follower_id TEXT NOT NULL, followee_id TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now')), PRIMARY KEY (follower_id, followee_id));
CREATE TABLE IF NOT EXISTS payout_profiles (
  user_id TEXT PRIMARY KEY, stripe_link TEXT, paypal_link TEXT,
  cashapp_tag TEXT, apple_pay_note TEXT, x_pay_handle TEXT,
  metamask_wallet TEXT, updated_at TEXT);
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY, post_id TEXT NOT NULL, author_id TEXT NOT NULL,
  body TEXT NOT NULL, created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL, kind TEXT NOT NULL,
  detail TEXT, read_at TEXT, created_at TEXT DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS connect_accounts (
  user_id TEXT PRIMARY KEY, stripe_account_id TEXT UNIQUE NOT NULL,
  charges_enabled INTEGER NOT NULL DEFAULT 0,
  payouts_enabled INTEGER NOT NULL DEFAULT 0,
  details_submitted INTEGER NOT NULL DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now')), updated_at TEXT);

CREATE TABLE IF NOT EXISTS mesh_missions (
  id TEXT PRIMARY KEY,
  actor TEXT NOT NULL,
  origin TEXT NOT NULL,
  credit TEXT NOT NULL,
  intent TEXT NOT NULL,
  targets TEXT NOT NULL,
  cra_debt INTEGER NOT NULL,
  cra_solvency REAL NOT NULL,
  status TEXT NOT NULL,
  supreme_status TEXT NOT NULL,
  atlas_verdict TEXT,
  supreme_verdict TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Binary-dual signed verdicts (Dec 12, 2026). Live D1 migration:
-- ALTER TABLE mesh_missions ADD COLUMN atlas_verdict TEXT;
-- ALTER TABLE mesh_missions ADD COLUMN supreme_verdict TEXT;

-- Entire-landscape governance (Dec 13, 2026): outside agents, bots, proxies,
-- proxy metrics, integrations, attribution claims. Evidence hashed, never stored.
-- Tables are also created lazily by the Worker (ensureLandscapeTables).
CREATE TABLE IF NOT EXISTS landscape_entities (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, label TEXT NOT NULL,
  origin TEXT, credit TEXT, capability TEXT, status TEXT NOT NULL DEFAULT 'observed',
  risk_score INTEGER NOT NULL DEFAULT 0, seen_count INTEGER NOT NULL DEFAULT 1,
  first_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_seen_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS landscape_signals (
  id TEXT PRIMARY KEY, entity_id TEXT NOT NULL, signal_type TEXT NOT NULL,
  risk_score INTEGER NOT NULL DEFAULT 0, evidence_sha256 TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Maximum monetization (Dec 13, 2026): quote/lead capture for tiers,
-- audits, API packs, OEM/protocol licensing. Created lazily by the Worker.
CREATE TABLE IF NOT EXISTS monetization_leads (
  id TEXT PRIMARY KEY, offer_id TEXT NOT NULL, email TEXT NOT NULL,
  name TEXT, company TEXT, message TEXT, status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Social parity P0 (Dec 13, 2026): media/reels, rich profiles, repost/quote/
-- bookmark, hashtags/mentions, groups, stories, polls, mute/restrict/close
-- friends, TOTP, OAuth identities, realtime typing/read/reactions, Web Push,
-- creator tiers/tips/subscriptions, appeals, RSVPs. The Worker also creates
-- these lazily (ensureSocialTables) and adds columns to users/posts/messages/
-- comments, so live D1 migrates on first request after deploy.
-- Tables: media, reposts, bookmarks, post_hashtags, post_mentions, post_views,
-- post_shares, groups, group_members, stories, story_views, polls,
-- poll_options, poll_votes, mutes, restricts, close_friends, oauth_states,
-- oauth_identities, typing_indicators, message_reads, message_reactions,
-- push_subscriptions, push_queue, creator_tiers, creator_subscriptions, tips,
-- appeals, event_rsvps.

-- Metered execution + creator ownership (Dec 13, 2026). Also created
-- lazily by the Worker (ensureUsageTables) so live D1 migrates on deploy.
-- usage_events: per-actor governed-execution accounting at api_run price,
-- metered_unbilled until credit pack / invoice / Stripe split settles it.
-- usage_counters: daily aggregate audit-rail reads (verify/proof-pack/
-- manifest/self-check), included, no actor identity.
-- monetization_quotes: persisted quotes (30d) with checkout linkage;
-- monetization_leads.quote_id links lead -> quote.
-- creator_controls: creator-owned discoverability/money/collab toggles.
CREATE TABLE IF NOT EXISTS usage_events (
  id TEXT PRIMARY KEY, actor TEXT NOT NULL, offer_id TEXT NOT NULL,
  unit TEXT NOT NULL, quantity INTEGER NOT NULL DEFAULT 1,
  unit_price_cents INTEGER NOT NULL DEFAULT 0,
  amount_cents INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'metered_unbilled',
  idempotency_key TEXT UNIQUE, quote_id TEXT, ref_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS idx_usage_actor ON usage_events(actor, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_usage_offer ON usage_events(offer_id, created_at DESC);
CREATE TABLE IF NOT EXISTS usage_counters (
  day TEXT NOT NULL, offer_id TEXT NOT NULL, actor_kind TEXT NOT NULL,
  n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, offer_id, actor_kind));
CREATE TABLE IF NOT EXISTS monetization_quotes (
  id TEXT PRIMARY KEY, actor TEXT NOT NULL, lines_json TEXT NOT NULL,
  total_cents INTEGER NOT NULL, currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'quoted', idempotency_key TEXT UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')), expires_at TEXT);
ALTER TABLE monetization_leads ADD COLUMN quote_id TEXT;
CREATE TABLE IF NOT EXISTS creator_controls (
  user_id TEXT PRIMARY KEY,
  discoverable INTEGER NOT NULL DEFAULT 1,
  allow_tips INTEGER NOT NULL DEFAULT 1,
  allow_subscriptions INTEGER NOT NULL DEFAULT 1,
  allow_collab_invites INTEGER NOT NULL DEFAULT 1,
  seal_by_default INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')));


-- Outcome evidence (Dec 13, 2026): intended != recorded != verified.
-- SUCCEEDED requires execution_id, authority, and independent
-- postcondition verification with valid === true. Hash-chained.
CREATE TABLE IF NOT EXISTS outcome_evidence (
  id TEXT PRIMARY KEY, operation TEXT NOT NULL, execution_id TEXT,
  status TEXT NOT NULL, stage TEXT, authority TEXT NOT NULL,
  verification_json TEXT, response_sha256 TEXT, failure_reason TEXT,
  evidence_sha256 TEXT NOT NULL, prev_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS idx_outcome_status ON outcome_evidence(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_outcome_execution ON outcome_evidence(execution_id);
CREATE INDEX IF NOT EXISTS idx_outcome_authority ON outcome_evidence(authority, created_at DESC);

CREATE TABLE IF NOT EXISTS outcome_evidence_events (
  id TEXT PRIMARY KEY, outcome_id TEXT NOT NULL, operation TEXT NOT NULL,
  execution_id TEXT, status TEXT NOT NULL, stage TEXT, authority TEXT NOT NULL,
  verification_json TEXT, response_sha256 TEXT, failure_reason TEXT,
  evidence_sha256 TEXT NOT NULL, prev_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS idx_outcome_events_outcome ON outcome_evidence_events(outcome_id, created_at);
