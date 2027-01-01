{
const S = window.SITE || {}, $ = id => document.getElementById(id), all = q => document.querySelectorAll(q);
const el = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e; };

// Links in billing emails open the website with these details. The billing window lives on the portal page.
if (/[?&]gorilla_type=/.test(location.search) && location.pathname !== "/customer-portal/") location.replace("/customer-portal/" + location.search);
if (S.reviews?.length && $("reviews")) {
  $("reviews").hidden = false;
  for (const r of S.reviews) { const q = el("blockquote", r.text); q.append(el("cite", [r.name, r.source].filter(Boolean).join(", "))); $("rev").append(q); }
}

// The hero video plays right where its picture is, and the picture comes back at the end
if ($("play")) {
  const v = $("video"), b = $("play"), swap = on => { v.hidden = !on; b.hidden = on; };
  b.onclick = () => { swap(true); v.focus({preventScroll: true}); v.play().catch(() => {}); };
  v.onended = () => { const full = document.fullscreenElement === v; if (full) document.exitFullscreen(); swap(false); v.currentTime = 0; };
}

// Phone menu: closes with Escape, a tap outside, or after choosing something
const menu = document.querySelector(".menu");
if (menu) {
  menu.addEventListener("toggle", () => document.documentElement.classList.toggle("menu-on", menu.open));
  document.addEventListener("click", e => { if (menu.open && (!menu.contains(e.target) || e.target.closest(".menu nav a"))) menu.open = false; });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary").focus(); } });
  matchMedia("(min-width:1061px)").addEventListener("change", () => { menu.open = false; });
  const subs = menu.querySelectorAll("nav details");
  subs.forEach(d => d.addEventListener("toggle", () => { if (d.open) subs.forEach(o => { if (o !== d) o.open = false; }); }));
}

