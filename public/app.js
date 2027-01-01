{
const S = window.SITE || {}, $ = id => document.getElementById(id), all = q => document.querySelectorAll(q);
const el = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e; };

const link = (q, url) => { if (url) all(q).forEach(a => { a.href = url; a.hidden = false; }); };
link("[data-portal]", S.portalUrl); link("[data-book]", S.bookingUrl);
if (S.bookingUrl) all("[data-bookrow]").forEach(r => { r.hidden = false; });
if (S.reviews?.length && $("reviews")) {
  $("reviews").hidden = false;
  for (const r of S.reviews) { const q = el("blockquote", r.text); q.append(el("cite", [r.name, r.source].filter(Boolean).join(", "))); $("rev").append(q); }
}

if ($("play")) {
  const v = $("video");
  $("play").onclick = () => { $("play").hidden = true; v.controls = true; v.play().catch(() => {}); v.focus(); };
  v.onended = () => { v.controls = false; v.load(); $("play").hidden = false; };
}

// Saves a request to the dashboard
const send = async f => {
  const d = new FormData(f), r = await fetch("/api/bookings", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(Object.fromEntries(d))});
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(out.error || ""), {shown: r.status < 500 && out.error});
  if (S.formEndpoint && !d.get("_gotcha")) fetch(S.formEndpoint, {method: "POST", body: d, headers: {Accept: "application/json"}, keepalive: true}).catch(() => {});
  return out;
};
const sorry = e => e.shown || "That didn't send. Your details are still here, so please try again or call " + S.phone + ".";

const book = $("book"), bf = $("bform");
if (book?.showModal) {
  const steps = [...book.querySelectorAll("[data-step]")], F = bf.elements;
  let at = 0, busy = false;
  const discount = () => { const ok = ["Shield 365", "Total Defense"].includes(F.plan.value); $("b-founding").hidden = !ok; if (!ok) F.founding.checked = false; };
  const day = s => new Date(s + "T12:00").toLocaleDateString("en-US", {weekday: "short", month: "short", day: "numeric"});
  const go = n => {
    at = n; steps.forEach((s, i) => { s.hidden = i !== n; });
    $("book-t").textContent = steps[n].dataset.step;
    $("book-n").textContent = n < 3 ? `Step ${n + 1} of 3` : "Thank you";
    book.style.setProperty("--p", Math.min(n + 1, 3) / 3);
    $("b-back").hidden = !n; bf.querySelector(".bfoot").hidden = n === 3;
    $("b-next").textContent = n === 2 ? "Send my request" : "Continue"; $("b-status").textContent = "";
    if (n === 2) $("b-sum").textContent = [F.plan.value === "Not sure" ? "Free inspection, plan to be decided" : F.plan.value, F.pest.value === "Not sure" ? "" : F.pest.value, F.date.value ? day(F.date.value) : "", F.time.value].filter(Boolean).join("  \u00b7  ");
    book.querySelector(".bbody").scrollTop = 0; $("book-t").focus({preventScroll: true});
  };
  const open = q => {
    if (at === 3) bf.reset();
    const pick = (name, v) => { const r = v && [...F[name]].find(x => x.value === v); if (r) r.checked = true; };
    pick("plan", q.get("plan")); pick("pest", q.get("pest")); discount();
    if (q.get("founding") && !$("b-founding").hidden) F.founding.checked = true;
    const t = new Date(); t.setDate(t.getDate() + 1);
    F.date.min = [t.getFullYear(), String(t.getMonth() + 1).padStart(2, "0"), String(t.getDate()).padStart(2, "0")].join("-");
    $("video")?.pause(); document.documentElement.classList.add("locked"); book.showModal(); go(0);
  };
  all('a[href^="/free-inspection/"][href$="#quote"], a[href="#quote"]').forEach(a => a.addEventListener("click", e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); open(new URL(a.href).searchParams);
  }));
  bf.onchange = e => { if (e.target.name === "plan") discount(); };
  $("b-back").onclick = () => { if (!busy) go(at - 1); };
  book.querySelectorAll("[data-close]").forEach(b => { b.onclick = () => book.close(); });
  book.onclick = e => { if (e.target === book) book.close(); };
  book.onclose = () => document.documentElement.classList.remove("locked");
  bf.onsubmit = async e => {
    e.preventDefault();
    if (busy) return;
    const bad = [...steps[at].querySelectorAll("input, textarea")].find(x => !x.checkValidity());
    if (bad) return bad.reportValidity();
    if (at < 2) return go(at + 1);
    busy = true; $("b-next").disabled = true; $("b-status").textContent = "Sending...";
    try {
      const r = await send(bf);
      $("b-done").textContent = `Thanks, ${F.name.value.trim().split(/\s+/)[0]}. We'll contact you to confirm a time.` + (r.id ? ` Your request number is ${r.id}.` : "");
      go(3);
    } catch (err) { $("b-status").textContent = sorry(err); }
    busy = false; $("b-next").disabled = false;
  };
}

const form = $("quote");
if (form) {
  const has = (id, v) => [...$(id).options].some(o => o.value === v);
  // The founding discount only applies to these two plans
  const founding = () => {
    const ok = ["Shield 365", "Total Defense"].includes($("plan").value);
    $("founding-row").hidden = !ok;
    if (!ok) $("founding-in").checked = false;
  };
  // Links such as /free-inspection/?plan=Shield+365 choose the options for the visitor
  const fill = q => {
    if (has("pest", q.get("pest"))) $("pest").value = q.get("pest");
    if (has("plan", q.get("plan"))) $("plan").value = q.get("plan");
    founding();
    if (q.get("founding") && !$("founding-row").hidden) $("founding-in").checked = true;
  };
  fill(new URLSearchParams(location.search));
  $("plan").onchange = founding;
  form.onsubmit = async e => {
    e.preventDefault();
    const st = $("status"), btn = form.querySelector("button");
    btn.disabled = true; st.textContent = "Sending...";
    try { await send(form); form.reset(); founding(); st.textContent = "Request sent. We'll contact you to discuss it."; }
    catch (err) { st.textContent = sorry(err); }
    btn.disabled = false;
  };
  // Hide the mobile bar while the form is on screen
  new IntersectionObserver(([x]) => document.querySelector(".bar").classList.toggle("off", x.isIntersecting)).observe(form);
}
}
