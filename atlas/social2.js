// SUPERSEDED FRAGMENT — do not edit/deploy independently.
// These handlers are inlined (and since evolved) in worker.js; nothing
// imports this file. Kept as the original social-expansion source snapshot.
// ---- Social expansion: friends, chat, hangouts, creations, submissions ----
// Teen safety: a teen with dms_from_strangers=0 can only receive DMs from
// friends or mutual follows. Blocks sever everything.

async function isBlockedEither(env, a, b) {
  const row = await env.DB.prepare(
    `SELECT 1 AS x FROM blocks WHERE (blocker_id = ? AND blocked_id = ?)
        OR (blocker_id = ? AND blocked_id = ?)`
  ).bind(a, b, b, a).first();
  return Boolean(row);
}

async function areFriends(env, a, b) {
  const row = await env.DB.prepare(
    `SELECT 1 AS x FROM friends WHERE status = 'accepted' AND
       ((requester_id = ? AND addressee_id = ?) OR (requester_id = ? AND addressee_id = ?))`
  ).bind(a, b, b, a).first();
  return Boolean(row);
}

async function mutualFollow(env, a, b) {
  const row = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM follows WHERE
       (follower_id = ? AND followee_id = ?) OR (follower_id = ? AND followee_id = ?)`
  ).bind(a, b, b, a).first();
  return row && row.n >= 2;
}

async function friendRequest(req, env, addresseeId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (addresseeId === user.id) return json(req, { error: "cannot friend yourself" }, 400);
  const target = await env.DB.prepare("SELECT id FROM users WHERE id = ?")
    .bind(addresseeId).first();
  if (!target) return json(req, { error: "user not found" }, 404);
  if (await isBlockedEither(env, user.id, addresseeId)) {
    return json(req, { error: "not available" }, 403);
  }
  // Reciprocal pending request auto-accepts.
  const reciprocal = await env.DB.prepare(
    `SELECT id FROM friends WHERE requester_id = ? AND addressee_id = ? AND status = 'pending'`
  ).bind(addresseeId, user.id).first();
  if (reciprocal) {
    await env.DB.prepare("UPDATE friends SET status = 'accepted' WHERE id = ?")
      .bind(reciprocal.id).run();
    await audit(env, "user:" + user.id, "social.friend_accepted", "friend=" + addresseeId);
    return json(req, { status: "accepted" });
  }
  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT OR IGNORE INTO friends (id, requester_id, addressee_id, status)
     VALUES (?, ?, ?, 'pending')`
  ).bind(id, user.id, addresseeId).run();
  await audit(env, "user:" + user.id, "social.friend_request", "to=" + addresseeId);
  return json(req, { status: "pending" }, 201);
}

async function friendRespond(req, env, requesterId, accept) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const row = await env.DB.prepare(
    `SELECT id FROM friends WHERE requester_id = ? AND addressee_id = ? AND status = 'pending'`
  ).bind(requesterId, user.id).first();
  if (!row) return json(req, { error: "no pending request" }, 404);
  if (accept) {
    await env.DB.prepare("UPDATE friends SET status = 'accepted' WHERE id = ?")
      .bind(row.id).run();
  } else {
    await env.DB.prepare("DELETE FROM friends WHERE id = ?").bind(row.id).run();
  }
  return json(req, { status: accept ? "accepted" : "declined" });
}

async function friendRemove(req, env, otherId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  await env.DB.prepare(
    `DELETE FROM friends WHERE (requester_id = ? AND addressee_id = ?)
        OR (requester_id = ? AND addressee_id = ?)`
  ).bind(user.id, otherId, otherId, user.id).run();
  return json(req, { status: "removed" });
}

async function friendsList(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const friends = await env.DB.prepare(
    `SELECT u.id, u.display_name FROM friends f JOIN users u
       ON u.id = CASE WHEN f.requester_id = ? THEN f.addressee_id ELSE f.requester_id END
     WHERE f.status = 'accepted' AND (f.requester_id = ? OR f.addressee_id = ?)
     ORDER BY u.display_name`
  ).bind(user.id, user.id, user.id).all();
  const pending = await env.DB.prepare(
    `SELECT u.id, u.display_name FROM friends f JOIN users u ON u.id = f.requester_id
     WHERE f.status = 'pending' AND f.addressee_id = ?`
  ).bind(user.id).all();
  return json(req, { friends: friends.results || [], pending_incoming: pending.results || [] });
}

