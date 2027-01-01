{
const $ = id => document.getElementById(id), STATUSES = ["New", "Contacted", "Scheduled", "Completed", "Cancelled"];
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
let rows = [], more = false, status = "", open = null, asked = 0, timer;

const show = inside => { $("login").hidden = inside; $("app").hidden = !inside; if (!inside) { rows = []; ["tiles", "latest", "ahead", "list", "cal", "people", "by-plan", "by-pest", "by-zip", "days"].forEach(i => $(i).replaceChildren()); if ($("d").open) $("d").close(); $("pw").focus(); } };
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

const copy = id => $(id).content.firstElementChild.cloneNode(true);
const act = (href, icon, label) => { const a = el("a", undefined, "round"); a.href = href; a.setAttribute("aria-label", label); a.title = label; a.append(copy(icon)); return a; };
const telOf = b => "tel:" + b.phone.replace(/[^\d+]/g, ""), mailOf = b => "mailto:" + encodeURIComponent(b.email).replace("%40", "@");
const empty = (h, t) => { const e = el("div", undefined, "empty"); e.append(el("h3", h), el("p", t)); return e; };

// One booking as a row: the name opens it, the round buttons call or email
const line = (b, small) => {
  const r = el("div", undefined, small ? "item small" : "item"), a = el("button", b.name, "name"), one = el("div"), two = el("div"), acts = el("div", undefined, "racts");
  a.type = "button"; a.onclick = () => detail(b); one.append(a, el("small", ago(b.created_at)));
  two.append(el("b", service(b))); const extra = [b.pest && b.pest !== "Not sure" ? b.pest : "", b.preferred_date ? day(b.preferred_date) + (b.preferred_time ? ", " + b.preferred_time.toLowerCase() : "") : ""].filter(Boolean).join(" \u00b7 ");
  const z = el("small"); z.append(copy("i-pin"), b.zip + (extra ? " \u00b7 " + extra : "")); two.append(z);
  acts.append(act(telOf(b), "i-phone", "Call " + b.name)); if (b.email) acts.append(act(mailOf(b), "i-mail", "Email " + b.name));
  r.append(one, two, el("span", b.status, "st " + b.status), acts); return r;
};

const badge = n => { $("badge").hidden = !n; $("badge").textContent = n; document.title = (n ? `(${n}) ` : "") + "Bookings | Sentinel Pest Control"; };
const draw = counts => {
  const total = STATUSES.reduce((n, s) => n + (counts[s] || 0), 0);
  badge(counts.New || 0);
  $("tabs").replaceChildren(...[["", "All", total], ...STATUSES.map(s => [s, s, counts[s] || 0])].map(([v, t, n]) => {
    const b = el("button", t + " "); b.type = "button"; b.dataset.s = v; b.setAttribute("aria-pressed", v === status); b.append(el("b", n));
    b.onclick = () => { status = v; load().then(() => $("tabs").querySelector(`[data-s="${v}"]`)?.focus()); }; return b;
  }));
  const f = status || $("q").value.trim();
  $("list").replaceChildren(...(rows.length ? rows.map(b => line(b)) : [f ? empty("Nothing matches", "Try another status or search.") : empty("No bookings yet", "Requests from the website will appear here.")]));
  $("more").hidden = !more;
};

// before: load older bookings after the ones on screen
const load = async before => {
  const n = ++asked, p = new URLSearchParams({q: $("q").value, status, ...(before && {before})});
  const r = await call("/api/bookings?" + p);
  if (n !== asked) return;
  rows = before ? rows.concat(r.bookings) : r.bookings; more = r.more; draw(r.counts);
};

const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
const overview = async () => {
  const now = new Date(), nextM = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const [l, s, c1, c2] = await Promise.all([call("/api/bookings"), call("/api/stats"), call("/api/calendar?month=" + iso(now).slice(0, 7)), call("/api/calendar?month=" + iso(nextM).slice(0, 7))]);
  const n = l.counts, total = Object.values(n).reduce((a, b) => a + b, 0);
  badge(n.New || 0);
  $("tiles").replaceChildren(...[["New, to answer", n.New || 0, "New"], ["Last 7 days", s.recent.filter(t => t > Date.now() - 7 * 864e5).length], ["Scheduled", n.Scheduled || 0, "Scheduled"], ["Completed", n.Completed || 0, "Completed"], ["Total requests", total, ""]].map(([t, v, to]) => {
    const e = el(to === undefined ? "div" : "button", undefined, "tile" + (to === "New" && v ? " hot" : "")); e.append(el("b", v), t);
    if (to !== undefined) { e.type = "button"; e.onclick = () => { status = to; $("q").value = ""; location.hash = "bookings"; }; }
    return e;
  }));
  $("latest").replaceChildren(...(l.bookings.length ? l.bookings.slice(0, 6).map(b => line(b)) : [empty("No bookings yet", "Requests from the website will appear here.")]));
  const ahead = c1.bookings.concat(c2.bookings).filter(b => b.preferred_date >= iso(now) && !["Completed", "Cancelled"].includes(b.status)).slice(0, 6);
  $("ahead").replaceChildren(...(ahead.length ? ahead.map(b => {
    const r = el("button", undefined, "date"), d = new Date(b.preferred_date + "T12:00"), box = el("span", undefined, "dbox"), t = el("span"); r.type = "button"; r.onclick = () => detail(b);
    box.append(el("small", d.toLocaleDateString("en-US", {month: "short"})), el("b", d.getDate())); t.append(el("b", b.name), el("small", [b.preferred_time, service(b)].filter(Boolean).join(" \u00b7 "))); r.append(box, t, el("span", b.status, "st " + b.status)); return r;
  }) : [empty("Nothing coming up", "Dates customers ask for will show here.")]));
};

let month = new Date(); month = new Date(month.getFullYear(), month.getMonth(), 1);
const calendar = async () => {
  const key = iso(month).slice(0, 7), r = await call("/api/calendar?month=" + key);
  if (key !== iso(month).slice(0, 7)) return;
  $("month").textContent = month.toLocaleDateString("en-US", {month: "long", year: "numeric"});
  const cells = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => el("div", d, "dow")), last = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  for (let i = 0; i < month.getDay(); i++) cells.push(el("div", undefined, "off"));
  for (let i = 1; i <= last; i++) {
    const k = key + "-" + String(i).padStart(2, "0"), list = r.bookings.filter(b => b.preferred_date === k), c = el("div", undefined, "day" + (k === iso(new Date()) ? " now" : "") + (list.length ? "" : " none")); c.append(el("span", i));
    for (const b of list) { const x = el("button", b.name, "ev " + b.status); x.type = "button"; x.title = `${b.name}, ${service(b)}, ${b.preferred_time || "any time"}, ${b.status}`; x.onclick = () => detail(b); c.append(x); }
    cells.push(c);
  }
  while ((cells.length - 7) % 7) cells.push(el("div", undefined, "off"));
  $("cal").replaceChildren(...cells);
  if (!r.bookings.length) $("cal").append(el("p", "No dates asked for this month.", "nothing"));
};

