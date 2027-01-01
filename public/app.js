{
const S = window.SITE || {}, $ = id => document.getElementById(id), all = q => document.querySelectorAll(q);
const el = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e; };

const link = (q, url) => { if (url) all(q).forEach(a => { a.href = url; a.hidden = false; }); };
link("[data-portal]", S.portalUrl);
if (S.reviews?.length && $("reviews")) {
  $("reviews").hidden = false;
  for (const r of S.reviews) { const q = el("blockquote", r.text); q.append(el("cite", [r.name, r.source].filter(Boolean).join(", "))); $("rev").append(q); }
}

if ($("play")) {
  const box = $("film"), v = $("video");
  $("play").onclick = () => { box.showModal(); v.play().catch(() => {}); };
  box.onclose = () => v.pause();
  box.onclick = e => { if (e.target === box) box.close(); };
  box.querySelector(".x").onclick = () => box.close();
}

// Menu panels: Escape closes, and so does choosing something
all(".drop").forEach(d => {
  const shut = () => { d.classList.add("shut"); document.activeElement?.blur(); };
  d.addEventListener("keydown", e => { if (e.key === "Escape") { d.classList.add("shut"); d.querySelector("a").focus(); } });
  d.addEventListener("click", e => { if (e.target.closest(".mega a")) shut(); });
  d.addEventListener("mouseenter", () => d.classList.remove("shut"));
  ["mouseleave", "focusout"].forEach(t => d.addEventListener(t, e => { if (!d.contains(e.relatedTarget)) d.classList.remove("shut"); }));
});

// Standard or Founding Member prices
all(".swap").forEach(s => {
  s.hidden = false;
  const [a, b] = s.children, set = now => {
    a.setAttribute("aria-pressed", !now); b.setAttribute("aria-pressed", now);
    s.nextElementSibling.querySelectorAll("[data-now]").forEach(x => { x.textContent = now ? x.dataset.now : x.dataset.was; });
    s.nextElementSibling.querySelectorAll('a[href*="plan=Shield"], a[href*="plan=Total"]').forEach(x => { const u = new URL(x.href); now ? u.searchParams.set("founding", "yes") : u.searchParams.delete("founding"); x.href = u.pathname + u.search + u.hash; });
  };
  a.onclick = () => set(false); b.onclick = () => set(true);
});

// Saves a request to the dashboard
const send = async f => {
  const d = new FormData(f), r = await fetch("/api/bookings", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(Object.fromEntries(d))});
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(out.error || ""), {shown: r.status < 500 && out.error});
  if (S.formEndpoint && !d.get("_gotcha")) fetch(S.formEndpoint, {method: "POST", body: d, headers: {Accept: "application/json"}, keepalive: true}).catch(() => {});
  return out;
};
const sorry = e => e.shown || "That didn't send. Your details are still here, so please try again or call " + S.phone + ".";

// The founding discount only applies to these two plans
const discount = f => { const r = f.querySelector("[data-founding]"), ok = ["Shield 365", "Total Defense"].includes(f.elements.plan.value); r.hidden = !ok; if (!ok) f.elements.founding.checked = false; };
// Links such as /free-inspection/?plan=Shield+365 choose the options for the visitor
const fill = (f, q) => {
  for (const k of ["plan", "pest"]) { const v = q.get(k), e = f.elements[k]; if (v && (e.options ? [...e.options] : [...e]).some(o => o.value === v)) e.value = v; }
  discount(f);
  if (q.get("founding") && !f.querySelector("[data-founding]").hidden) f.elements.founding.checked = true;
};

const book = $("book"), bf = $("bform");
if (book?.showModal) {
  const F = bf.elements, done = $("b-ok");
  const NOTE = {"Not sure": "We inspect first, then explain which option fits.", "Essentials": "3 visits a year. 12-month plan, $179 initial fee.", "Shield 365": "4 visits a year with rodent control and free return visits. 12-month plan, $229 initial fee.", "Total Defense": "Shield 365 plus 7 yard treatments. 12-month plan, $279 initial fee.", "Yard Defense": "Prices start at $79. A treatment every 21 days, April through October.", "Strike Response": "Prices start at $129. One visit, inside and out, with no agreement.", "Commercial Shield": "Monthly visits, quoted for your property."};
  const pick = () => { discount(bf); $("b-note").textContent = NOTE[F.plan.value] || ""; };
  const open = q => {
    if (!done.hidden) { bf.reset(); done.hidden = true; bf.hidden = false; }
    fill(bf, q);
    // Commercial Strike and Outdoor Defense aren't in the short list: keep the request by adding it to the message
    const other = ["Commercial Strike", "Outdoor Defense"].includes(q.get("plan")) && q.get("plan");
    if (other) { F.plan.value = "Commercial Shield"; if (!F.comments.value) F.comments.value = "I'm asking about " + other + "."; }
    pick();
    const t = new Date(); t.setDate(t.getDate() + 1);
    F.date.min = [t.getFullYear(), String(t.getMonth() + 1).padStart(2, "0"), String(t.getDate()).padStart(2, "0")].join("-");
    $("b-status").textContent = ""; document.documentElement.classList.add("locked"); book.showModal(); book.scrollTop = 0; $("book-t").focus({preventScroll: true});
  };
  all('a[href^="/free-inspection/"][href$="#quote"]').forEach(a => a.addEventListener("click", e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); open(new URL(a.href).searchParams);
  }));
  bf.addEventListener("change", e => { if (e.target.name === "plan") pick(); });
  book.querySelectorAll("[data-close]").forEach(b => { b.onclick = () => book.close(); });
  book.onclick = e => { if (e.target === book) book.close(); };
  book.onclose = () => document.documentElement.classList.remove("locked");
  bf.onsubmit = async e => {
    e.preventDefault();
    const b = $("b-send"); if (b.disabled) return;
    b.disabled = true; $("b-status").textContent = "Sending...";
    try {
      const r = await send(bf);
      $("b-done").textContent = `Thanks, ${F.name.value.trim().split(/\s+/)[0]}. We'll contact you to confirm a time.` + (r.id ? ` Your request number is ${r.id}.` : "");
      bf.hidden = true; done.hidden = false; book.scrollTop = 0; done.querySelector("h2").focus();
    } catch (err) { $("b-status").textContent = sorry(err); }
    b.disabled = false;
  };
}

const form = $("quote");
if (form) {
  fill(form, new URLSearchParams(location.search));
  form.elements.plan.onchange = () => discount(form);
  form.onsubmit = async e => {
    e.preventDefault();
    const st = $("status"), btn = form.querySelector("button");
    btn.disabled = true; st.textContent = "Sending...";
    try { await send(form); form.reset(); discount(form); st.textContent = "Request sent. We'll contact you to discuss it."; }
    catch (err) { st.textContent = sorry(err); }
    btn.disabled = false;
  };
  // Hide the mobile bar while the form is on screen
  new IntersectionObserver(([x]) => document.querySelector(".bar").classList.toggle("off", x.isIntersecting)).observe(form);
}
}