async function canDm(env, senderId, recipientId) {
  if (await isBlockedEither(env, senderId, recipientId)) return false;
  const recipient = await env.DB.prepare(
    "SELECT is_teen, dms_from_strangers FROM users WHERE id = ?").bind(recipientId).first();
  if (!recipient) return false;
  if (recipient.is_teen && !recipient.dms_from_strangers) {
    return (await areFriends(env, senderId, recipientId)) ||
      (await mutualFollow(env, senderId, recipientId));
  }
  return true;
}

async function createConversation(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  const memberIds = body && Array.isArray(body.member_ids)
    ? [...new Set(body.member_ids.filter((x) => typeof x === "string" && x !== user.id))]
    : [];
  if (memberIds.length === 0 || memberIds.length > 50) {
    return json(req, { error: "member_ids required (1-50)" }, 400);
  }
  for (const mid of memberIds) {
    const target = await env.DB.prepare("SELECT id FROM users WHERE id = ?").bind(mid).first();
    if (!target) return json(req, { error: "member not found" }, 404);
    if (!(await canDm(env, user.id, mid))) {
      return json(req, { error: "this person only accepts messages from friends" }, 403);
    }
  }
  // Reuse an existing 1:1 conversation.
  if (memberIds.length === 1) {
    const existing = await env.DB.prepare(
      `SELECT c.id FROM conversations c
       WHERE c.kind = 'dm'
         AND (SELECT COUNT(*) FROM conversation_members m WHERE m.conversation_id = c.id) = 2
         AND EXISTS (SELECT 1 FROM conversation_members m
                     WHERE m.conversation_id = c.id AND m.user_id = ?)
         AND EXISTS (SELECT 1 FROM conversation_members m
                     WHERE m.conversation_id = c.id AND m.user_id = ?)`
    ).bind(user.id, memberIds[0]).first();
    if (existing) return json(req, { conversation: { id: existing.id, kind: "dm" } });
  }
  const id = crypto.randomUUID();
  const kind = memberIds.length === 1 ? "dm" : "group";
  const title = body.title ? String(body.title).slice(0, 120) : null;
  await env.DB.prepare(
    "INSERT INTO conversations (id, kind, title, created_by) VALUES (?, ?, ?, ?)"
  ).bind(id, kind, title, user.id).run();
  for (const mid of [user.id, ...memberIds]) {
    await env.DB.prepare(
      "INSERT OR IGNORE INTO conversation_members (conversation_id, user_id) VALUES (?, ?)"
    ).bind(id, mid).run();
  }
  await audit(env, "user:" + user.id, "chat.conversation_created", kind + " members=" + (memberIds.length + 1));
  return json(req, { conversation: { id, kind, title } }, 201);
}

async function conversationMember(env, conversationId, userId) {
  const row = await env.DB.prepare(
    "SELECT 1 AS x FROM conversation_members WHERE conversation_id = ? AND user_id = ?"
  ).bind(conversationId, userId).first();
  return Boolean(row);
}

async function listConversations(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const rows = await env.DB.prepare(
    `SELECT c.id, c.kind, c.title, c.created_at,
            (SELECT COUNT(*) FROM conversation_members m WHERE m.conversation_id = c.id) AS member_count,
            (SELECT body FROM messages msg WHERE msg.conversation_id = c.id
              ORDER BY msg.created_at DESC LIMIT 1) AS last_message
     FROM conversations c
     JOIN conversation_members mine ON mine.conversation_id = c.id AND mine.user_id = ?
     ORDER BY c.created_at DESC LIMIT 50`
  ).bind(user.id).all();
  return json(req, { conversations: rows.results || [] });
}

async function sendMessage(req, env, conversationId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (!(await conversationMember(env, conversationId, user.id))) {
    return json(req, { error: "not a member" }, 403);
  }
  const body = await req.json().catch(() => null);
  const text = body && typeof body.body === "string" ? body.body.trim() : "";
  if (!text || text.length > 4000) {
    return json(req, { error: "message body required, 4000 characters max" }, 400);
  }
  const contentHash = await sha256Hex(text);
  const blocked = await env.DB.prepare("SELECT sha256 FROM hash_blocklist WHERE sha256 = ?")
    .bind(contentHash).first();
  if (blocked) return json(req, { error: "content blocked by hash match" }, 403);
  const id = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO messages (id, conversation_id, sender_id, body) VALUES (?, ?, ?, ?)"
  ).bind(id, conversationId, user.id, text).run();
  return json(req, { message: { id, sender_id: user.id, body: text } }, 201);
}