let askedC = 0;
const customers = async () => {
  const n = ++askedC, r = await call("/api/customers?" + new URLSearchParams({q: $("cq").value}));
  if (n !== askedC) return;
  $("people").replaceChildren(...(r.customers.length ? r.customers.map(c => {
    const e = el("div", undefined, "item"), a = el("div"), b = el("div"), acts = el("div", undefined, "racts"), name = el("button", c.name, "name"); name.type = "button";
    name.onclick = () => { status = ""; $("q").value = c.phone; location.hash = "bookings"; };
    a.append(name, el("small", c.email || "No email")); b.append(el("b", c.phone)); const z = el("small"); z.append(copy("i-pin"), c.zip + " \u00b7 Last request " + ago(c.created_at).replace("Just", "just")); b.append(z);
    acts.append(act(telOf(c), "i-phone", "Call " + c.name)); if (c.email) acts.append(act(mailOf(c), "i-mail", "Email " + c.name));
    e.append(a, b, el("span", c.total + (c.total === 1 ? " request" : " requests"), "st"), acts); return e;
  }) : [$("cq").value.trim() ? empty("Nobody matches", "Try another name, phone or ZIP.") : empty("No customers yet", "People who send a request will appear here.")]));
};

const analytics = async () => {
  const s = await call("/api/stats"), days = [], now = new Date();
  for (let i = 29; i >= 0; i--) days.push(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i));
  const n = Object.fromEntries(days.map(d => [iso(d), 0])); for (const t of s.recent) { const k = iso(new Date(t)); if (k in n) n[k]++; }
  const max = Math.max(1, ...Object.values(n)), sum = Object.values(n).reduce((a, b) => a + b, 0);
  $("sum30").textContent = sum + (sum === 1 ? " request" : " requests");
  $("days").replaceChildren(...days.map((d, i) => {
    const v = n[iso(d)], c = el("div", undefined, "col"), bar = el("i"), label = d.toLocaleDateString("en-US", {month: "short", day: "numeric"}); c.tabIndex = 0; c.setAttribute("role", "img"); c.setAttribute("aria-label", `${label}: ${v}`);
    bar.style.height = v / max * 100 + "%"; c.append(el("em", `${label}: ${v}`), bar, el("small", i % 7 === 1 ? label : "")); return c;
  }));
  const total = s.status.reduce((a, b) => a + b.n, 0);
  for (const [id, list, name] of [["by-plan", s.plan, k => k === "Not sure" ? "Not sure yet" : k], ["by-pest", s.pest, k => !k || k === "Not sure" ? "Not known" : k], ["by-zip", s.zip, k => k]]) {
    $(id).replaceChildren(...(list.length ? list.map(x => { const r = el("div", undefined, "hb"), t = el("i"), f = el("i"); f.style.width = x.n / list[0].n * 100 + "%"; t.append(f); r.append(el("span", name(x.k)), el("b", x.n), t); r.title = `${Math.round(x.n / total * 100)}% of all requests`; return r; }) : [empty("No data yet", "This fills in as requests arrive.")]));
  }
};

