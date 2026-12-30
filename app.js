{
const S = window.SITE || {}, $ = id => document.getElementById(id), all = q => document.querySelectorAll(q);
const el = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e; };

// x/y are positions on the 640x600 house drawing; art is drawn in a 200x120 box.
const legs = (c, w = 4) => `<path d="M88 52 66 34 52 38M86 62H54L44 70M88 72 68 90 54 88M112 52l22-18 14 4M114 62h32l10 8M112 72l20 18 14-2" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const PESTS = [
 {id:"Mice",tag:"Mice",x:320,y:182,side:"",bg:"#f3b9a4",signs:"Droppings, gnaw marks, scratching in the attic at night.",plan:"Shield 365 or Total Defense",
  art:`<path d="M60 82c-26 4-34 18-14 22" fill="none" stroke="#a65c4c" stroke-width="5" stroke-linecap="round"/><path d="M56 88c0-32 28-46 56-40 22 4 40 20 48 38-4 8-14 8-22 8H66c-6 0-10-2-10-6z" fill="#5b4a4a"/><circle cx="116" cy="46" r="14" fill="#5b4a4a"/><circle cx="116" cy="46" r="8" fill="#e98468"/><circle cx="138" cy="70" r="4" fill="#fff"/><circle cx="160" cy="86" r="4" fill="#d63a1f"/>`},
 {id:"Spiders",tag:"Spiders",x:228,y:290,side:"",bg:"#0b4650",signs:"Webs that come back in corners, closets and basements.",plan:"Essentials, Shield 365 or Total Defense",
  art:`<path d="M100 0v40" stroke="#fff" stroke-width="2"/><path d="M88 56 62 30 44 48M84 64 50 56 36 78M86 74 56 84 50 106M112 56l26-26 18 18M116 64l34-8 14 22M114 74l30 10 6 22" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="100" cy="54" r="19" fill="#d63a1f"/><circle cx="100" cy="82" r="12" fill="#fff"/>`},
 {id:"Silverfish",tag:"Silverfish",x:413,y:290,side:"",bg:"#d5eeea",signs:"Small, silvery, fast-moving insects in bathrooms and other damp rooms.",plan:"Essentials, Shield 365 or Total Defense",
  art:`<path d="M58 70 24 84M58 66 20 66M58 62 26 46" stroke="#5d7f86" stroke-width="3" stroke-linecap="round"/><path d="M50 66c30-26 74-30 96-8 8 6 8 12 0 18-22 20-66 16-96-10z" fill="#7f9ea4"/><path d="M50 66c30 26 74 30 96 10 6-5 8-8 6-12-30 12-66 12-102 2z" fill="#5d7f86"/><path d="M78 50v34M96 45v43M114 44v45M130 48v36" stroke="#0b4650" stroke-width="3"/><path d="M148 58c12-14 22-14 32-20M150 74c12 10 20 10 30 14" fill="none" stroke="#0b4650" stroke-width="3" stroke-linecap="round"/><circle cx="142" cy="62" r="3" fill="#0b4650"/>`},
 {id:"Crickets",tag:"Crickets",x:228,y:420,side:"",bg:"#8fcac6",signs:"Chirping indoors after dark, often near doors and basements.",plan:"Essentials, Shield 365 or Total Defense",
  art:`<path d="M86 70 62 26 34 98M92 76l-8 26M116 76l4 26M130 72l14 28" fill="none" stroke="#4a2417" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M52 62c18-16 60-18 84-6v22c-30 10-66 6-84-16z" fill="#8a4326"/><path d="M52 60c22-14 48-16 70-10-16 12-44 16-70 10z" fill="#6d311a"/><circle cx="138" cy="64" r="15" fill="#4a2417"/><circle cx="143" cy="60" r="3" fill="#fff"/><path d="M146 52c8-20 22-26 36-26M150 56c12-10 24-10 34-6" fill="none" stroke="#4a2417" stroke-width="3" stroke-linecap="round"/>`},
 {id:"Ants",tag:"Ants",x:413,y:420,side:"",bg:"#ffe3b0",signs:"A steady trail along a wall, sink or counter.",plan:"Essentials, Shield 365 or Total Defense",
  art:legs("#0c2f36")+`<path d="m94 26-10-14M106 26l10-14" stroke="#0c2f36" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="33" r="12" fill="#0c2f36"/><ellipse cx="100" cy="57" rx="10" ry="13" fill="#15606a"/><ellipse cx="100" cy="88" rx="17" ry="21" fill="#0c2f36"/>`},
 {id:"Centipedes",tag:"Centipedes",x:320,y:527,side:"",bg:"#7a4433",signs:"Quick, many-legged crawlers in basements and crawl spaces.",plan:"Essentials, Shield 365 or Total Defense",
  art:`<path d="M48 60l-8-26M48 60l-8 28" stroke="#fff3d9" stroke-width="4" stroke-linecap="round"/><path d="M62 60l-8-26M62 60l-8 28" stroke="#fff3d9" stroke-width="4" stroke-linecap="round"/><path d="M76 60l-8-26M76 60l-8 28" stroke="#fff3d9" stroke-width="4" stroke-linecap="round"/><path d="M90 60l-8-26M90 60l-8 28" stroke="#fff3d9" stroke-width="4" stroke-linecap="round"/><path d="M104 60l-8-26M104 60l-8 28" stroke="#fff3d9" stroke-width="4" stroke-linecap="round"/><path d="M118 60l-8-26M118 60l-8 28" stroke="#fff3d9" stroke-width="4" stroke-linecap="round"/><path d="M132 60l-8-26M132 60l-8 28" stroke="#fff3d9" stroke-width="4" stroke-linecap="round"/><path d="M146 60l-8-26M146 60l-8 28" stroke="#fff3d9" stroke-width="4" stroke-linecap="round"/><rect x="40" y="50" width="16" height="22" rx="7" fill="#a92c18"/><rect x="54" y="50" width="16" height="22" rx="7" fill="#d63a1f"/><rect x="68" y="50" width="16" height="22" rx="7" fill="#a92c18"/><rect x="82" y="50" width="16" height="22" rx="7" fill="#d63a1f"/><rect x="96" y="50" width="16" height="22" rx="7" fill="#a92c18"/><rect x="110" y="50" width="16" height="22" rx="7" fill="#d63a1f"/><rect x="124" y="50" width="16" height="22" rx="7" fill="#a92c18"/><rect x="138" y="50" width="16" height="22" rx="7" fill="#d63a1f"/><circle cx="156" cy="61" r="11" fill="#d63a1f"/><path d="M164 54c8-14 14-16 22-18M164 68c8 12 14 14 22 16" fill="none" stroke="#fff3d9" stroke-width="3" stroke-linecap="round"/>`},
 {id:"Wasps",tag:"Wasps",x:632,y:225,side:"r",bg:"#cfe9e5",signs:"Steady traffic to a nest under an eave, or to a hole in the ground.",plan:"Paper wasp nests: all home plans. Yellow jackets: Shield 365 or Total Defense",
  art:`<path d="M96 54C66 6 38 18 50 34s30 20 46 20zM108 54c10-46 42-44 38-26s-22 24-38 26z" fill="#fff" stroke="#0b4650" stroke-width="3"/><ellipse cx="78" cy="70" rx="34" ry="18" transform="rotate(-14 78 70)" fill="#f2b632"/><path d="m62 58 8 32M78 53l8 32" stroke="#0c2f36" stroke-width="9"/><path d="m46 78-14 8 16 2z" fill="#0c2f36"/><circle cx="116" cy="60" r="14" fill="#0c2f36"/><circle cx="138" cy="60" r="11" fill="#f2b632"/><path d="m142 50 14-12M146 54l16-6M108 72l-4 24M120 72l6 22" stroke="#0c2f36" stroke-width="4" stroke-linecap="round"/>`},
 {id:"Mosquitoes or ticks",tag:"Mosquitoes",x:8,y:566,side:"l",bg:"#1a6b74",signs:"Bites after time in the yard, near standing water or tall grass.",plan:"Yard Defense or Total Defense. You choose mosquitoes or ticks",
  art:`<path d="M98 54C70 4 44 12 56 32s28 22 42 22zM106 54c6-46 38-44 32-24s-20 24-32 24z" fill="#cfe9e5"/><path d="M92 62 44 86" stroke="#fff" stroke-width="10" stroke-linecap="round"/><circle cx="104" cy="58" r="13" fill="#fff"/><circle cx="124" cy="62" r="8" fill="#d63a1f"/><path d="m130 66 26 22" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M98 68 82 84l4 24M106 70l-2 18 10 20M112 68l14 16-2 24" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`}
];
const PLANS = ["Not sure yet", "Essentials", "Shield 365", "Total Defense", "Yard Defense", "Strike Response", "Commercial Shield", "Commercial Strike", "Outdoor Defense"];