async function listMessages(req, env, conversationId, url) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  if (!(await conversationMember(env, conversationId, user.id))) {
    return json(req, { error: "not a member" }, 403);
  }
  const limit = Math.min(parseInt(url.searchParams.get("limit") || "100", 10) || 100, 200);
  const rows = await env.DB.prepare(
    `SELECT msg.id, msg.sender_id, u.display_name AS sender_name, msg.body, msg.created_at
     FROM messages msg JOIN users u ON u.id = msg.sender_id
     WHERE msg.conversation_id = ? ORDER BY msg.created_at ASC LIMIT ?`
  ).bind(conversationId, limit).all();
  return json(req, { messages: rows.results || [] });
}

// Hangouts: scheduled or live rooms with a topic; joining adds you to its chat.
async function createHangout(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  if (!body || !body.title) return json(req, { error: "title required" }, 400);
  const convId = crypto.randomUUID();
  await env.DB.prepare(
    "INSERT INTO conversations (id, kind, title, created_by) VALUES (?, 'hangout', ?, ?)"
  ).bind(convId, String(body.title).slice(0, 120), user.id).run();
  await env.DB.prepare(
    "INSERT INTO conversation_members (conversation_id, user_id) VALUES (?, ?)"
  ).bind(convId, user.id).run();
  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO hangouts (id, host_id, title, topic, starts_at, conversation_id)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).bind(id, user.id, String(body.title).slice(0, 120),
    body.topic ? String(body.topic).slice(0, 500) : null,
    body.starts_at ? String(body.starts_at).slice(0, 40) : null, convId).run();
  await audit(env, "user:" + user.id, "hangout.created", "hangout=" + id);
  return json(req, { hangout: { id, conversation_id: convId, title: body.title } }, 201);
}

async function listHangouts(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const rows = await env.DB.prepare(
    `SELECT h.id, h.title, h.topic, h.starts_at, h.conversation_id,
            u.display_name AS host_name,
            (SELECT COUNT(*) FROM conversation_members m
              WHERE m.conversation_id = h.conversation_id) AS member_count
     FROM hangouts h JOIN users u ON u.id = h.host_id
     ORDER BY h.created_at DESC LIMIT 50`
  ).all();
  return json(req, { hangouts: rows.results || [] });
}

async function joinHangout(req, env, hangoutId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const hangout = await env.DB.prepare(
    "SELECT conversation_id, host_id FROM hangouts WHERE id = ?").bind(hangoutId).first();
  if (!hangout) return json(req, { error: "hangout not found" }, 404);
  if (await isBlockedEither(env, user.id, hangout.host_id)) {
    return json(req, { error: "not available" }, 403);
  }
  await env.DB.prepare(
    "INSERT OR IGNORE INTO conversation_members (conversation_id, user_id) VALUES (?, ?)"
  ).bind(hangout.conversation_id, user.id).run();
  return json(req, { joined: true, conversation_id: hangout.conversation_id });
}

const CREATION_KINDS = ["music", "podcast", "game", "app", "video", "writing",
  "art", "lesson", "stack", "other"];