const VIEWS = {overview: ["Overview", overview], bookings: ["Bookings", () => load()], calendar: ["Calendar", calendar], customers: ["Customers", customers], analytics: ["Analytics", analytics]};
const view = () => VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : "overview";
const refresh = async () => {
  const v = view();
  try { await VIEWS[v][1](); if (v === view()) { $("msg").textContent = ""; if ($("app").hidden) show(true); } } catch (e) { if (v === view()) $("msg").textContent = e.message; }
};
const go = () => {
  const v = view();
  document.querySelectorAll("[data-view]").forEach(s => { s.hidden = s.dataset.view !== v; });
  document.querySelectorAll("aside nav a").forEach(a => a.getAttribute("href") === "#" + v ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  $("title").textContent = VIEWS[v][0]; $("sub").textContent = new Date().toLocaleDateString("en-US", {weekday: "long", month: "long", day: "numeric"}); $("msg").textContent = ""; scrollTo(0, 0);
  return refresh();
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
  try { const r = await call("/api/bookings/" + b.id, "PATCH", data); if (open === b) { detail(r.booking); $("d-msg").textContent = done; } refresh(); }
  catch (e) { $("d-msg").textContent = e.message; }
};
$("d-save").onclick = () => save({notes: $("d-notes").value}, "Notes saved");
$("d-del").onclick = async () => {
  if (!confirm(`Delete the booking from ${open.name}? This can't be undone.`)) return;
  try { await call("/api/bookings/" + open.id, "DELETE"); $("d-notes").value = open.notes; $("d").close(); refresh(); } catch (e) { $("d-msg").textContent = e.message; }
};
// Don't lose notes that haven't been saved
const leave = () => $("d-notes").value === open.notes || confirm("Close without saving your notes?");
$("d-x").onclick = () => { if (leave()) $("d").close(); };
$("d").onclick = e => { if (e.target === $("d") && leave()) $("d").close(); };
$("d").oncancel = e => { if (!leave()) e.preventDefault(); };

$("lform").onsubmit = async e => {
  e.preventDefault(); const b = e.target.querySelector("button"); b.disabled = true; $("lmsg").textContent = "";
  try { await call("/api/login", "POST", {password: $("pw").value}); $("pw").value = ""; show(true); await go(); } catch (x) { $("lmsg").textContent = x.message; }
  b.disabled = false;
};
$("out").onclick = async () => { try { await call("/api/logout", "POST"); show(false); } catch (e) { $("msg").textContent = e.message; } };
const typed = () => { clearTimeout(timer); timer = setTimeout(refresh, 250); };
$("q").oninput = typed; $("cq").oninput = typed;
$("more").onclick = () => load(rows.at(-1).id).catch(e => { $("msg").textContent = e.message; });
const turn = n => { month = n ? new Date(month.getFullYear(), month.getMonth() + n, 1) : new Date(new Date().getFullYear(), new Date().getMonth(), 1); refresh(); };
$("prev").onclick = () => turn(-1); $("next").onclick = () => turn(1); $("today").onclick = () => turn(0);
addEventListener("hashchange", () => { if (!$("app").hidden) go().then(() => $("title").focus({preventScroll: true})); });
// Pick up new requests, unless someone is reading a booking or further down the list
setInterval(() => { if (!document.hidden && !$("app").hidden && !$("d").open && rows.length <= 50) refresh(); }, 45000);
go();
}