function pick(p) {
  $("f-name").textContent = p.id;
  $("f-signs").textContent = p.signs;
  $("f-plan").textContent = p.plan;
  $("pest").value = p.id;
  all(".spot").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === p.id));
}
for (const n of [...PESTS.map(p => p.id), "Something else", "Not sure"]) $("pest").add(new Option(n, n));
for (const n of PLANS) $("plan").add(new Option(n, n));
for (const p of PESTS) {
  const b = el("button", p.tag);
  b.type = "button"; b.className = "spot " + p.side; b.dataset.id = p.id;
  b.style.left = p.x / 6.4 + "%"; b.style.top = p.y / 6 + "%";
  b.onclick = () => pick(p);
  $("house").append(b);
  const li = el("li"), a = el("a", "Get help with " + p.id.toLowerCase());
  li.innerHTML = `<svg viewBox="0 0 200 120" style="background:${p.bg}" aria-hidden="true">${p.art}</svg>`;
  a.href = "#quote"; a.onclick = () => pick(p);
  li.append(el("h3", p.id), el("p", p.signs), a);
  $("grid").append(li);
}
pick(PESTS[4]);
all("[data-plan]").forEach(a => a.addEventListener("click", () => {
  $("plan").value = a.dataset.plan;
  if ("founding" in a.dataset) $("founding-in").checked = true;
}));

