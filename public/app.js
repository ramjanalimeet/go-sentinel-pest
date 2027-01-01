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
  // On a page that already has the form, use it instead of opening another page
  all('main a[href^="/free-inspection/"], main a[href="#quote"], header .btn, .bar .btn[href^="/"]').forEach(a => a.addEventListener("click", e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    fill(new URL(a.href).searchParams);
    form.scrollIntoView();
    $("name").focus({preventScroll: true});
  }));

  form.onsubmit = async e => {
    e.preventDefault();
    const st = $("status"), btn = form.querySelector("button"), d = new FormData(form);
    if (d.get("_gotcha")) return;
    if (!S.formEndpoint) {
      const body = [["Pest", "pest_concern"], ["Name", "name"], ["Phone", "phone"], ["Email", "email"], ["ZIP code", "zip"], ["Service", "recommended_package"], ["Founding Member Discount", "founding_interest"], ["Notes", "comments"]]
        .filter(([, k]) => d.get(k)).map(([l, k]) => l + ": " + d.get(k)).join("\r\n");
      st.textContent = "Not sent yet. Your email app should open with the request written for you: press Send there. No email app? Call " + S.phone + ".";
      location.href = "mailto:" + S.email + "?subject=" + encodeURIComponent("Free inspection request") + "&body=" + encodeURIComponent(body);
      return;
    }
    btn.disabled = true; st.textContent = "Sending...";
    try {
      const r = await fetch(S.formEndpoint, {method: "POST", body: d, headers: {Accept: "application/json"}});
      if (!r.ok) throw 0;
      form.reset(); founding(); st.textContent = "Request sent. We'll contact you to discuss it.";
    } catch {
      st.textContent = "That didn't send. Your details are still here, so please try again or call " + S.phone + ".";
    }
    btn.disabled = false;
  };
  // Hide the mobile bar while the form is on screen
  new IntersectionObserver(([x]) => document.querySelector(".bar").classList.toggle("off", x.isIntersecting)).observe(form);
}
}
