{
const S = window.SITE || {}, $ = id => document.getElementById(id);
const el = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e; };

// x/y are positions on the 640x600 house drawing; art is drawn in a 200x120 box.
const legs = (c, w = 4) => `<path d="M88 52 66 34 52 38M86 62H54L44 70M88 72 68 90 54 88M112 52l22-18 14 4M114 62h32l10 8M112 72l20 18 14-2" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const PESTS = [
 {id:"Mice and rats",tag:"Mice",x:320,y:182,bg:"#f3b9a4",signs:"Droppings, gnaw marks, scratching in the ceiling at night.",now:"Seal up food. Don't sweep droppings dry. Wet them with disinfectant first.",
  art:`<path d="M60 82c-26 4-34 18-14 22" fill="none" stroke="#a65c4c" stroke-width="5" stroke-linecap="round"/><path d="M56 88c0-32 28-46 56-40 22 4 40 20 48 38-4 8-14 8-22 8H66c-6 0-10-2-10-6z" fill="#5b4a4a"/><circle cx="116" cy="46" r="14" fill="#5b4a4a"/><circle cx="116" cy="46" r="8" fill="#e98468"/><circle cx="138" cy="70" r="4" fill="#fff"/><circle cx="160" cy="86" r="4" fill="#d63a1f"/>`},
 {id:"Bed bugs",tag:"Bed bugs",x:228,y:290,bg:"#8fcac6",signs:"Dark specks on mattress seams, and itchy bites in the morning.",now:"Leave bedding in the room. Moving it can carry them through the house.",
  art:legs("#5e1c12")+`<ellipse cx="100" cy="66" rx="26" ry="32" fill="#a92c18"/><path d="M100 34c36 0 36 64 0 64z" fill="#84200f"/><path d="M77 56h46M75 68h50M79 80h42" stroke="#5e1c12" stroke-width="3"/><circle cx="100" cy="32" r="9" fill="#5e1c12"/>`},
 {id:"Ants",tag:"Ants",x:413,y:290,bg:"#d5eeea",signs:"A steady trail along a wall, sink or counter.",now:"Wipe up food and water. Don't spray the trail, as some colonies split up when sprayed.",
  art:legs("#0c2f36")+`<path d="m94 26-10-14M106 26l10-14" stroke="#0c2f36" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="33" r="12" fill="#0c2f36"/><ellipse cx="100" cy="57" rx="10" ry="13" fill="#15606a"/><ellipse cx="100" cy="88" rx="17" ry="21" fill="#0c2f36"/>`},
 {id:"Spiders",tag:"Spiders",x:228,y:420,bg:"#0b4650",signs:"Webs that come back in corners, closets and basements.",now:"Clear webs and clutter. Wear gloves when you move stored boxes.",
  art:`<path d="M100 0v40" stroke="#fff" stroke-width="2"/><path d="M88 56 62 30 44 48M84 64 50 56 36 78M86 74 56 84 50 106M112 56l26-26 18 18M116 64l34-8 14 22M114 74l30 10 6 22" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="100" cy="54" r="19" fill="#d63a1f"/><circle cx="100" cy="82" r="12" fill="#fff"/>`},
 {id:"Cockroaches",tag:"Cockroaches",x:413,y:420,bg:"#ffe3b0",signs:"Pepper-like droppings and a musty smell near the sink or stove.",now:"Clean up grease and fix drips. Skip foggers, which can push them deeper.",
  art:legs("#4a2417")+`<path d="M95 26C86 8 70 8 58 14M105 26c9-18 25-18 37-12" fill="none" stroke="#4a2417" stroke-width="3" stroke-linecap="round"/><ellipse cx="100" cy="68" rx="21" ry="38" fill="#8a4326"/><path d="M100 40c28 0 26 66 0 66z" fill="#6d311a"/><ellipse cx="100" cy="36" rx="17" ry="12" fill="#4a2417"/>`},
 {id:"Termites",tag:"Termites",x:320,y:527,bg:"#e98468",signs:"Mud tubes on the foundation, shed wings, wood that sounds hollow.",now:"Leave tubes and damaged wood in place. They show where termites are active.",
  art:`<path d="M-200 84h600v36h-600z" fill="#7a4433"/><path d="M-200 96H70q14-14 32 0h298M-200 108h320" stroke="#5a3226" stroke-width="4" fill="none"/><path d="M78 74 70 88M98 76v12M120 74l8 14" stroke="#7a4433" stroke-width="4"/><ellipse cx="82" cy="60" rx="32" ry="17" fill="#fff3d9"/><path d="M68 45v30M84 43v34M100 46v28" stroke="#e8cfa0" stroke-width="3"/><circle cx="122" cy="60" r="13" fill="#fff3d9"/><circle cx="142" cy="60" r="12" fill="#d9a06f"/><path d="m152 56 16-8M152 64l16 6" stroke="#5a3226" stroke-width="4" stroke-linecap="round"/>`},
 {id:"Wasps",tag:"Wasps",x:632,y:225,side:"r",bg:"#cfe9e5",signs:"Steady traffic in and out of one gap, eave or hole in the ground.",now:"Keep well away and don't block the opening. Keep pets indoors.",
  art:`<path d="M96 54C66 6 38 18 50 34s30 20 46 20zM108 54c10-46 42-44 38-26s-22 24-38 26z" fill="#fff" stroke="#0b4650" stroke-width="3"/><ellipse cx="78" cy="70" rx="34" ry="18" transform="rotate(-14 78 70)" fill="#f2b632"/><path d="m62 58 8 32M78 53l8 32" stroke="#0c2f36" stroke-width="9"/><path d="m46 78-14 8 16 2z" fill="#0c2f36"/><circle cx="116" cy="60" r="14" fill="#0c2f36"/><circle cx="138" cy="60" r="11" fill="#f2b632"/><path d="m142 50 14-12M146 54l16-6M108 72l-4 24M120 72l6 22" stroke="#0c2f36" stroke-width="4" stroke-linecap="round"/>`},
 {id:"Mosquitoes",tag:"Mosquitoes",x:8,y:566,side:"l",bg:"#1a6b74",signs:"Bites at dusk, and wrigglers in standing water.",now:"Empty buckets, saucers and gutters. Repeat every week.",
  art:`<path d="M98 54C70 4 44 12 56 32s28 22 42 22zM106 54c6-46 38-44 32-24s-20 24-32 24z" fill="#cfe9e5"/><path d="M92 62 44 86" stroke="#fff" stroke-width="10" stroke-linecap="round"/><circle cx="104" cy="58" r="13" fill="#fff"/><circle cx="124" cy="62" r="8" fill="#d63a1f"/><path d="m130 66 26 22" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M98 68 82 84l4 24M106 70l-2 18 10 20M112 68l14 16-2 24" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>`}
];