const link = (q, url) => { if (url) all(q).forEach(a => { a.href = url; a.hidden = false; }); };
link("[data-portal]", S.portalUrl); link("[data-book]", S.bookingUrl);
if (S.reviews?.length) {
  $("reviews").hidden = false;
  for (const r of S.reviews) { const q = el("blockquote", r.text); q.append(el("cite", [r.name, r.source].filter(Boolean).join(", "))); $("rev").append(q); }
}
const ld = el("script"); ld.type = "application/ld+json";
ld.textContent = JSON.stringify({"@context":"https://schema.org","@type":"LocalBusiness",name:"Sentinel Pest Control",url:"https://gosentinelpest.com/",image:"https://gosentinelpest.com/assets/visit.jpg",telephone:S.phone,email:S.email,areaServed:[...all("#areas li")].map(l => l.textContent + ", VA")});
document.head.append(ld);

$("form").onsubmit = async e => {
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
    f.reset(); st.textContent = "Request sent. We'll contact you to discuss it.";
  } catch {
    st.textContent = "That didn't send. Your details are still here, so please try again or call " + S.phone + ".";
  }
  btn.disabled = false;
};
// Hide the mobile bar while the form is on screen
new IntersectionObserver(([x]) => document.querySelector(".bar").classList.toggle("off", x.isIntersecting)).observe($("quote"));
}