// The phone bar steps aside while the same buttons, or the form, are on screen
const near = new Set(), watch = new IntersectionObserver(xs => { xs.forEach(x => x.isIntersecting ? near.add(x.target) : near.delete(x.target)); document.querySelector(".bar").classList.toggle("off", near.size > 0); });
all(".hero .row, .phero .row, .fcta .row, #quote").forEach(x => watch.observe(x));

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
  const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  const at = s => new Date(s + "T12:00"), fmt = (d, o) => d.toLocaleDateString("en-US", o), plus = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);

  const pick = () => {
    discount(bf); const deal = F.founding.checked, note = NOTE[F.plan.value] || "";
    bf.querySelectorAll(".note").forEach(n => { n.textContent = deal ? note.replace("$229", "$206.10").replace("$279", "$251.10") : note; });
    bf.querySelectorAll("[data-now]").forEach(x => { x.textContent = deal ? x.dataset.now : x.dataset.was; });
    $("s-plan").textContent = F.plan.value === "Not sure" ? "Free inspection" : "Free inspection for " + (F.plan.value === "Commercial Shield" ? "your business" : F.plan.value);
    const t = F.time.value.toLowerCase();
    $("s-when").textContent = F.date.value ? fmt(at(F.date.value), {weekday: "long", month: "long", day: "numeric"}) + ", " + t : t === "any time" ? "Any day, any time" : "Any day, " + t;
  };

  // Calendar: from tomorrow to six months ahead. Arrow keys move between days.
  let month, first, last;
  const key = d => d.getFullYear() * 12 + d.getMonth();
  const draw = focus => {
    $("c-month").textContent = fmt(month, {month: "long", year: "numeric"});
    $("c-prev").disabled = key(month) <= key(first); $("c-next").disabled = key(month) >= key(last);
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate(), cells = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(x => { const s = el("span", x); s.setAttribute("aria-hidden", "true"); return s; });
    let tab;
    for (let i = 1; i <= days; i++) {
      const d = new Date(month.getFullYear(), month.getMonth(), i, 12), b = el("button", String(i)), v = iso(d);
      b.type = "button"; b.dataset.d = v; b.disabled = v < iso(first) || v > iso(last); b.tabIndex = -1;
      b.setAttribute("aria-label", fmt(d, {weekday: "long", month: "long", day: "numeric"})); b.setAttribute("aria-pressed", v === F.date.value);
      if (i === 1) b.style.gridColumnStart = d.getDay() + 1;
      if (!b.disabled && (!tab || v === (focus || F.date.value))) tab = b;
      cells.push(b);
    }
    $("c-grid").replaceChildren(...cells);
    if (tab) { tab.tabIndex = 0; if (focus) tab.focus(); }
    $("c-any").setAttribute("aria-pressed", !F.date.value);
  };
  const turn = n => { month = new Date(month.getFullYear(), month.getMonth() + n, 1, 12); draw(); };
  const choose = v => { F.date.value = v; draw(v); pick(); };
  $("c-prev").onclick = () => turn(-1); $("c-next").onclick = () => turn(1); $("c-any").onclick = () => choose("");
  $("c-grid").onclick = e => { const v = e.target.dataset.d; if (v) choose(v); };
  $("c-grid").onkeydown = e => {
    const n = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7}[e.key], v = e.target.dataset.d;
    if (!n || !v) return;
    e.preventDefault(); const d = plus(at(v), n);
    if (iso(d) < iso(first) || iso(d) > iso(last)) return;
    month = new Date(d.getFullYear(), d.getMonth(), 1, 12); draw(iso(d));
  };
  const open = q => {
    if (!done.hidden) { bf.reset(); F.date.value = ""; done.hidden = true; bf.hidden = false; }
    fill(bf, q);
    // Commercial Strike and Outdoor Defense aren't in the short list: keep the request by adding it to the message
    const other = ["Commercial Strike", "Outdoor Defense"].includes(q.get("plan")) && q.get("plan");
    if (other) { F.plan.value = "Commercial Shield"; if (!F.comments.value) F.comments.value = "I'm asking about " + other + "."; }
    first = plus(new Date(), 1); last = plus(new Date(), 180);
    if (F.date.value && F.date.value < iso(first)) F.date.value = "";
    month = F.date.value ? at(F.date.value) : first; draw(); pick();
    $("b-status").textContent = ""; document.documentElement.classList.add("locked"); book.showModal(); book.scrollTop = 0; $("book-t").focus({preventScroll: true});
  };
  all('a[href^="/free-inspection/"][href$="#quote"]').forEach(a => a.addEventListener("click", e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); open(new URL(a.href).searchParams);
  }));
  bf.addEventListener("change", e => { if (["plan", "time", "founding"].includes(e.target.name)) pick(); });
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

// Tidy the phone number once it's typed
all('input[name="phone"]').forEach(i => i.addEventListener("change", () => { const d = i.value.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, ""); if (d.length === 10) i.value = `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`; }));

// Search on the questions page
if ($("fq")) {
  const qs = [...all(".group details")].map(d => ({d, t: d.textContent.toLowerCase(), was: d.open}));
  $("find").hidden = false;
  $("fq").oninput = () => {
    const words = $("fq").value.toLowerCase().split(/\s+/).filter(Boolean); let n = 0;
    for (const x of qs) { const hit = words.every(w => x.t.includes(w)); x.d.hidden = !hit; x.d.open = words.length ? hit : x.was; if (hit) n++; }
    all(".group").forEach(g => { g.hidden = !g.querySelector("details:not([hidden])"); });
    $("fq-n").textContent = !words.length ? "" : n ? n + (n === 1 ? " answer" : " answers") : "No answers match. Call us at " + S.phone + " and we'll help.";
  };
}

const form = $("quote");
if (form) {
  fill(form, new URLSearchParams(location.search));
  form.elements.plan.onchange = () => discount(form);
  form.querySelector("button").disabled = false; // off until now, so an early press can't put the details in the address bar
  form.onsubmit = async e => {
    e.preventDefault();
    const st = $("status"), btn = form.querySelector("button");
    btn.disabled = true; st.textContent = "Sending...";
    try { await send(form); form.reset(); discount(form); st.textContent = "Request sent. We'll contact you to discuss it."; }
    catch (err) { st.textContent = sorry(err); }
    btn.disabled = false;
  };
}
}
