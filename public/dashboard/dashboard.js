{
const $ = id => document.getElementById(id), STATUSES = ["New", "Contacted", "Scheduled", "Completed", "Cancelled"];
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
let team = [], who = null, newest = 0, span = 30, editing = null, rows = [], more = false, status = "", open = null, asked = 0, timer;

const show = inside => { $("login").hidden = inside; $("app").hidden = !inside; if (!inside) { rows = []; ["tiles", "latest", "ahead", "list", "cal", "people", "members", "m-new", "by-plan", "by-pest", "by-zip", "by-status", "days"].forEach(i => $(i).replaceChildren()); newest = 0; team = []; for (const x of ["d", "f", "m"]) if ($(x).open) $(x).close(); $("fform").reset(); $("mform").reset(); toast(""); $("pw").focus(); } };
let hide;
// A short message at the bottom of the screen, with an optional button
const toast = (text, label, go) => {
  clearTimeout(hide); $("toast").replaceChildren(); if (!text) return;
  const t = el("div"); t.append(el("span", text));
  if (label) { const b = el("button", label); b.type = "button"; b.onclick = () => { toast(""); go(); }; t.append(b); }
  $("toast").append(t); hide = setTimeout(() => toast(""), label ? 9000 : 3500);
};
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

// The status of a booking, changed right in the list
const picker = b => {
  const s = el("select", undefined, "st " + b.status); s.setAttribute("aria-label", "Status of " + b.name);
  s.append(...STATUSES.map(x => { const o = el("option", x); o.selected = x === b.status; return o; }));
  const put = async (to, undo) => {
    s.disabled = true;
    try { await call("/api/bookings/" + b.id, "PATCH", {status: to}); toast(undo ? `${b.name} is back to ${to}` : `${b.name} is now ${to}`, undo ? "" : "Undo", () => put(b.status, true)); }
    catch (e) { toast(e.message); }
    await refresh();
  };
  s.onchange = () => put(s.value); return s;
};

// One booking as a row: the name opens it, the round buttons call or email
const line = (b, small) => {
  const r = el("div", undefined, small ? "item small" : "item"), a = el("button", b.name, "name"), one = el("div"), two = el("div"), acts = el("div", undefined, "racts");
  a.type = "button"; a.onclick = () => detail(b); one.append(a, el("small", ago(b.created_at)));
  two.append(el("b", service(b))); const extra = [b.pest && b.pest !== "Not sure" ? b.pest : "", b.preferred_date ? day(b.preferred_date) + (b.preferred_time ? ", " + b.preferred_time.toLowerCase() : "") : ""].filter(Boolean).join(" \u00b7 ");
  const z = el("small"); z.append(copy("i-pin"), b.zip + (extra ? " \u00b7 " + extra : "")); two.append(z);
  acts.append(act(telOf(b), "i-phone", "Call " + b.name)); if (b.email) acts.append(act(mailOf(b), "i-mail", "Email " + b.name));
  r.append(one, two, picker(b), acts); return r;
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
  const [l, s, c1, c2] = await Promise.all([call("/api/bookings"), call("/api/stats?from=" + (Date.now() - 7 * 864e5)), call("/api/calendar?month=" + iso(now).slice(0, 7)), call("/api/calendar?month=" + iso(nextM).slice(0, 7))]);
  const n = l.counts, total = Object.values(n).reduce((a, b) => a + b, 0);
  badge(n.New || 0); newest = Math.max(newest, l.bookings[0]?.id || 0);
  $("sub").textContent = today() + (n.New ? `. ${n.New} new ${n.New === 1 ? "request" : "requests"} to answer.` : ". You're all caught up.");
  $("tiles").replaceChildren(...[["New, to answer", n.New || 0, "New"], ["Last 7 days", s.recent.length], ["Scheduled", n.Scheduled || 0, "Scheduled"], ["Completed", n.Completed || 0, "Completed"], ["Total requests", total, ""]].map(([t, v, to]) => {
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
    const k = key + "-" + String(i).padStart(2, "0"), list = r.bookings.filter(b => b.preferred_date === k), c = el("div", undefined, "day" + (k === iso(new Date()) ? " now" : "") + (list.length ? "" : " none")); c.append(el("span", i)); const plus = el("button", "+", "plus"); plus.type = "button"; plus.setAttribute("aria-label", "Add a booking on " + day(k)); plus.onclick = () => edit(null, {date: k}); c.append(plus);
    for (const b of list) { const x = el("button", b.name, "ev " + b.status); x.type = "button"; x.title = `${b.name}, ${service(b)}, ${b.preferred_time || "any time"}, ${b.status}`; x.onclick = () => detail(b); c.append(x); }
    cells.push(c);
  }
  while ((cells.length - 7) % 7) cells.push(el("div", undefined, "off"));
  $("cal").replaceChildren(...cells);
  if (!r.bookings.length) $("cal").append(el("p", "No dates asked for this month.", "nothing"));
};

let askedC = 0;
const customers = async () => {
  const n = ++askedC, [r, t] = await Promise.all([call("/api/customers?" + new URLSearchParams({q: $("cq").value})), call("/api/members")]);
  if (n !== askedC) return;
  team = t.members; const find = $("cq").value.trim().toLowerCase(), hit = team.filter(m => [m.name, m.phone, m.email, m.zip, m.plan].some(v => v.toLowerCase().includes(find)));
  $("m-sum").textContent = team.length ? team.length + (team.length === 1 ? " customer can sign in" : " customers can sign in") : "Let a customer see their plan and visits online";
  $("members").replaceChildren(...(hit.length ? hit.map(m => {
    const e = el("div", undefined, "item"), a = el("div"), b = el("div"), acts = el("div", undefined, "racts"), name = el("button", m.name, "name"); name.type = "button"; name.onclick = () => access(m);
    a.append(name, el("small", m.phone)); b.append(el("b", m.plan), el("small", m.last_login ? "Last signed in " + ago(m.last_login).replace("Just", "just") : "Hasn't signed in yet"));
    acts.append(act(telOf(m), "i-phone", "Call " + m.name)); if (m.email) acts.append(act(mailOf(m), "i-mail", "Email " + m.name));
    e.append(a, b, el("span", m.status, "st " + (m.status === "Active" ? "Completed" : "Contacted")), acts); return e;
  }) : [find ? empty("Nobody matches", "No portal customer fits that search.") : empty("Nobody has access yet", "Press Give access to add a customer and get their sign-in code.")]));
  $("people").replaceChildren(...(r.customers.length ? r.customers.map(c => {
    const e = el("div", undefined, "item"), a = el("div"), b = el("div"), acts = el("div", undefined, "racts"), name = el("button", c.name, "name"); name.type = "button";
    name.onclick = () => { status = ""; $("q").value = c.phone; location.hash = "bookings"; };
    a.append(name, el("small", c.email || "No email")); b.append(el("b", c.phone)); const z = el("small"); z.append(copy("i-pin"), c.zip + " \u00b7 Last request " + ago(c.created_at).replace("Just", "just")); b.append(z);
    acts.append(act(telOf(c), "i-phone", "Call " + c.name)); if (c.email) acts.append(act(mailOf(c), "i-mail", "Email " + c.name));
    const k = el("button", undefined, "round"); k.type = "button"; k.title = "Portal access"; k.setAttribute("aria-label", "Portal access for " + c.name); k.append(copy("i-key")); k.onclick = () => portal(c); acts.append(k);
    e.append(a, b, el("span", c.total + (c.total === 1 ? " request" : " requests"), "st"), acts); return e;
  }) : [$("cq").value.trim() ? empty("Nobody matches", "Try another name, phone or ZIP.") : empty("No customers yet", "People who send a request will appear here.")]));
};

const analytics = async () => {
  const now = new Date(), days = [], n0 = span, s = await call("/api/stats?from=" + new Date(now.getFullYear(), now.getMonth(), now.getDate() - span + 1).getTime());
  if (n0 !== span) return;
  for (let i = span - 1; i >= 0; i--) days.push(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i));
  const n = Object.fromEntries(days.map(d => [iso(d), 0])); for (const t of s.recent) { const k = iso(new Date(t)); if (k in n) n[k]++; }
  const max = Math.max(1, ...Object.values(n)), sum = Object.values(n).reduce((a, b) => a + b, 0);
  $("sum30").textContent = sum + (sum === 1 ? " request" : " requests") + " in the last " + span + " days";
  $("days").replaceChildren(...days.map((d, i) => {
    const v = n[iso(d)], c = el("div", undefined, "col"), bar = el("i"), label = d.toLocaleDateString("en-US", {month: "short", day: "numeric"}); c.tabIndex = 0; c.setAttribute("role", "img"); c.setAttribute("aria-label", `${label}: ${v}`);
    bar.style.height = v / max * 100 + "%"; c.append(el("em", `${label}: ${v}`), bar, el("small", span === 7 || (span === 30 ? i % 7 === 1 : i % 14 === 5) ? label : "")); return c;
  }));
  const total = s.status.reduce((a, b) => a + b.n, 0);
  for (const [id, list, name] of [["by-plan", s.plan, k => k === "Not sure" ? "Not sure yet" : k], ["by-pest", s.pest, k => !k || k === "Not sure" ? "Not known" : k], ["by-zip", s.zip, k => k], ["by-status", s.status, k => k]]) {
    $(id).replaceChildren(...(list.length ? list.map(x => { const r = el("div", undefined, "hb"), t = el("i"), f = el("i"); f.style.width = x.n / list[0].n * 100 + "%"; t.append(f); r.append(el("span", name(x.k)), el("b", x.n), t); r.title = `${Math.round(x.n / total * 100)}% of these requests`; return r; }) : [empty("No data yet", "This fills in as requests arrive.")]));
  }
};

const today = () => new Date().toLocaleDateString("en-US", {weekday: "long", month: "long", day: "numeric"});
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
  $("title").textContent = VIEWS[v][0]; $("sub").textContent = today(); $("msg").textContent = ""; scrollTo(0, 0);
  if (!newest && !["overview", "bookings"].includes(v)) poll();
  return refresh();
};

const detail = b => {
  open = b; toast(""); const tel = b.phone.replace(/[^\d+]/g, "");
  $("d-no").textContent = `Request ${b.id}`; $("d-name").textContent = b.name;
  $("d-call").href = "tel:" + tel; $("d-text").href = "sms:" + tel; $("d-mail").hidden = !b.email; $("d-mail").href = "mailto:" + encodeURIComponent(b.email).replace("%40", "@");
  const info = [["Service", service(b)], ["Founding offer", b.founding ? "Interested" : ""], ["Pest", b.pest], ["Phone", b.phone], ["Email", b.email], ["ZIP code", b.zip], ["Message", b.comments], ["Received", new Date(b.created_at).toLocaleString("en-US", {dateStyle: "medium", timeStyle: "short"})]];
  $("d-info").replaceChildren(...info.filter(x => x[1]).flatMap(([k, v]) => [el("dt", k), el("dd", v)]));
  $("d-sts").replaceChildren(...STATUSES.map(s => { const x = el("button", s); x.type = "button"; x.setAttribute("aria-pressed", s === b.status); x.onclick = () => save({status: s}, "Status saved"); return x; }));
  $("d-msg").textContent = ""; $("d-date").value = b.preferred_date; $("d-time").value = b.preferred_time || "Any time";
  if (!$("d").open) { $("d-notes").value = b.notes; $("d").showModal(); $("d").scrollTop = 0; }
};
const save = async (data, done) => {
  const b = open;
  try { const r = await call("/api/bookings/" + b.id, "PATCH", data); if (open === b) { detail(r.booking); $("d-msg").textContent = done; } refresh(); }
  catch (e) { $("d-msg").textContent = e.message; }
};
$("d-date").onchange = () => save({date: $("d-date").value}, $("d-date").value ? "Visit date saved" : "Visit date cleared");
$("d-time").onchange = () => save({time: $("d-time").value}, "Time saved");
$("d-edit").onclick = () => { if (leave()) { $("d-notes").value = open.notes; const b = open; $("d").close(); edit(b); } };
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
  try { await call("/api/login", "POST", {password: $("pw").value}); $("pw").value = ""; $("pw").type = "password"; $("eye").textContent = "Show"; $("eye").setAttribute("aria-pressed", false); show(true); await go(); } catch (x) { $("lmsg").textContent = x.message; }
  b.disabled = false;
};
$("out").onclick = async () => { try { await call("/api/logout", "POST"); show(false); } catch (e) { $("msg").textContent = e.message; } };
// Add or edit a booking by hand
const ff = $("fform"), F = ff.elements; let before = "";
const state = () => JSON.stringify([...new FormData(ff)]);
const edit = (b, start = {}) => {
  editing = b; toast(""); ff.reset(); $("f-msg").textContent = ""; $("f-t").textContent = b ? "Edit booking" : "Add a booking"; $("f-save").textContent = b ? "Save changes" : "Add booking"; $("f-st").hidden = !!b;
  const v = b ? {...b, date: b.preferred_date, time: b.preferred_time || "Any time"} : start;
  for (const k of ["name", "phone", "zip", "email", "plan", "pest", "date", "time", "comments"]) if (v[k]) { if (F[k].options && ![...F[k].options].some(o => o.value === v[k])) F[k].add(new Option(v[k], v[k])); F[k].value = v[k]; }
  F.founding.checked = !!v.founding; before = state(); $("f").showModal(); $("f").scrollTop = 0; F.name.focus();
};
ff.onsubmit = async e => {
  e.preventDefault(); const d = Object.fromEntries(new FormData(ff)), b = editing; $("f-save").disabled = true; $("f-msg").textContent = "";
  d.founding = d.founding || ""; if (b) delete d.status;
  try {
    const r = await call(b ? "/api/bookings/" + b.id : "/api/bookings/new", b ? "PATCH" : "POST", d);
    newest = Math.max(newest, r.booking.id); before = state(); $("f").close(); await refresh(); b ? detail(r.booking) : toast("Booking added for " + r.booking.name, "Open", () => detail(r.booking));
  } catch (x) { $("f-msg").textContent = x.message; }
  $("f-save").disabled = false;
};
const drop = () => state() === before || confirm("Close without saving?");
$("f-x").onclick = () => { if (drop()) $("f").close(); };
$("f").onclick = e => { if (e.target === $("f") && drop()) $("f").close(); };
$("f").oncancel = e => { if (!drop()) e.preventDefault(); };
$("add").onclick = () => edit(null);