async function createCreation(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  if (!body || !CREATION_KINDS.includes(body.kind) || !body.title) {
    return json(req, { error: "kind (" + CREATION_KINDS.join("|") + ") and title required" }, 400);
  }
  const id = crypto.randomUUID();
  const sealedHash = await sha256Hex(user.id + "|" + body.kind + "|" +
    String(body.title) + "|" + (body.description || ""));
  await env.DB.prepare(
    `INSERT INTO creations (id, creator_id, kind, title, description, link_url, sealed_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).bind(id, user.id, body.kind, String(body.title).slice(0, 160),
    body.description ? String(body.description).slice(0, 2000) : null,
    body.link_url && /^https:\/\//.test(body.link_url) ? String(body.link_url).slice(0, 500) : null,
    sealedHash).run();
  await audit(env, "user:" + user.id, "creation.published", body.kind + " id=" + id);
  return json(req, { creation: { id, kind: body.kind, title: body.title,
    sealed_hash: sealedHash, credited_to: user.id } }, 201);
}

async function listCreations(req, env, url) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const kind = url.searchParams.get("kind") || "";
  const rows = kind && CREATION_KINDS.includes(kind)
    ? await env.DB.prepare(
        `SELECT c.id, c.kind, c.title, c.description, c.link_url, c.sealed_hash,
                c.created_at, u.display_name AS creator_name, c.creator_id
         FROM creations c JOIN users u ON u.id = c.creator_id
         WHERE c.kind = ? ORDER BY c.created_at DESC LIMIT 50`).bind(kind).all()
    : await env.DB.prepare(
        `SELECT c.id, c.kind, c.title, c.description, c.link_url, c.sealed_hash,
                c.created_at, u.display_name AS creator_name, c.creator_id
         FROM creations c JOIN users u ON u.id = c.creator_id
         ORDER BY c.created_at DESC LIMIT 50`).all();
  return json(req, { creations: rows.results || [] });
}

// Collaborations: invite others onto a creation; credit stays with everyone.
async function inviteCollaborator(req, env, creationId) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const creation = await env.DB.prepare(
    "SELECT creator_id FROM creations WHERE id = ?").bind(creationId).first();
  if (!creation) return json(req, { error: "creation not found" }, 404);
  if (creation.creator_id !== user.id) {
    return json(req, { error: "only the creator invites collaborators" }, 403);
  }
  const body = await req.json().catch(() => null);
  if (!body || !body.user_id) return json(req, { error: "user_id required" }, 400);
  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT OR IGNORE INTO collaborators (id, creation_id, user_id, role, status)
     VALUES (?, ?, ?, ?, 'invited')`
  ).bind(id, creationId, String(body.user_id),
    body.role ? String(body.role).slice(0, 60) : "collaborator").run();
  await audit(env, "user:" + user.id, "collaboration.invited", "creation=" + creationId);
  return json(req, { invited: true }, 201);
}

async function respondCollaboration(req, env, creationId, accept) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const row = await env.DB.prepare(
    `SELECT id FROM collaborators WHERE creation_id = ? AND user_id = ? AND status = 'invited'`
  ).bind(creationId, user.id).first();
  if (!row) return json(req, { error: "no pending invitation" }, 404);
  await env.DB.prepare("UPDATE collaborators SET status = ? WHERE id = ?")
    .bind(accept ? "accepted" : "declined", row.id).run();
  return json(req, { status: accept ? "accepted" : "declined" });
}

// Creator submissions + suggestions: contributor content queue, human-reviewed.
async function createSubmission(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const body = await req.json().catch(() => null);
  const kinds = ["content", "suggestion", "feature", "lesson", "event"];
  if (!body || !kinds.includes(body.kind) || !body.title) {
    return json(req, { error: "kind (" + kinds.join("|") + ") and title required" }, 400);
  }
  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO submissions (id, submitter_id, kind, title, body, status)
     VALUES (?, ?, ?, ?, ?, 'open')`
  ).bind(id, user.id, body.kind, String(body.title).slice(0, 160),
    body.body ? String(body.body).slice(0, 4000) : null).run();
  await audit(env, "user:" + user.id, "submission.created", body.kind + " id=" + id);
  return json(req, { submission: { id, status: "open" } }, 201);
}

async function listSubmissions(req, env) {
  const user = await requireUser(req, env);
  if (!user) return json(req, { error: "unauthorized" }, 401);
  const rows = await env.DB.prepare(
    `SELECT s.id, s.kind, s.title, s.body, s.status, s.created_at,
            u.display_name AS submitter_name
     FROM submissions s JOIN users u ON u.id = s.submitter_id
     WHERE s.status = 'open' ORDER BY s.created_at DESC LIMIT 50`
  ).all();
  return json(req, { submissions: rows.results || [] });
}

async function adminReviewSubmission(req, env, submissionId) {
  const admin = authenticateAdmin(req, env);
  if (!admin.ok) return json(req, { error: admin.message }, admin.status);
  const body = await req.json().catch(() => null);
  if (!body || !["accepted", "declined", "featured"].includes(body.status)) {
    return json(req, { error: "status (accepted|declined|featured) required" }, 400);
  }
  await env.DB.prepare("UPDATE submissions SET status = ? WHERE id = ?")
    .bind(body.status, submissionId).run();
  await audit(env, "human-admin", "submission.reviewed", submissionId + " " + body.status);
  return json(req, { id: submissionId, status: body.status });
}
