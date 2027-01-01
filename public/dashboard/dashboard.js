{
const $ = id => document.getElementById(id), STATUSES = ["New", "Contacted", "Scheduled", "Completed", "Cancelled"];
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
let rows = [], more = false, status = "", open = null, asked = 0, timer;

const show = inside => { $("login").hidden = inside; $("app").hidden = !inside; if (!inside) { rows = []; $("list").replaceChildren(); if ($("d").open) $("d").close(); $("pw").focus(); } };
const call = async (path, method = "GET", data) => {
  let r;
  try { r = await fetch(path, {method, ...(data && {headers: {"Content-Type": "application/json"}, body: JSON.stringify(data)})}); }
  catch { throw new Error("No connection. Please try again."); }
  const out = await r.json().catch(() => ({}));
  if (r.status === 401 && path !== "/api/login") show(false);
  if (!r.ok) throw new Error(out.error || "Something went wrong. Please try again.");
  return out;
};

const ago = t => { const m = Math.floor((Date.now() - t) / 6e4); return m < 1 ? "Just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.floor(m / 60) + " hr ago" : new Date(t).toLocaleDateString("en-US", {month: "short", day: "numeric", year: "numeric"}); };
const day = s => s ? new Date(s + "T12:00").toLocaleDateString("en-US", {weekday: "short", month: "short", day: "numeric"}) : "";
const service = b => b.plan === "Not sure" ? "Not sure yet" : b.plan;

const draw = counts => {
  const total = STATUSES.reduce((n, s) => n + (counts[s] || 0), 0), fresh = counts.New || 0;
  $("sub").textContent = fresh ? `${fresh} new ${fresh === 1 ? "request" : "requests"} to answer` : "No new requests";
  $("tabs").replaceChildren(...[["", "All", total], ...STATUSES.map(s => [s, s, counts[s] || 0])].map(([v, t, n]) => {
    const b = el("button"); b.type = "button"; b.dataset.s = v; b.setAttribute("aria-pressed", v === status); b.append(el("b", n), t);
    b.onclick = () => { status = v; load().then(() => $("tabs").querySelector(`[data-s="${v}"]`)?.focus()); }; return b;
  }));
  const pair = (a, b) => { const s = el("span"); s.append(el("b", a)); if (b) s.append(el("small", b)); return s; };
  $("list").replaceChildren(...rows.map(b => {
    const i = el("button", undefined, "item"); i.type = "button";
    i.append(pair(b.name, ago(b.created_at)), pair(b.phone, "ZIP " + b.zip), pair(service(b), b.pest === "Not sure" ? "Pest not known" : b.pest), pair(day(b.preferred_date) || "No date chosen", b.preferred_time), el("span", b.status, "st " + b.status));
    i.onclick = () => detail(b); return i;
  }));
  if (!rows.length) { const e = el("div", undefined, "empty"), f = status || $("q").value.trim(); e.append(el("h2", f ? "Nothing matches" : "No bookings yet"), el("p", f ? "Try another status or search." : "Requests from the website will appear here.")); $("list").append(e); }
  $("more").hidden = !more;
};

// before: load older bookings after the ones on screen.
const load = async before => {
  const n = ++asked, p = new URLSearchParams({q: $("q").value, status, ...(before && {before})});
  try {
    const r = await call("/api/bookings?" + p);
    if (n !== asked) return;
    rows = before ? rows.concat(r.bookings) : r.bookings; more = r.more; $("msg").textContent = ""; show(true); draw(r.counts);
  } catch (e) { if (n === asked) $("msg").textContent = e.message; }
};

const detail = b => {
  open = b; const tel = b.phone.replace(/[^\d+]/g, "");
  $("d-no").textContent = `Request ${b.id}`; $("d-name").textContent = b.name;
  $("d-call").href = "tel:" + tel; $("d-text").href = "sms:" + tel; $("d-mail").hidden = !b.email; $("d-mail").href = "mailto:" + encodeURIComponent(b.email).replace("%40", "@");
  const info = [["Service", service(b)], ["Founding offer", b.founding ? "Interested" : ""], ["Pest", b.pest], ["Preferred date", day(b.preferred_date)], ["Time of day", b.preferred_time], ["Phone", b.phone], ["Email", b.email], ["ZIP code", b.zip], ["Message", b.comments], ["Received", new Date(b.created_at).toLocaleString("en-US", {dateStyle: "medium", timeStyle: "short"})]];
  $("d-info").replaceChildren(...info.filter(x => x[1]).flatMap(([k, v]) => [el("dt", k), el("dd", v)]));
  $("d-sts").replaceChildren(...STATUSES.map(s => { const x = el("button", s); x.type = "button"; x.setAttribute("aria-pressed", s === b.status); x.onclick = () => save({status: s}, "Status saved"); return x; }));
  $("d-msg").textContent = "";
  if (!$("d").open) { $("d-notes").value = b.notes; $("d").showModal(); $("d").scrollTop = 0; }
};
const save = async (data, done) => {
  const b = open;
  try { const r = await call("/api/bookings/" + b.id, "PATCH", data); if (open === b) { detail(r.booking); $("d-msg").textContent = done; } load(); }
  catch (e) { $("d-msg").textContent = e.message; }
};
$("d-save").onclick = () => save({notes: $("d-notes").value}, "Notes saved");
$("d-del").onclick = async () => {
  if (!confirm(`Delete the booking from ${open.name}? This can't be undone.`)) return;
  try { await call("/api/bookings/" + open.id, "DELETE"); $("d-notes").value = open.notes; $("d").close(); load(); } catch (e) { $("d-msg").textContent = e.message; }
};
// Don't lose notes that haven't been saved
const leave = () => $("d-notes").value === open.notes || confirm("Close without saving your notes?");
$("d-x").onclick = () => { if (leave()) $("d").close(); };
$("d").onclick = e => { if (e.target === $("d") && leave()) $("d").close(); };
$("d").oncancel = e => { if (!leave()) e.preventDefault(); };

$("lform").onsubmit = async e => {
  e.preventDefault(); const b = e.target.querySelector("button"); b.disabled = true; $("lmsg").textContent = "";
  try { await call("/api/login", "POST", {password: $("pw").value}); $("pw").value = ""; await load(); } catch (x) { $("lmsg").textContent = x.message; }
  b.disabled = false;
};
$("out").onclick = async () => { try { await call("/api/logout", "POST"); show(false); } catch (e) { $("msg").textContent = e.message; } };
$("q").oninput = () => { clearTimeout(timer); timer = setTimeout(() => load(), 250); };
$("more").onclick = () => load(rows.at(-1).id);
// Pick up new requests, unless someone is reading further down the list
setInterval(() => { if (!document.hidden && !$("app").hidden && !$("d").open && rows.length <= 50) load(); }, 45000);
load();
}