// Customer portal access
const mf = $("mform"), M = mf.elements; let mBefore = "", auto = "";
const PRICE = {"Essentials": "$45 a month", "Shield 365": "$55 a month", "Total Defense": "$99 a month"}, DEAL = {"Shield 365": "$49.50 a month for the first 12 months", "Total Defense": "$89.10 a month for the first 12 months"};
const mState = () => JSON.stringify([...new FormData(mf)]), key10 = s => s.replace(/\D/g, "").slice(-10);
// Fills in the standard price until someone types their own
const price = () => { const p = (M.founding.checked && DEAL[M.plan.value]) || PRICE[M.plan.value] || ""; if (M.price.value === auto) M.price.value = p; auto = p; };
M.plan.onchange = price; M.founding.onchange = price;
const access = (m, start = {}) => {
  who = m; toast(""); mf.reset(); $("m-msg").textContent = ""; $("m-code").hidden = true; $("m-new").textContent = ""; $("m-more").hidden = !m;
  $("m-t").textContent = m ? "Portal access" : "Give portal access"; $("m-save").textContent = m ? "Save changes" : "Save and make a code";
  const v = m || start; for (const k of ["name", "phone", "zip", "email", "plan", "status", "price", "started", "message"]) if (v[k] && v[k] !== "Not sure") M[k].value = v[k];
  M.founding.checked = !!v.founding; auto = ""; if (m) auto = (m.founding && DEAL[m.plan]) || PRICE[m.plan] || ""; else price();
  $("m-seen").textContent = m ? m.last_login ? "Last signed in " + new Date(m.last_login).toLocaleString("en-US", {dateStyle: "medium", timeStyle: "short"}) : "Hasn't signed in yet" : "";
  mBefore = mState(); if (!$("m").open) $("m").showModal(); $("m").scrollTop = 0;
};
const code = (m, c) => {
  access(m); const text = `Hi ${m.name.split(/\s+/)[0]}, you can now see your Sentinel Pest Control plan and visits online.\n\n${location.origin}/customer-portal/\nPhone: ${m.phone}\nAccess code: ${c}`;
  $("m-who").textContent = m.name; $("m-new").textContent = c; $("m-code").hidden = false; $("m-copy").textContent = "Copy message"; $("m-copy").focus({preventScroll: true});
  $("m-copy").onclick = async () => { try { await navigator.clipboard.writeText(text); $("m-copy").textContent = "Copied"; } catch { $("m-msg").textContent = "Couldn't copy. Please write the code down."; } };
  $("m-sms").href = telOf(m).replace("tel:", "sms:") + "?&body=" + encodeURIComponent(text); $("m-mail").hidden = !m.email; $("m-mail").href = mailOf(m) + "?subject=" + encodeURIComponent("Your Sentinel customer portal") + "&body=" + encodeURIComponent(text);
};
// Opens this person's access, or starts it with the details we have
const portal = async b => {
  try { team = (await call("/api/members")).members; } catch (e) { toast(e.message); return; }
  const m = team.find(x => key10(x.phone) === key10(b.phone));
  access(m || null, {name: b.name, phone: b.phone, email: b.email, zip: b.zip, plan: b.plan, founding: b.founding});
};
mf.onsubmit = async e => {
  e.preventDefault(); const d = Object.fromEntries(new FormData(mf)), m = who; d.founding = d.founding || ""; $("m-save").disabled = true; $("m-msg").textContent = "";
  try { const r = await call("/api/members" + (m ? "/" + m.id : ""), m ? "PATCH" : "POST", d); if (r.code) code(r.member, r.code); else { const keep = !$("m-code").hidden; who = r.member; mBefore = mState(); if (!keep) $("m").close(); toast("Saved for " + r.member.name); } refresh(); }
  catch (x) { $("m-msg").textContent = x.message; }
  $("m-save").disabled = false;
};
$("m-reset").onclick = async () => {
  if (mState() !== mBefore) { $("m-msg").textContent = "Save your changes first."; return; }
  if (!confirm(`Make a new code for ${who.name}? The old one stops working and they are signed out.`)) return;
  try { const r = await call(`/api/members/${who.id}/code`, "POST"); code(r.member, r.code); } catch (e) { $("m-msg").textContent = e.message; }
};
$("m-del").onclick = async () => {
  if (!confirm(`Remove portal access for ${who.name}? Their bookings stay.`)) return;
  try { await call("/api/members/" + who.id, "DELETE"); mBefore = mState(); $("m").close(); toast(who.name + " can no longer sign in"); refresh(); } catch (e) { $("m-msg").textContent = e.message; }
};
const mDrop = () => mState() === mBefore || confirm("Close without saving?");
$("m-x").onclick = () => { if (mDrop()) $("m").close(); };
$("m").onclick = e => { if (e.target === $("m") && mDrop()) $("m").close(); };
$("m").oncancel = e => { if (!mDrop()) e.preventDefault(); };
$("m-add").onclick = () => access(null);
$("d-portal").onclick = () => { if (leave()) { $("d-notes").value = open.notes; const b = open; $("d").close(); portal(b); } };
$("eye").onclick = () => { const on = $("pw").type === "password"; $("pw").type = on ? "text" : "password"; $("eye").textContent = on ? "Hide" : "Show"; $("eye").setAttribute("aria-pressed", on); };
$("range").onclick = e => { const n = +e.target.dataset.n; if (!n) return; span = n; $("range").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.n === n)); refresh(); };
const typed = () => { clearTimeout(timer); timer = setTimeout(refresh, 250); };
$("q").oninput = typed; $("cq").oninput = typed;
$("more").onclick = () => load(rows.at(-1).id).catch(e => { $("msg").textContent = e.message; });
const turn = n => { month = n ? new Date(month.getFullYear(), month.getMonth() + n, 1) : new Date(new Date().getFullYear(), new Date().getMonth(), 1); refresh(); };
$("prev").onclick = () => turn(-1); $("next").onclick = () => turn(1); $("today").onclick = () => turn(0);
addEventListener("hashchange", () => { if (!$("app").hidden) go().then(() => $("title").focus({preventScroll: true})); });
// Look for new requests, and say so when one arrives. The page waits while someone is choosing or reading.
const poll = async () => {
  if (document.hidden || $("app").hidden) return;
  try {
    const r = await call("/api/bookings"), top = r.bookings[0]; badge(r.counts.New || 0);
    const fresh = newest ? r.bookings.filter(b => b.id > newest) : []; newest = Math.max(newest, top?.id || 0);
    if (fresh.length) toast(fresh.length === 1 ? "New booking from " + top.name : fresh.length + " new bookings", "Open", () => { if (!$("d").open && !$("f").open && !$("m").open) detail(top); });
  } catch { return; }
  if (!$("d").open && !$("f").open && !$("m").open && document.activeElement?.tagName !== "SELECT" && rows.length <= 50) refresh();
};
setInterval(poll, 30000); document.addEventListener("visibilitychange", poll);
go();
}
