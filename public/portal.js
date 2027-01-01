{
// Customer portal: sign in, plan, visits and requests. Text from the server is only ever added as text.
const $ = id => document.getElementById(id), PHONE = window.SITE?.phone || "";
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };
const call = async (path, data) => {
  let r;
  try { r = await fetch("/api/portal/" + path, data ? {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(data)} : {}); }
  catch { throw new Error("No connection. Please try again."); }
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(out.error || "Something went wrong. Please try again or call " + PHONE + "."), {status: r.status});
  return out;
};
const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
const show = inside => { $("p-in").hidden = inside; $("p-home").hidden = !inside; if (!inside) { ["p-hi", "p-sub", "p-plan", "p-what", "p-facts", "p-visits", "p-you", "p-news", "p-when", "p-time", "p-date", "p-sent"].forEach(i => $(i).replaceChildren()); $("pvisit").reset(); } };
const date = (s, o) => new Date(s + "T12:00").toLocaleDateString("en-US", o), list = (id, rows) => $(id).replaceChildren(...rows.filter(r => r[1]).map(([k, v]) => { const d = el("div"); d.append(el("dt", k), el("dd", v)); return d; }));

const draw = m => {
  $("p-hi").textContent = "Hi " + m.name.split(/\s+/)[0]; $("p-sub").textContent = "Here's your plan and what's coming up.";
  $("p-news").hidden = !m.message; $("p-news").textContent = m.message;
  $("p-status").textContent = m.status; $("p-status").className = m.status; $("p-plan").textContent = m.plan;
  const t = [...document.querySelectorAll("template[data-plan]")].find(x => x.dataset.plan === m.plan); $("p-what").replaceChildren(...(t ? [t.content.cloneNode(true)] : []));
  list("p-facts", [["Price", m.price], ["Customer since", m.started && date(m.started, {month: "long", day: "numeric", year: "numeric"})], ["Offer", m.founding ? "Founding Member" : ""]]);
  list("p-you", [["Name", m.name], ["Phone", m.phone], ["Email", m.email], ["ZIP code", m.zip]]);
  const now = iso(new Date()), next = m.visits.filter(v => v.status === "Scheduled" && v.date >= now).sort((a, b) => a.date < b.date ? -1 : 1)[0];
  $("p-when").textContent = next ? date(next.date, {weekday: "long", month: "long", day: "numeric"}) : "Nothing booked yet"; $("p-time").textContent = next ? next.time || "Any time" : "Ask for a visit below, or call us.";
  $("p-date").replaceChildren(...(next ? [el("span", date(next.date, {month: "short"})), el("b", date(next.date, {day: "numeric"}))] : []));
  const names = {New: "Requested", Contacted: "Requested"};
  $("p-visits").replaceChildren(...(m.visits.length ? m.visits.map(v => {
    const r = el("li"), a = el("div"), s = names[v.status] || v.status, day = v.date ? date(v.date, {weekday: "short", month: "short", day: "numeric", year: "numeric"}) : "Day to be confirmed";
    a.append(el("b", day), el("small", [v.time && v.date ? v.time : "", v.pest && v.pest !== "Not sure" ? v.pest : v.plan === "Not sure" ? "Inspection" : v.plan].filter(Boolean).join(" \u00b7 "))); r.append(a, el("em", s, s)); return r;
  }) : [el("li", "Your visits will show here once they're arranged.", "none")]));
  const first = new Date(); first.setDate(first.getDate() + 1); $("pvisit").elements.date.min = iso(first);
  show(true);
};
const load = async () => draw(await call("me"));

$("plogin").onsubmit = async e => {
  e.preventDefault(); const f = e.target, b = f.querySelector("button"); b.disabled = true; $("p-msg").textContent = "";
  try { await call("login", Object.fromEntries(new FormData(f))); await load(); f.reset(); scrollTo(0, 0); $("p-hi").focus({preventScroll: true}); }
  catch (x) { $("p-msg").textContent = x.message; }
  b.disabled = false;
};
// Off until now, so pressing it early can't put the code in the address bar
$("plogin").querySelector("button").disabled = false;
$("p-out").onclick = async () => { try { await call("logout", {}); show(false); scrollTo(0, 0); $("plogin").elements.phone.focus({preventScroll: true}); } catch (x) { $("p-sub").textContent = x.message; } };
$("pvisit").onsubmit = async e => {
  e.preventDefault(); const f = e.target, b = f.querySelector("button"); b.disabled = true; $("p-sent").textContent = "Sending...";
  try { const r = await call("visit", Object.fromEntries(new FormData(f))); f.reset(); await load().catch(() => {}); $("p-sent").textContent = `Request ${r.id} sent. We'll contact you to confirm a time.`; }
  catch (x) { if (x.status === 401) { show(false); $("p-msg").textContent = "Please sign in again."; } else $("p-sent").textContent = x.message; }
  b.disabled = false;
};
// Billing is GorillaDesk's own portal, opened over this page. Nothing loads from them until someone asks for it.
const pays = document.querySelectorAll("[data-pay]"), BILLING = window.SITE?.billing;
let billing;
const openBilling = () => billing ||= new Promise((ok, no) => {
  const late = setTimeout(() => no(new Error("late")), 25000);
  addEventListener("message", e => {
    const w = $("gorilladesk-portal-widget-main");
    if (e.origin === "https://portal-embed-v3.gorilladesk.com" && w && e.source === w.contentWindow && e.data?.type === "main-portal-ready") { clearTimeout(late); ok(); }
  });
  window._gorilla = {account_id: BILLING, loaded: true, chatbot: false};
  const s = el("script"); s.async = true; s.src = "https://app.gorilladesk.com/js/portal/portal.js"; s.onerror = () => { clearTimeout(late); no(new Error("blocked")); }; document.head.append(s);
});
pays.forEach(b => {
  const box = b.closest(".ppay"), msg = box.querySelector(".paymsg"); if (!BILLING) { box.hidden = true; return; }
  b.onclick = async () => {
    pays.forEach(x => { x.disabled = true; }); msg.textContent = "Opening billing...";
    try { await openBilling(); window.GorillaDesk("showPortal"); msg.textContent = ""; }
    catch { msg.textContent = "Billing didn't open. Reload the page to try again, or call " + PHONE + "."; }
    pays.forEach(x => { x.disabled = false; });
  };
});

// A link from a billing email opens its invoice straight away
if (BILLING && /[?&]gorilla_type=/.test(location.search)) {
  const msg = document.querySelector(".paymsg"); msg.textContent = "Opening billing...";
  openBilling().then(() => { msg.textContent = ""; }, () => { msg.textContent = "Billing didn't open. Reload the page to try again, or call " + PHONE + "."; });
}

// Already signed in on this device
load().catch(x => { if (x.status !== 401) $("p-msg").textContent = x.message; });
}
