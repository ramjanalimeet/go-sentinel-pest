// Booking API. Needs the D1 binding DB and the secret DASHBOARD_PASSWORD.
const PLANS = ["Not sure", "Essentials", "Shield 365", "Total Defense", "Yard Defense", "Strike Response", "Commercial Shield", "Commercial Strike", "Outdoor Defense"];
const TIMES = ["Any time", "Morning", "Afternoon"], STATUSES = ["New", "Contacted", "Scheduled", "Completed", "Cancelled"];
const COOKIE = "__Host-sentinel", DAYS = 7, enc = new TextEncoder();

const json = (data, status = 200, headers = {}) => Response.json(data, {status, headers: {"Cache-Control": "no-store", ...headers}});
const fail = (status, error) => json({error}, status);
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const sign = async (secret, text) => {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), {name: "HMAC", hash: "SHA-256"}, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(text)));
};
const same = (a, b) => { a = enc.encode(a); b = enc.encode(b); return a.byteLength === b.byteLength && crypto.subtle.timingSafeEqual(a, b); };
const cookie = (value, age) => ({"Set-Cookie": `${COOKIE}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`});

const loggedIn = async (request, secret) => {
  const m = new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([0-9a-f]{64})(?:;|$)`).exec(request.headers.get("Cookie") || "");
  return !!m && +m[1] > Date.now() && same(m[2], await sign(secret, "session " + m[1]));
};

// Records an attempt and says whether this visitor has made too many. Addresses are stored hashed.
const tooMany = async (request, env, kind, max, minutes) => {
  let ip = request.headers.get("CF-Connecting-IP") || "local";
  if (ip.includes(":")) ip = ip.split(":").slice(0, 4).join(":");
  const who = (await sign(env.DASHBOARD_PASSWORD, "ip " + ip)).slice(0, 24), now = Date.now();
  const r = await env.DB.batch([
    env.DB.prepare("DELETE FROM hits WHERE at < ?").bind(now - 864e5),
    env.DB.prepare("INSERT INTO hits (kind, who, at) VALUES (?, ?, ?)").bind(kind, who, now),
    env.DB.prepare("SELECT COUNT(*) n FROM hits WHERE kind = ? AND who = ? AND at > ?").bind(kind, who, now - minutes * 6e4)
  ]);
  return {over: r[2].results[0].n > max, clear: () => env.DB.prepare("DELETE FROM hits WHERE kind = ? AND who = ?").bind(kind, who).run()};
};

const body = async request => {
  const t = await request.text();
  if (t.length > 20000) return null;
  try { const d = JSON.parse(t); return d && typeof d === "object" && !Array.isArray(d) ? d : null; } catch { return null; }
};

// Checks the details of a booking. Gives back {b} or {error}.
const check = d => {
  const no = error => ({error});
  const s = (k, max) => typeof d[k] === "string" ? d[k].trim().slice(0, max) : "";
  const b = {name: s("name", 200), phone: s("phone", 40), email: s("email", 200), zip: s("zip", 10), plan: s("plan", 40) || "Not sure", pest: s("pest", 60), date: s("date", 10), time: s("time", 20), comments: s("comments", 2000)};
  if (!b.name) return no("Please enter a name.");
  if (!/^[0-9+()\-. ]+$/.test(b.phone) || b.phone.replace(/\D/g, "").length < 10) return no("Please enter a phone number with area code.");
  if (!/^\d{5}$/.test(b.zip)) return no("Please enter a 5-digit ZIP code.");
  if (b.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) return no("Please check the email address.");
  if (!PLANS.includes(b.plan)) return no("Please choose a service.");
  if (b.date && (!/^\d{4}-\d\d-\d\d$/.test(b.date) || isNaN(Date.parse(b.date)))) return no("Please check the date.");
  if (b.time && !TIMES.includes(b.time)) return no("Please choose a time of day.");
  b.founding = d.founding === "yes" && ["Shield 365", "Total Defense"].includes(b.plan) ? 1 : 0;
  return {b};
};
const insert = async (env, b, status) => {
  const now = Date.now();
  return env.DB.prepare("INSERT INTO bookings (created_at, updated_at, status, name, phone, email, zip, plan, pest, founding, preferred_date, preferred_time, comments) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *")
    .bind(now, now, status, b.name, b.phone, b.email, b.zip, b.plan, b.pest, b.founding, b.date, b.time, b.comments).first();
};

const create = async (request, env) => {
  const d = await body(request);
  if (!d) return fail(400, "That request couldn't be read.");
  if (d._gotcha) return json({ok: true});
  const {b, error} = check(d);
  if (error) return fail(400, error);
  if (d.consent !== "yes") return fail(400, "Please tick the box so we can contact you.");
  if ((await tooMany(request, env, "booking", 8, 10)).over) return fail(429, "Too many requests. Please wait a few minutes or call us.");
  const r = await insert(env, b, "New");
  return json({ok: true, id: r.id}, 201);
};

// A booking the team types in, for example after a phone call
const add = async (request, env) => {
  const d = await body(request), {b, error} = check(d || {});
  if (error) return fail(400, error);
  return json({booking: await insert(env, b, STATUSES.includes(d.status) ? d.status : "New")}, 201);
};

const login = async (request, env) => {
  const d = await body(request), limit = await tooMany(request, env, "login", 10, 15);
  if (limit.over) return fail(429, "Too many attempts. Please wait 15 minutes and try again.");
  const given = typeof d?.password === "string" ? d.password : "";
  if (!same(await sign("compare", given), await sign("compare", env.DASHBOARD_PASSWORD))) return fail(401, "That password isn't right.");
  await limit.clear();
  const until = Date.now() + DAYS * 864e5;
  return json({ok: true}, 200, cookie(until + "." + await sign(env.DASHBOARD_PASSWORD, "session " + until), DAYS * 86400));
};

const list = async (url, env) => {
  const q = (url.searchParams.get("q") || "").trim().slice(0, 100), status = url.searchParams.get("status"), before = +url.searchParams.get("before") || 0;
  const where = [], args = [];
  if (q) { where.push("(" + ["name", "phone", "email", "zip", "plan", "pest"].map(c => `instr(lower(${c}), lower(?)) > 0`).join(" OR ") + ")"); args.push(...Array(6).fill(q)); }
  if (STATUSES.includes(status)) { where.push("status = ?"); args.push(status); }
  if (before) { where.push("id < ?"); args.push(before); }
  const [rows, counts] = await env.DB.batch([
    env.DB.prepare(`SELECT * FROM bookings ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY id DESC LIMIT 51`).bind(...args),
    env.DB.prepare("SELECT status, COUNT(*) n FROM bookings GROUP BY status")
  ]);
  return json({bookings: rows.results.slice(0, 50), more: rows.results.length > 50, counts: Object.fromEntries(counts.results.map(c => [c.status, c.n]))});
};

// Figures for the overview and analytics pages. The browser groups the times by its own days.
const stats = async (url, env) => {
  const from = Math.max(+url.searchParams.get("from") || 0, Date.now() - 100 * 864e5), top = c => env.DB.prepare(`SELECT ${c} k, COUNT(*) n FROM bookings WHERE created_at >= ? GROUP BY ${c} ORDER BY n DESC, k LIMIT 10`).bind(from);
  const r = await env.DB.batch([env.DB.prepare("SELECT created_at t FROM bookings WHERE created_at >= ? ORDER BY id DESC LIMIT 5000").bind(from), top("plan"), top("pest"), top("zip"), top("status")]);
  return json({recent: r[0].results.map(x => x.t), plan: r[1].results, pest: r[2].results, zip: r[3].results, status: r[4].results});
};

const calendar = async (url, env) => {
  const m = url.searchParams.get("month") || "";
  if (!/^\d{4}-\d\d$/.test(m)) return fail(400, "Please choose a month.");
  const {results} = await env.DB.prepare("SELECT * FROM bookings WHERE preferred_date >= ? AND preferred_date <= ? ORDER BY preferred_date, id LIMIT 1000").bind(m + "-01", m + "-31").all();
  return json({bookings: results});
};

// One row per phone number, newest details first
const customers = async (url, env) => {
  const q = (url.searchParams.get("q") || "").trim().slice(0, 100), digits = "replace(replace(replace(replace(replace(replace(phone, '(', ''), ')', ''), '-', ''), ' ', ''), '.', ''), '+', '')";
  const {results} = await env.DB.prepare(`SELECT MAX(id) id, COUNT(*) total, name, phone, email, zip, plan, created_at FROM bookings ${q ? "WHERE " + ["name", "phone", "email", "zip"].map(c => `instr(lower(${c}), lower(?)) > 0`).join(" OR ") : ""} GROUP BY substr(${digits}, -10) ORDER BY id DESC LIMIT 300`).bind(...(q ? Array(4).fill(q) : [])).all();
  return json({customers: results});
};

const csv = async env => {
  // A leading = + - or @ would run as a formula in a spreadsheet
  const cell = v => { v = String(v ?? ""); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
  const {results} = await env.DB.prepare("SELECT * FROM bookings ORDER BY id DESC").all();
  const rows = results.map(b => [b.id, new Date(b.created_at).toISOString(), b.status, b.name, b.phone, b.email, b.zip, b.plan, b.founding ? "Yes" : "No", b.pest, b.preferred_date, b.preferred_time, b.comments, b.notes]);
  const head = ["Number", "Received (UTC)", "Status", "Name", "Phone", "Email", "ZIP", "Service", "Founding Member", "Pest", "Preferred date", "Preferred time", "Message", "Team notes"];
  return new Response("\ufeff" + [head, ...rows].map(r => r.map(cell).join(",")).join("\r\n"), {headers: {"Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="sentinel-bookings.csv"', "Cache-Control": "no-store"}});
};

const change = async (request, env, id) => {
  const d = await body(request), set = [], args = [];
  if (d && STATUSES.includes(d.status)) { set.push("status = ?"); args.push(d.status); }
  if (d && typeof d.notes === "string") { set.push("notes = ?"); args.push(d.notes.slice(0, 5000)); }
  if (d && ["name", "phone", "email", "zip", "plan", "pest", "date", "time", "comments", "founding"].some(k => k in d)) {
    const was = await env.DB.prepare("SELECT * FROM bookings WHERE id = ?").bind(id).first();
    if (!was) return fail(404, "That booking no longer exists.");
    const {b, error} = check({...was, date: was.preferred_date, time: was.preferred_time, founding: was.founding ? "yes" : "", ...d});
    if (error) return fail(400, error);
    for (const [col, v] of [["name", b.name], ["phone", b.phone], ["email", b.email], ["zip", b.zip], ["plan", b.plan], ["pest", b.pest], ["founding", b.founding], ["preferred_date", b.date], ["preferred_time", b.time], ["comments", b.comments]]) { set.push(col + " = ?"); args.push(v); }
  }
  if (!set.length) return fail(400, "Nothing to save.");
  const r = await env.DB.prepare(`UPDATE bookings SET ${set.join(", ")}, updated_at = ? WHERE id = ? RETURNING *`).bind(...args, Date.now(), id).first();
  return r ? json({booking: r}) : fail(404, "That booking no longer exists.");
};

const route = async (request, env, url) => {
  const path = url.pathname, method = request.method;
  if (!env.DB || !env.DASHBOARD_PASSWORD) return fail(503, "Booking isn't set up yet.");
  if (method !== "GET" && request.headers.get("Origin") !== url.origin) return fail(403, "Not allowed from another site.");
  if (path === "/api/bookings" && method === "POST") return create(request, env);
  if (path === "/api/login" && method === "POST") return login(request, env);
  if (path === "/api/logout" && method === "POST") return json({ok: true}, 200, cookie("", 0));
  if (!await loggedIn(request, env.DASHBOARD_PASSWORD)) return fail(401, "Please log in.");
  if (path === "/api/bookings" && method === "GET") return list(url, env);
  if (path === "/api/bookings/new" && method === "POST") return add(request, env);
  if (path === "/api/stats" && method === "GET") return stats(url, env);
  if (path === "/api/calendar" && method === "GET") return calendar(url, env);
  if (path === "/api/customers" && method === "GET") return customers(url, env);
  if (path === "/api/bookings.csv" && method === "GET") return csv(env);
  const id = /^\/api\/bookings\/(\d{1,15})$/.exec(path)?.[1];
  if (id && method === "PATCH") return change(request, env, +id);
  if (id && method === "DELETE") return (await env.DB.prepare("DELETE FROM bookings WHERE id = ?").bind(+id).run()).meta.changes ? json({ok: true}) : fail(404, "That booking no longer exists.");
  return fail(404, "Not found.");
};

export const api = async (request, env, url) => {
  try { return await route(request, env, url); }
  catch (e) { console.error("api", request.method, url.pathname, e); return fail(500, "Something went wrong. Please try again."); }
};
