{
const S = window.SITE || {}, $ = id => document.getElementById(id), all = q => document.querySelectorAll(q);
const el = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e; };

const PESTS = [
 {id:"Mice", signs:"Droppings, gnaw marks, scratching in the attic at night.", plan:"Shield 365 or Total Defense"},
 {id:"Spiders", signs:"Webs that come back in corners, closets and basements.", plan:"Essentials, Shield 365 or Total Defense"},
 {id:"Silverfish", signs:"Small, silvery, fast-moving insects in bathrooms and other damp rooms.", plan:"Essentials, Shield 365 or Total Defense"},
 {id:"Crickets", signs:"Chirping indoors after dark, often near doors and basements.", plan:"Essentials, Shield 365 or Total Defense"},
 {id:"Ants", signs:"A steady trail along a wall, sink or counter.", plan:"Essentials, Shield 365 or Total Defense"},
 {id:"Centipedes", signs:"Quick, many-legged crawlers in basements and crawl spaces.", plan:"Essentials, Shield 365 or Total Defense"},
 {id:"Wasps", signs:"Steady traffic to a nest under an eave, or to a hole in the ground.", plan:"Paper wasp nests: all home plans. Yellow jackets: Shield 365 or Total Defense"},
 {id:"Mosquitoes or ticks", signs:"Bites after time in the yard, near standing water or tall grass.", plan:"Yard Defense or Total Defense. You choose mosquitoes or ticks"}
];
const PLANS = ["Not sure", "Essentials", "Shield 365", "Total Defense", "Yard Defense", "Strike Response", "Commercial Shield", "Commercial Strike", "Outdoor Defense"];

for (const n of [...PESTS.map(p => p.id), "Something else", "Not sure"])
  $("pest").add(new Option(n, n));
$("pest").value = "Not sure";
for (const n of PLANS) $("plan").add(new Option(n, n));
for (const p of PESTS) {
  const li = el("li"), a = el("a", p.id), cover = el("p", "Covered by: " + p.plan);
  a.href = "#quote"; a.onclick = () => { $("pest").value = p.id; };
  const h = el("h3"); h.append(a); cover.className = "cover";
  li.append(h, el("p", p.signs), cover);
  $("grid").append(li);
}
// The founding discount only applies to these two plans
const founding = () => {
  const ok = ["Shield 365", "Total Defense"].includes($("plan").value);
  $("founding-row").hidden = !ok;
  if (!ok) $("founding-in").checked = false;
};
$("plan").onchange = founding;
all("[data-plan]").forEach(a => a.addEventListener("click", () => {
  $("plan").value = a.dataset.plan;
  founding();
  if ("founding" in a.dataset) $("founding-in").checked = true;
}));

const link = (q, url) => { if (url) all(q).forEach(a => { a.href = url; a.hidden = false; }); };
link("[data-portal]", S.portalUrl); link("[data-book]", S.bookingUrl);
if (S.reviews?.length) {
  $("reviews").hidden = false;
  for (const r of S.reviews) { const q = el("blockquote", r.text); q.append(el("cite", [r.name, r.source].filter(Boolean).join(", "))); $("rev").append(q); }
}
const ld = el("script"); ld.type = "application/ld+json";
ld.textContent = JSON.stringify({"@context":"https://schema.org","@type":"LocalBusiness",name:"Sentinel Pest Control",url:"https://gosentinelpest.com/",image:"https://gosentinelpest.com/assets/truck.jpg",telephone:S.phone,email:S.email,areaServed:[...all("#areas li")].map(l => l.textContent + ", VA")});
document.head.append(ld);

$("quote").onsubmit = async e => {
  e.preventDefault();
  const f = e.target, st = $("status"), btn = f.querySelector("button"), d = new FormData(f);
  if (d.get("_gotcha")) return;
  if (!S.formEndpoint) {
    const body = [["Pest", "pest_concern"], ["Name", "name"], ["Phone", "phone"], ["Email", "email"], ["ZIP code", "zip"], ["Plan", "recommended_package"], ["Founding Member Discount", "founding_interest"], ["Notes", "comments"]]
      .filter(([, k]) => d.get(k)).map(([l, k]) => l + ": " + d.get(k)).join("\r\n");
    st.textContent = "Not sent yet. Your email app should open with the request written for you: press Send there. No email app? Call " + S.phone + ".";
    location.href = "mailto:" + S.email + "?subject=" + encodeURIComponent("Free inspection request") + "&body=" + encodeURIComponent(body);
    return;
  }
  btn.disabled = true; st.textContent = "Sending...";
  try {
    const r = await fetch(S.formEndpoint, {method:"POST", body:d, headers:{Accept:"application/json"}});
    if (!r.ok) throw 0;
    f.reset(); $("pest").value = "Not sure"; founding(); st.textContent = "Request sent. We'll contact you to discuss it.";
  } catch {
    st.textContent = "That didn't send. Your details are still here, so please try again or call " + S.phone + ".";
  }
  btn.disabled = false;
};
// Mark the section on screen in the menu, and close the mobile menu after a tap
const tabs = [...all(".site > div > nav > a, .drop > a")];
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const t = tabs.find(a => a.hash === "#" + e.target.id);
  if (t) tabs.forEach(a => a === t ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
}), {rootMargin: "-45% 0px -50% 0px"});
all("section[id]").forEach(s => spy.observe(s));
all(".menu a").forEach(a => a.addEventListener("click", () => { document.querySelector(".menu").open = false; }));
// Hide the mobile bar while the form is on screen
new IntersectionObserver(([x]) => document.querySelector(".bar").classList.toggle("off", x.isIntersecting)).observe($("quote"));
}