function pick(p) {
  $("f-name").textContent = p.id;
  $("f-signs").textContent = p.signs;
  $("f-now").textContent = p.now;
  $("f-cta").textContent = "Get help with " + p.id.toLowerCase();
  $("pest").value = p.id;
  document.querySelectorAll(".spot").forEach(b => b.setAttribute("aria-pressed", b.dataset.id === p.id));
}
for (const name of [...PESTS.map(p => p.id), "Not sure"]) $("pest").add(new Option(name, name));
for (const p of PESTS) {
  const b = el("button", p.tag);
  b.type = "button"; b.className = "spot " + (p.side || ""); b.dataset.id = p.id;
  b.style.left = p.x / 6.4 + "%"; b.style.top = p.y / 6 + "%";
  b.onclick = () => pick(p);
  $("house").append(b);
  const li = el("li"), a = el("a", "Get a quote for " + p.id.toLowerCase());
  li.innerHTML = `<svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid meet" style="background:${p.bg}" aria-hidden="true">${p.art}</svg>`;
  a.href = "#quote"; a.onclick = () => pick(p);
  li.append(el("h3", p.id), el("p", p.signs), a);
  $("grid").append(li);
}
pick(PESTS[4]);

// Business details: shown only when filled in config.js
if (S.phone) document.querySelectorAll("[data-call]").forEach(a => {
  a.href = "tel:" + S.phone.replace(/[^\d+]/g, ""); a.textContent = "Call " + S.phone; a.hidden = false;
});
for (const v of [S.serviceArea, S.hours, S.address, S.email]) if (v) $("facts").append(el("li", v));
$("foot").textContent = [S.serviceArea, S.license && "License " + S.license].filter(Boolean).join(" · ");
for (const s of S.social || []) if (/^https:\/\//.test(s.url)) { const a = el("a", s.name); a.href = s.url; $("foot").append(" ", a); }
if (S.reviews?.length) {
  $("reviews").hidden = false;
  for (const r of S.reviews) { const q = el("blockquote", r.text); q.append(el("cite", [r.name, r.source].filter(Boolean).join(", "))); $("rev").append(q); }
}
if (S.phone) {
  const j = el("script"); j.type = "application/ld+json";
  j.textContent = JSON.stringify({"@context":"https://schema.org","@type":"LocalBusiness",name:"Go Sentinel Pest",url:"https://gosentinelpest.com/",telephone:S.phone,email:S.email||undefined,address:S.address||undefined,areaServed:S.serviceArea||undefined});
  document.head.append(j);
}
$("yr").textContent = new Date().getFullYear();

$("form").onsubmit = async e => {
  e.preventDefault();
  const f = e.target, st = $("status"), btn = f.querySelector("button");
  if (!S.formEndpoint) {
    st.textContent = "Your request was not sent: this form isn't connected yet." + (S.phone ? " Please call " + S.phone + "." : "");
    return;
  }
  btn.disabled = true; st.textContent = "Sending...";
  try {
    const r = await fetch(S.formEndpoint, {method:"POST", body:new FormData(f), headers:{Accept:"application/json"}});
    if (!r.ok) throw 0;
    f.reset(); st.textContent = "Request sent. We'll be in touch about your quote.";
  } catch {
    st.textContent = "That didn't send. Your details are still here, so please try again" + (S.phone ? " or call " + S.phone : "") + ".";
  }
  btn.disabled = false;
};
// Hide the mobile bar while the form is on screen
new IntersectionObserver(([x]) => document.querySelector(".bar").classList.toggle("off", x.isIntersecting)).observe($("quote"));
}
