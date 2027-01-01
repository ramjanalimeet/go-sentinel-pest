// Builds every page into public/. Run: node build.mjs
import {mkdirSync, writeFileSync, rmSync} from "node:fs";
import {dirname} from "node:path";

const SITE = "https://gosentinelpest.com", TEL = "(833) 933-7378", TELHREF = "tel:+18339337378", MAIL = "contact@gosentinelpest.com";
const ask = (p = {}) => "/free-inspection/" + (Object.keys(p).length ? "?" + new URLSearchParams(p).toString().replace(/&/g, "&amp;") : "") + "#quote";
const li = a => a.map(x => `<li>${x}</li>`).join("");
const plain = s => s.replace(/<[^>]+>/g, "").replace(/&frac14;/g, "1/4");

/* ---------- content ---------- */
const AREAS = ["Fairfax County", "Loudoun County", "Prince William County", "Stafford County", "Manassas", "Manassas Park"];
const ALL3 = ["Essentials", "Shield 365", "Total Defense"], TOP2 = ["Shield 365", "Total Defense"];

const PLANS = {
  "Essentials": {sub: "Seasonal home care", price: "$45", fee: "$179 initial fee", items: ["3 home visits a year: spring, summer and fall", "Ants, spiders, crickets, centipedes and silverfish", "Exterior treatment, interior on request", "Exterior web and paper wasp nest removal"]},
  "Shield 365": {sub: "Year-round home care", price: "$55", fee: "$229 initial fee", deal: "Founding Members: $49.50 per month for 12 months, $206.10 initial fee", main: true, items: ["4 home visits a year, including winter", "Everything in Essentials", "Exterior rodent control, indoor on request", "Yellow jacket control", "Free return visits for covered pests and mice"]},
  "Total Defense": {sub: "Home and yard", price: "$99", fee: "$279 initial fee", deal: "Founding Members: $89.10 per month for 12 months, $251.10 initial fee", items: ["Everything in Shield 365", "7 mosquito or tick treatments, April to October", "Up to &frac14; acre of yard coverage"]}
};

const SERVICES = [
  {slug: "home-pest-control", name: "Home pest control", tag: "From $45 a month", short: "Seasonal or year-round plans for the pests that get into Northern Virginia homes.", h1: "Home pest control <em>in Northern Virginia</em>", lead: "Choose three seasonal visits or year-round protection. Every plan has a clear monthly price and starts with a free inspection."},
  {slug: "one-time-treatment", name: "One-time treatment", tag: "From $129", short: "One visit for an active problem, inside and out, with no ongoing agreement.", h1: "One-time pest treatment, <em>no agreement</em>", lead: "Strike Response is a single visit for an active pest problem, from $129. It covers the inside and outside of your home.", plan: "Strike Response"},
  {slug: "mosquito-tick-control", name: "Mosquito and tick control", tag: "From $79 per visit", short: "Seasonal yard treatments from April through October, for mosquitoes or ticks.", h1: "Mosquito and tick control <em>for your yard</em>", lead: "Yard Defense treats your outdoor space every 21 days from April through October, from $79 per visit.", plan: "Yard Defense"},
  {slug: "commercial-pest-control", name: "Commercial pest control", tag: "Quoted for your property", short: "Monthly, one-time or seasonal service, coordinated with your team.", h1: "Commercial pest control <em>that fits your day</em>", lead: "For hotels, restaurants, offices, retail, apartments and warehouses. We coordinate access with your team to limit disruption.", plan: "Commercial Shield"}
];

const PESTS = [
  {slug: "mice", id: "Mice", one: "mice", sum: "Droppings, gnaw marks, scratching in the attic at night.", signs: ["Small dark droppings, about the size of a grain of rice", "Gnaw marks on food packets, wood or wiring", "Scratching in walls or the attic, mostly at night", "Shredded paper or insulation used as a nest"], why: "Mice come in for food and warmth, and can fit through a gap about the width of a pencil. Common ways in are gaps around pipes, garage doors and vents.", now: ["Store food, including pet food, in hard containers", "Wet droppings with disinfectant before you wipe them up. Don't sweep or vacuum them dry", "Note where you find droppings, so we know where to look"], plans: TOP2, note: "Both plans include exterior rodent control, with indoor control on request, and free return visits for mice. Essentials does not include rodents. Rat infestations and sealing entry points are quoted separately."},
  {slug: "ants", id: "Ants", one: "ants", sum: "A steady trail along a wall, sink or counter.", signs: ["A steady trail along a wall, sink or counter", "Small piles of soil near cracks or paving", "Winged ants indoors", "Piles that look like sawdust, which can point to carpenter ants"], why: "Ants follow scent trails to food and water. The ones you see are workers, and the nest may be outside, under a slab or inside a wall.", now: ["Wipe the trail with soapy water", "Clear up crumbs, spills and pet food", "Avoid spraying the trail. Some colonies split up when sprayed"], plans: ALL3, note: "Winged ants can look like termites. If you find wings or damaged wood, keep a sample and tell us when you call."},
  {slug: "spiders", id: "Spiders", one: "spiders", sum: "Webs that come back in corners, closets and basements.", signs: ["Webs that return after you clear them", "Egg sacs in corners, closets or basements", "More spiders around outdoor lights and eaves"], why: "Spiders go where other insects are. A lot of spiders often means there is plenty for them to eat.", now: ["Clear webs and egg sacs with a vacuum", "Reduce clutter in basements and garages", "Wear gloves when you move firewood or stored boxes"], plans: ALL3, note: "All three plans include exterior web removal. Black widows live in Virginia. They are shiny black, often with a red mark underneath. Don't handle one, and get medical advice if you're bitten."},
  {slug: "silverfish", id: "Silverfish", one: "silverfish", sum: "Small, silvery, fast-moving insects in damp rooms.", signs: ["Small, silvery insects that run when a light goes on", "Uneven holes in paper, wallpaper or book bindings", "Yellowish marks on paper or fabric"], why: "Silverfish like damp, dark places such as bathrooms, basements and attics. They feed on starchy things, including paper and glue.", now: ["Run a fan or dehumidifier in damp rooms", "Fix leaks and dripping pipes", "Move books and papers off basement floors"], plans: ALL3, note: "Silverfish are covered by every home plan."},
  {slug: "crickets", id: "Crickets", one: "crickets", sum: "Chirping indoors after dark, or jumping insects in the basement.", signs: ["Chirping indoors after dark", "Jumping, humpbacked crickets in the basement. Camel crickets don't chirp", "Damaged fabric or paper in storage"], why: "Crickets are drawn to light, warmth and damp. They often come in under doors and through basement gaps.", now: ["Fit door sweeps and close gaps around basement windows", "Dry out damp basements and crawl spaces", "Switch off outdoor lights you don't need"], plans: ALL3, note: "Crickets are covered by every home plan."},
  {slug: "centipedes", id: "Centipedes", one: "centipedes", sum: "Quick, many-legged crawlers in basements and bathrooms.", signs: ["Fast, long-legged crawlers on walls or floors at night", "Sightings around drains, basements and crawl spaces"], why: "Centipedes need moisture and hunt other insects. Seeing them often can be a sign of damp, or of other pests.", now: ["Dry out damp areas with a fan or dehumidifier", "Clear leaves and mulch away from the foundation", "Seal cracks around the foundation and pipes"], plans: ALL3, note: "Centipedes are covered by every home plan."},
  {slug: "wasps", id: "Wasps", one: "wasps", sum: "Steady traffic to a nest under an eave, or to a hole in the ground.", signs: ["A papery nest under an eave, deck or porch roof", "Steady traffic in and out of one gap or hole in the ground", "More wasps around bins and outdoor food in late summer"], why: "Paper wasps build open nests under eaves. Yellow jackets often nest underground or inside walls, and defend the nest strongly.", now: ["Keep people and pets well away from the nest", "Don't block the entrance or knock the nest down", "If someone has trouble breathing or swelling of the face or throat after a sting, call 911"], plans: ALL3, note: "Paper wasp nest removal is in every home plan. Yellow jacket control needs Shield 365 or Total Defense. Removal is limited to accessible exterior nests up to 15 feet high. Bees are excluded."},
  {slug: "mosquitoes-and-ticks", id: "Mosquitoes or ticks", title: "Mosquitoes and ticks", one: "mosquitoes or ticks", sum: "Bites after time in the yard, near standing water or tall grass.", signs: ["Bites after time outdoors, mostly around dusk", "Wriggling larvae in standing water", "Ticks on pets or clothing after time in grass or woods"], why: "Mosquitoes breed in standing water, even a bottle cap of it. Ticks wait in tall grass, leaf litter and the edges of woods.", now: ["Empty buckets, saucers and birdbaths every week", "Keep grass short and clear leaf litter", "Check yourself, children and pets for ticks after time outside"], plans: ["Yard Defense", "Total Defense"], note: "You choose mosquito control or tick control. The starting rate and Total Defense both cover up to &frac14; acre. Larger yards and extra treatments are billed separately."}
];

const FAQ = {
  "Inspections and booking": [["Is the pest inspection free?", "Yes. Free pest inspections are an ongoing offer for everyone, with no purchase required."], ["Can I pay on this website?", "Current customers can open billing from the <a href=\"/customer-portal/\">customer portal</a> page. For new service, scheduling and payment are handled directly with Sentinel Pest Control."], ["Which areas do you serve?", "Fairfax, Loudoun, Prince William and Stafford counties, plus Manassas and Manassas Park."]],
  "Home plans": [["What are the plan terms?", "Essentials, Shield 365 and Total Defense are 12-month plans with an initial fee plus monthly billing. Rates are for detached homes up to 4,000 sq. ft."], ["How often do you visit?", "Essentials includes three quarterly visits, in spring, summer and fall. Shield 365 and Total Defense include four, including winter."], ["Are return visits included?", "Shield 365 and Total Defense include free return visits for covered pests and mice, beginning 30 days after service. With Essentials, additional visits are billed separately."], ["What does a one-time visit include?", "Strike Response includes one interior and exterior treatment for common household pests. Specialty treatments and follow-up visits are billed separately."], ["What is the Founding Member Discount?", "The first 150 qualifying customers get 10% off the initial service and the first 12 monthly payments, plus a three-year base price lock, on Shield 365 and Total Defense. An annual service agreement and additional restrictions apply."]],
  "Yard, wasps and business": [["Do yard plans cover both mosquitoes and ticks?", "You choose mosquito or tick control. Yard Defense treatments are every 21 days from April through October. Total Defense includes seven monthly treatments over the same months."], ["What about wasp nests and bees?", "Nest removal is limited to accessible exterior wasp nests up to 15 feet high. Bees are excluded."], ["Do you work with commercial properties?", "Yes. Commercial Shield offers monthly visits, Commercial Strike is a one-time service, and Outdoor Defense offers seasonal mosquito or tick treatment. Quotes are based on the property, pests and service frequency."]]
};
const faqAll = Object.values(FAQ).flat(), faqs = (...n) => n.map(i => faqAll[i]);

/* ---------- parts ---------- */
const ICON = {"badge-dollar-sign": "<path d=\"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76\" /><path d=\"M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8\" /><path d=\"M12 18V6\" />", "circle-check": "<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m16 9-5.5 5.5L8 12\" />", "clipboard-list": "<rect width=\"8\" height=\"4\" x=\"8\" y=\"2\" rx=\"1\" ry=\"1\" /><path d=\"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2\" /><path d=\"M12 11h4\" /><path d=\"M12 16h4\" /><path d=\"M8 11h.01\" /><path d=\"M8 16h.01\" />", "mail": "<path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\" /><rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\" />", "map-pin": "<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\" /><circle cx=\"12\" cy=\"10\" r=\"3\" />", "phone": "<path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\" />", "shield-check": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" /><path d=\"m9 12 2 2 4-4\" />", "users": "<path d=\"M14 22v-1a3 3 0 0 0-3-3H5a3 3 0 0 0-3 3v1\" /><path d=\"M22 16v-1a3 3 0 0 0-3-3h-4\" /><circle cx=\"16\" cy=\"5\" r=\"3\" /><circle cx=\"8\" cy=\"11\" r=\"3\" />", "zap": "<path d=\"M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z\" />", "leaf": "<path d=\"M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20\" /> <path d=\"M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13\" />", "building-2": "<path d=\"M10 12h4\" /> <path d=\"M10 8h4\" /> <path d=\"M14 21v-3a2 2 0 0 0-4 0v3\" /> <path d=\"M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2\" /> <path d=\"M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16\" />", "store": "<path d=\"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5\" /> <path d=\"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244\" /> <path d=\"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05\" />", "utensils": "<path d=\"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2\" /> <path d=\"M7 2v20\" /> <path d=\"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7\" />", "hotel": "<path d=\"M10 22v-6.57\" /> <path d=\"M12 11h.01\" /> <path d=\"M12 7h.01\" /> <path d=\"M14 15.43V22\" /> <path d=\"M15 16a5 5 0 0 0-6 0\" /> <path d=\"M16 11h.01\" /> <path d=\"M16 7h.01\" /> <path d=\"M8 11h.01\" /> <path d=\"M8 7h.01\" /> <rect x=\"4\" y=\"2\" width=\"16\" height=\"20\" rx=\"2\" />", "building": "<path d=\"M12 10h.01\" /> <path d=\"M12 14h.01\" /> <path d=\"M12 6h.01\" /> <path d=\"M16 10h.01\" /> <path d=\"M16 14h.01\" /> <path d=\"M16 6h.01\" /> <path d=\"M8 10h.01\" /> <path d=\"M8 14h.01\" /> <path d=\"M8 6h.01\" /> <path d=\"M9 22v-3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3\" /> <rect x=\"4\" y=\"2\" width=\"16\" height=\"20\" rx=\"2\" />", "warehouse": "<path d=\"M18 21V10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1v11\" /> <path d=\"M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 1.132-1.803l7.95-3.974a2 2 0 0 1 1.837 0l7.948 3.974A2 2 0 0 1 22 8z\" /> <path d=\"M6 13h12\" /> <path d=\"M6 17h12\" />", "camera": "<path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\" /> <circle cx=\"12\" cy=\"13\" r=\"3\" />", "package": "<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\" /> <path d=\"M12 22V12\" /> <polyline points=\"3.29 7 12 12 20.71 7\" /> <path d=\"m7.5 4.27 9 5.15\" />", "paw-print": "<circle cx=\"11\" cy=\"4\" r=\"2\" /> <circle cx=\"18\" cy=\"8\" r=\"2\" /> <circle cx=\"20\" cy=\"16\" r=\"2\" /> <path d=\"M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045q-.64-2.065-2.7-2.705A3.5 3.5 0 0 1 5.5 10Z\" />", "search": "<path d=\"m21 21-4.34-4.34\" /> <circle cx=\"11\" cy=\"11\" r=\"8\" />", "message-square": "<path d=\"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z\" />", "calendar-days": "<path d=\"M8 2v3\" /> <path d=\"M16 2v3\" /> <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" /> <path d=\"M3 9h18\" /> <path d=\"M8 13h.01\" /> <path d=\"M12 13h.01\" /> <path d=\"M16 13h.01\" /> <path d=\"M8 17h.01\" /> <path d=\"M12 17h.01\" /> <path d=\"M16 17h.01\" />", "arrow-right": "<path d=\"M5 12h14\" /> <path d=\"m12 5 7 7-7 7\" />", "arrow-up": "<path d=\"m5 12 7-7 7 7\" /> <path d=\"M12 19V5\" />", "house": "<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" /> <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />", "log-out": "<path d=\"m16 17 5-5-5-5\" /> <path d=\"M21 12H9\" /> <path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\" />", "clock": "<circle cx=\"12\" cy=\"12\" r=\"10\" /> <path d=\"M12 6v6l4 2\" />", "key-round": "<path d=\"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z\" /> <circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />"};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
const btn = (href, text, cls = "") => `<a class="btn ${cls}" href="${href}">${text}</a>`;
const call = (cls = "") => `<a class="btn ${cls}" href="${TELHREF}">${ic("phone")}Call ${TEL}</a>`;
const pic = (n, alt, w, h, cls = "") => `<img${cls ? ` class="${cls}"` : ""} src="/assets/img/${n}.webp" alt="${alt}" width="${w}" height="${h}" loading="lazy">`;
const thumb = n => `<img src="/assets/img/${n}-s.webp" alt="" width="96" height="96" loading="lazy">`;
const PHOTO = {mice: "A brown mouse in dry straw", ants: "Two ants on a wooden board", spiders: "A spider hanging from a thread", silverfish: "Pipes under a sink, the kind of damp spot silverfish like", crickets: "A black cricket on a leaf", centipedes: "A centipede on a pale wall", wasps: "A wasp on a paper nest", "mosquitoes-and-ticks": "A mosquito on skin", "home-pest-control": "A brick two-storey home with a front lawn", "one-time-treatment": "A man in a white polo shirt checking the base of a bathroom wall", "mosquito-tick-control": "A family playing in their yard", "commercial-pest-control": "A restaurant dining room by the window", family: "A family sitting together on a sofa", homes: "A suburban neighborhood seen from above", visit: "A man in a white polo shirt shaking hands with a woman at a front door"};
const head = (h, lead = "", extra = "") => `<div class="head"><div><h2>${h}</h2>${lead ? `<p class="lead">${lead}</p>` : ""}</div>${extra}</div>`;

const FOUND = {"Shield 365": ["$49.50", "$206.10 initial fee"], "Total Defense": ["$89.10", "$251.10 initial fee"]};
const plan = (n, p = PLANS[n]) => `<article${p.main ? ' class="main"' : ""}><h3>${n}</h3><p>${p.sub}</p><p class="price"><b${FOUND[n] ? ` data-was="${p.price}" data-now="${FOUND[n][0]}"` : ""}>${p.price}</b> per month</p><p class="fee"${FOUND[n] ? ` data-was="${p.fee}" data-now="${FOUND[n][1]}"` : ""}>${p.fee}</p>${btn(ask({plan: n}), "Choose " + n, p.main ? "" : "ghost")}<ul class="yes">${li(p.items)}</ul></article>`;
const plans = `<div class="swap" role="group" aria-label="Prices to show" hidden><button type="button" aria-pressed="true">Standard price</button><button type="button" aria-pressed="false">Founding Member, first year</button></div><div class="cards">${Object.keys(PLANS).map(n => plan(n)).join("")}</div>
<p class="small">Free return visits begin 30 days after service. Rat infestations and sealing entry points are quoted separately. Larger yards and additional treatments are billed separately. The Founding Member Discount is for the first 150 qualifying customers on Shield 365 or Total Defense, for 12 months.</p>`;
const faqList = a => `<div class="qa">${a.map(([q, t], i) => `<details${i ? "" : " open"}><summary>${q}</summary><p>${t}</p></details>`).join("")}</div>`;
const faqSide = (h, a) => `<section class="band faq"><div><h2>${h}</h2><p class="lead">Can't find your answer? Call us and ask.</p><div class="row">${call("ghost")}</div><p><a class="more" href="/faq/">See all questions</a></p></div>${faqList(a)}</section>`;
const svcCards = (skip = "") => `<ul class="svc">${SERVICES.filter(s => s.slug !== skip).map(s => `<li><a href="/services/${s.slug}/">${pic(s.slug, PHOTO[s.slug], 1000, 800)}<span class="tag">${s.tag.startsWith("Quoted") ? "By quote" : s.tag}</span><span class="txt"><strong>${s.name}</strong><span>${s.short}</span></span></a></li>`).join("")}</ul>`;
const pestCards = list => `<ul class="pests">${list.map(p => `<li><a href="/pests/${p.slug}/">${pic(p.slug, PHOTO[p.slug], 1000, 700)}<strong>${p.title || p.id}</strong><span>${p.sum}</span></a></li>`).join("")}</ul>`;
const areaChips = `<ul class="chips">${li(AREAS)}</ul>`;
const visit = `<section class="band soft">${head("What happens at your free inspection", "No fee, and nothing you have to buy.", btn(ask(), "Get my free inspection"))}
<ol class="steps"><li>${pic("call", "A woman on the phone in her kitchen", 800, 560)}<h3>Tell us what you saw</h3><p>Send a request or call. We'll contact you to arrange a time.</p></li><li>${pic("inspect", "An inspector with a clipboard checking a door frame", 800, 560)}<h3>We take a closer look</h3><p>We inspect the accessible areas you're worried about, identify visible pest activity and look for likely entry points.</p></li><li>${pic("visit", PHOTO.visit, 800, 560)}<h3>You decide what's next</h3><p>You get treatment recommendations and an estimate, with no obligation.</p></li></ol></section>`;
const founding = `<section class="band"><div class="founding">${pic("family", PHOTO.family, 1000, 800)}<div><h2>Join early and <em>save 10%</em> for your first year</h2><p>For the first 150 qualifying customers on Shield 365 or Total Defense.</p><dl><div><dt>$88.90</dt><dd>saved on Shield 365</dd></div><div><dt>$146.70</dt><dd>saved on Total Defense</dd></div><div><dt>3 years</dt><dd>base price locked in</dd></div></dl>${btn(ask({plan: "Shield 365", founding: "yes"}), "Claim my discount", "dark")}<p class="small">Annual service agreement required. The discount applies to the initial service and the first 12 monthly payments. Regular base rates apply after that, during the three-year base price lock. Standard pricing applies to detached homes up to 4,000 sq. ft. Additional restrictions apply.</p></div></div></section>`;
const areas = `<section class="band local"><img src="/assets/truck.jpg" alt="White Sentinel Pest Control service truck parked outside a brick house at dusk" width="1254" height="448" loading="lazy"><div><h2>Your neighborhood is on our watch</h2><p class="lead">Locally owned, serving homes and businesses across Northern Virginia.</p>${areaChips}<a class="more" href="/service-areas/">See our service areas</a></div></section>`;

const SERVICE_NAMES = ["Not sure", ...Object.keys(PLANS), "Yard Defense", "Strike Response", "Commercial Shield", "Commercial Strike", "Outdoor Defense"];
const PEST_NAMES = ["Not sure", ...PESTS.map(p => p.id), "Something else"];
const opts = (a, on) => a.map(x => `<option${x === on ? " selected" : ""}>${x}</option>`).join("");
const consent = `<label class="check"><input type="checkbox" name="consent" value="yes" required><span>Sentinel Pest Control may contact me about this request. I've read the <a href="/privacy/" target="_blank">privacy policy</a>.</span></label>
    <input class="trap" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">`;
const who = `<label>Full name<input class="i-user" name="name" autocomplete="name" maxlength="200" placeholder="Your name" required></label>
      <label>Phone number<input class="i-phone" name="phone" type="tel" autocomplete="tel" placeholder="(703) 555-0123" pattern="[0-9+\\(\\)\\-. ]{10,}" title="Phone number with area code" required></label>
      <label>ZIP code<input class="i-pin" name="zip" inputmode="numeric" autocomplete="postal-code" placeholder="22030" pattern="[0-9]{5}" maxlength="5" title="5-digit ZIP code" required></label>
      <label>Email <small>(optional)</small><input class="i-mail" name="email" type="email" autocomplete="email" maxlength="200" placeholder="you@example.com"></label>`;
const form = (planName = "Not sure") => `<form id="quote">
    <div><h2>Get your free inspection</h2><p>Tell us what you saw and we'll contact you.</p></div>
    <div class="two">
      ${who}
      <label>What did you see?<select class="i-bug" name="pest">${opts(PEST_NAMES)}</select></label>
      <label>Service<select class="i-shield" name="plan">${opts(SERVICE_NAMES, planName)}</select></label>
    </div>
    <label>Message <small>(optional)</small><textarea name="comments" rows="2" maxlength="2000" placeholder="Where you saw it, pets, type of property"></textarea></label>
    <label class="check" data-founding hidden><input type="checkbox" name="founding" value="yes"><span>I'm interested in the Founding Member Discount</span></label>
    ${consent}
    <button class="btn" disabled>Request my free inspection</button>
    <p id="status" role="status"></p>
    <p class="small">No purchase required. A request does not confirm an appointment.</p>
  </form>`;

// Booking pop-up, all on one page. Opens from every "free inspection" link; without JavaScript those links go to the form page.
const row = ([v, t, s, p, now]) => `<label><input type="radio" name="plan" value="${v}"${v === "Not sure" ? " checked" : ""}><span><strong>${t}</strong><small>${s}</small><b>${now ? `<span data-was="${p}" data-now="${now}">${p}</span>` : p}${PLANS[v] ? "<i>/mo</i>" : ""}</b></span></label>`;
const booking = `<dialog id="book" aria-labelledby="book-t"><form id="bform">
  <div class="bhead"><h2 id="book-t" tabindex="-1">Book your free inspection</h2><a href="${TELHREF}" aria-label="Call ${TEL}">${ic("phone")}<span>${TEL}</span></a><button type="button" class="x" data-close aria-label="Close"></button></div>
  <div class="bcols">
  <div class="pick"><h3><i>1</i>Choose a service</h3>
    <fieldset><legend>Choose a service</legend>
      ${row(["Not sure", "I'm not sure yet", "Inspect first, then recommend", "Free"])}
      <h4>Home plans</h4>
      ${Object.entries(PLANS).map(([n, p]) => row([n, n, p.sub, p.price, p.deal?.match(/\$[\d.]+/)[0]])).join("")}
      <h4>Other services</h4>
      ${[["Yard Defense", "Yard Defense", "Mosquito or tick control", "<i>from </i>$79"], ["Strike Response", "Strike Response", "One-time visit", "<i>from </i>$129"], ["Commercial Shield", "Commercial", "For your business", "Quote"]].map(row).join("")}
    </fieldset><p class="note"></p></div>
  <div class="when"><h3><i>2</i>Pick a day</h3><input type="hidden" name="date">
    <div class="chead"><strong id="c-month" aria-live="polite"></strong><button type="button" id="c-prev" aria-label="Previous month"></button><button type="button" id="c-next" aria-label="Next month"></button></div>
    <div class="cgrid" id="c-grid" role="group" aria-labelledby="c-month"></div>
    <button type="button" id="c-any" aria-pressed="true">Any day works</button>
    <fieldset class="pills"><legend>Time of day</legend><div>${["Any time", "Morning", "Afternoon"].map((x, i) => `<label><input type="radio" name="time" value="${x}"${i ? "" : " checked"}><span>${x}</span></label>`).join("")}</div></fieldset></div>
  <div class="fill"><h3><i>3</i>Your details</h3><div class="two">
      ${who}</div>
    <label>What did you see?<select class="i-bug" name="pest">${opts(PEST_NAMES)}</select></label>
    <label>Anything we should know? <small>(optional)</small><textarea name="comments" rows="3" maxlength="2000" placeholder="Where you saw it, pets, type of property"></textarea></label>
    <label class="check" data-founding hidden><input type="checkbox" name="founding" value="yes"><span>I want the Founding Member Discount, 10% off the first year</span></label>
    ${consent}</div>
  </div>
  <div class="bfoot"><p id="b-status" role="status"></p><p class="sum" aria-live="polite"><b id="s-plan"></b><span id="s-when"></span></p><p class="note"></p><button class="btn" id="b-send">Request my free inspection</button></div>
</form>
<div class="done" id="b-ok" hidden><button type="button" class="x" data-close aria-label="Close"></button><i></i><h2 tabindex="-1">Request received</h2><p class="lead" id="b-done"></p><div class="row"><button type="button" class="btn" data-close>Done</button>${call("ghost")}</div></div></dialog>`;

const crumbs = c => `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a>${c.map(([t, u]) => u ? `<a href="${u}">${t}</a>` : `<span aria-current="page">${t}</span>`).join("")}</nav>`;
const top = (c, h1, lead, extra = "", photo = "", aside = "") => `<section class="phero${photo ? " has" : ""}"><div class="band"><div>${crumbs(c)}<h1>${h1}</h1><p class="lead">${lead}</p>${extra}</div>${aside}</div>${photo ? `<img src="${photo === "truck" ? "/assets/truck.jpg" : `/assets/img/${photo}.webp`}" alt="${PHOTO[photo] || "Sentinel Pest Control service truck"}" width="1000" height="800" fetchpriority="high">` : ""}</section>`;
const ctas = `<div class="row">${btn(ask(), "Get my free inspection")}${call("ghost")}</div>`;

/* ---------- page shell ---------- */
const MEGA = {
  services: `<div class="mega"><div class="mgrid four">${SERVICES.map(s => `<a href="/services/${s.slug}/">${thumb(s.slug)}<span><strong>${s.name}</strong><small>${s.short}</small><b>${s.tag}</b></span></a>`).join("")}</div><div class="promo"><h2>Save 10% in your first year</h2><p>Founding Member offer for the first 150 qualifying customers.</p>${btn("/founding-member/", "See the offer")}<a class="more" href="/services/">All services</a></div></div>`,
  pests: `<div class="mega"><div class="mgrid">${PESTS.map(p => `<a href="/pests/${p.slug}/">${thumb(p.slug)}<span><strong>${p.title || p.id}</strong><small>${p.sum}</small></span></a>`).join("")}</div><div class="promo"><h2>Not sure what it is?</h2><p>Tell us what you saw. The inspection is free.</p>${btn(ask(), "Get my free inspection")}<a class="more" href="/pests/">All pests</a></div></div>`
};
const NAV = [["Home", "/"], ["Services", "/services/", "services", SERVICES.map(s => [s.name, `/services/${s.slug}/`]).concat([["Founding Member offer", "/founding-member/"]])], ["Pests", "/pests/", "pests", PESTS.map(p => [p.title || p.id, `/pests/${p.slug}/`])], ["Service areas", "/service-areas/"], ["About", "/about/"], ["FAQ", "/faq/"], ["Contact", "/free-inspection/"]];
const logo = f => `<a class="logo" href="/"><img src="/assets/${f}.png" alt="Sentinel Pest Control, home" width="389" height="104"></a>`;
const cur = (u, path) => (u === "/" ? path === u : path.startsWith(u)) ? ' aria-current="true"' : "";
const shell = ({path, title, desc, body, ld = [], hero, noindex, own = ""}) => {
  const url = SITE + path;
  const data = [{"@context": "https://schema.org", "@type": "LocalBusiness", "@id": SITE + "/#business", name: "Sentinel Pest Control", url: SITE + "/", image: SITE + "/assets/truck.jpg", telephone: TEL, email: MAIL, areaServed: AREAS.map(a => a + ", VA")}, ...ld];
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/truck.jpg">
<meta name="theme-color" content="#0a0a0a">
<link rel="icon" href="/assets/shield.png">
<link rel="preload" href="/assets/hanken.woff2" as="font" type="font/woff2" crossorigin>${hero ? '\n<link rel="preload" href="/assets/img/hero.webp" as="image">' : ""}
<link rel="stylesheet" href="/styles.css">${own && `\n<link rel="stylesheet" href="/${own}.css">`}
<script type="application/ld+json">${JSON.stringify(data)}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="top"><div><a href="/founding-member/"><b>Founding Member Special:</b> 10% off your first year</a><p><a href="/service-areas/">${ic("map-pin")}Serving Northern Virginia</a><a href="/customer-portal/">${ic("users")}Customer portal</a></p></div></div>
<header class="site"><div>
  ${logo("logo")}
  <nav aria-label="Main">${NAV.map(([t, u, m]) => m ? `<div class="drop"><a href="${u}"${cur(u, path)}>${t}</a>${MEGA[m]}</div>` : `<a href="${u}"${cur(u, path)}>${t}</a>`).join("")}</nav>
  <div class="acts"><a class="phone" href="${TELHREF}" aria-label="Call ${TEL}">${ic("phone")}<span>${TEL}</span></a>
  <a class="btn" href="${ask()}">Free inspection</a>
  <details class="menu"><summary aria-label="Menu"></summary><nav aria-label="Mobile">${NAV.map(([t, u, m, sub]) => sub ? `<details><summary>${t}</summary><a href="${u}">All ${t.toLowerCase()}</a>${sub.map(([a, b]) => `<a href="${b}">${a}</a>`).join("")}</details>` : `<a href="${u}">${t}</a>`).join("")}<a href="/customer-portal/">Customer portal</a><div class="mcta">${btn(ask(), "Get my free inspection")}${call("ghost")}</div></nav></details></div>
</div></header>

<main id="main">
${body}
</main>

<footer><div class="band">
${["/free-inspection/", "/customer-portal/"].includes(path) ? "" : `<div class="fcta"><div><p>$0 inspection fee</p><h2>Saw something? <em>Let us take a look.</em></h2></div><div class="row">${btn(ask(), "Get my free inspection" + ic("arrow-right"))}${call("line")}</div></div>`}
<div class="fcols">
  <div class="fbrand">${logo("logo-white")}<p>Locally owned pest control for homes, yards and businesses in Northern Virginia.</p><div class="lic">${ic("shield-check")}<span><b>Licensed in Virginia</b>Pesticide Business #17232</span></div></div>
  <div><h2>Services</h2><ul>${SERVICES.map(s => `<li><a href="/services/${s.slug}/">${s.name}</a></li>`).join("")}<li><a href="/founding-member/">Founding Member offer</a></li><li><a class="all" href="/services/">All services${ic("arrow-right")}</a></li></ul></div>
  <div><h2>Pests</h2><ul>${PESTS.map(p => `<li><a href="/pests/${p.slug}/">${p.title || p.id}</a></li>`).join("")}</ul></div>
  <div><h2>Service areas</h2><ul>${AREAS.map(a => `<li><a href="/service-areas/">${a}</a></li>`).join("")}<li><a class="all" href="/service-areas/">Check your area${ic("arrow-right")}</a></li></ul></div>
  <div class="ftouch"><h2>Get in touch</h2><ul><li><a href="${TELHREF}">${ic("phone")}<span><b>${TEL}</b>Call us</span></a></li><li><a href="mailto:${MAIL}">${ic("mail")}<span><b>${MAIL}</b>Email us</span></a></li><li><a href="${ask()}">${ic("calendar-days")}<span><b>Free inspection</b>Pick a day that suits you</span></a></li><li><a href="/customer-portal/">${ic("users")}<span><b>Customer portal</b>For current customers</span></a></li></ul></div>
</div>
<div class="fend"><p>&copy; ${new Date().getFullYear()} Sentinel Pest Control. All rights reserved.</p><nav aria-label="More"><a href="/about/">About</a><a href="/faq/">FAQ</a><a href="/free-inspection/">Contact</a><a href="/privacy/">Privacy</a><a href="#">Back to top${ic("arrow-up")}</a></nav></div>
</div></footer>
<div class="bar"><a class="btn white" href="${TELHREF}">${ic("phone")}Call now</a><a class="btn" href="${ask()}">Free inspection</a></div>
${booking}
<script src="/config.js"></script>
<script src="/app.js"></script>${own && `\n<script src="/${own}.js"></script>`}
</body>
</html>
`;
};
const crumbLd = (c, path) => ({"@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", "/"], ...c].map(([t, u], i) => ({"@type": "ListItem", position: i + 1, name: t, item: SITE + (u || path)}))});
const serviceLd = s => ({"@context": "https://schema.org", "@type": "Service", name: s.name, description: s.short, provider: {"@id": SITE + "/#business"}, areaServed: "Northern Virginia"});

/* ---------- pages ---------- */
const pages = [];
const add = p => pages.push(p);
const inner = (path, title, desc, c, body, extra = {}) => add({path, title, desc, body, ld: [crumbLd(c, path), ...(extra.ld || [])], ...(extra.noindex && {noindex: true}), own: extra.own});
const facts = a => `<ul class="facts">${a.map(([i, b, t]) => `<li>${ic(i)}<span><b>${b}</b>${t}</span></li>`).join("")}</ul>`;

add({path: "/", hero: true, title: "Sentinel Pest Control | Northern Virginia", desc: `Pest control for homes and businesses in Northern Virginia. Free inspections, plans from $45 a month, VA license #17232. Call ${TEL}.`, body: `<section class="hero"><div class="band">
  <div class="pitch">
    <p class="badge">${ic("shield-check")}Locally owned, VA license #17232</p>
    <h1>Pest control for <em>Northern Virginia</em> homes and businesses</h1>
    <p class="lead">Start with a free inspection. We find the problem, explain your options and give you an estimate with no obligation.</p>
    <div class="row">${btn(ask(), "Get my free inspection")}${call("line")}</div>
    <p class="proof"><span>$0 inspection fee</span><span>Plans from $45 a month</span><span>One-time visits available</span></p>
  </div>
  <div class="film"><button type="button" id="play"><img src="/assets/img/film.webp" alt="" width="1280" height="720" fetchpriority="high"><i></i><span>See how we work<small>1 min video</small></span></button><video id="video" hidden aria-label="One-minute video: how Sentinel Pest Control works" controls preload="none" playsinline poster="/assets/img/film.webp" width="1920" height="1080"><source src="/assets/how-it-works.mp4" type="video/mp4"><track kind="captions" src="/assets/how-it-works.vtt" srclang="en" label="English"></video></div>
</div></section>
<section class="saw band" aria-labelledby="saw-h"><div><h2 id="saw-h">What did you see?</h2><ul>${PESTS.map(p => `<li><a href="${ask({pest: p.id})}">${thumb(p.slug)}<span>${p.slug === "mosquitoes-and-ticks" ? "Mosquitoes" : p.id}</span></a></li>`).join("")}<li><a href="${ask()}"><i>?</i><span>Not sure</span></a></li></ul></div></section>
<section class="band tight">${facts([["shield-check", "Free return visits", "on Shield 365 and Total Defense"], ["badge-dollar-sign", "3-year price lock", "for Founding Members"], ["circle-check", "Licensed", "VA Pesticide Business #17232"], ["clipboard-list", "No agreement", "needed for one-time visits"]])}</section>
<section class="band">${head("Pick the service that fits your property", "Every one starts with a free inspection.", `<a class="more" href="/services/">Compare all services</a>`)}${svcCards()}</section>
${visit}
<section class="band" id="plans">${head("Prices you can see before you call", "Rates are for detached homes up to 4,000 sq. ft. All three are 12-month plans with an initial fee.")}${plans}</section>
${founding}
<section class="band soft">${head("Know what you're dealing with", "Choose a pest for the signs, what to do right now and which plan covers it.")}${pestCards(PESTS)}</section>
<section class="reviews band" id="reviews" hidden><h2>What customers say</h2><div id="rev"></div></section>
${areas}
${faqSide("Questions people ask first", faqs(0, 3, 4, 5))}
`});

inner("/services/", "Pest control services | Sentinel Pest Control", "Home plans, one-time treatments, mosquito and tick control, and commercial pest control across Northern Virginia.", [["Services"]],
  top([["Services"]], "Pest control services <em>in Northern Virginia</em>", "Ongoing plans, single visits, yard treatments and commercial service. Each one starts with a free inspection.", ctas, "home-pest-control") +
  `<section class="band">${svcCards()}</section>
<section class="band soft">${head("Compare our home plans")}${compare()}</section>${visit.replace("band soft", "band")}${founding}`);

function compare() {
  const rows = [["Monthly price", "$45", "$55", "$99"], ["Initial fee", "$179", "$229", "$279"], ["Home visits a year", "3", "4", "4"], ["Ants, spiders, crickets, centipedes, silverfish", 1, 1, 1], ["Paper wasp nest removal", 1, 1, 1], ["Rodent control", 0, 1, 1], ["Yellow jacket control", 0, 1, 1], ["Free return visits", 0, 1, 1], ["Mosquito or tick treatments", 0, 0, "7 a year"]];
  const c = v => v === 1 ? '<span class="y">Included</span>' : v === 0 ? '<span class="n">Not included</span>' : v;
  return `<div class="tbl cmp"><table><thead><tr><th scope="col">What you get</th>${ALL3.map(n => `<th scope="col">${n}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((v, i) => `<td data-l="${ALL3[i]}">${c(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
const three = (a, cls = "") => `<ul class="three ${cls}">${a.map(([i, h, t, l, p]) => `<li>${ic(i)}<h3>${h}</h3><p>${t}</p>${l ? `<a class="more" href="${ask({plan: p})}">${l}</a>` : ""}</li>`).join("")}</ul>`;
const two = (a, b) => `<section class="band duo"><div class="box dark"><h2>What's included</h2><ul class="yes">${li(a)}</ul></div><div class="box"><h2>Good to know</h2><ul class="dot">${li(b)}</ul></div></section>`;
const svcBody = {
  "home-pest-control": `<section class="band">${head("Three plans, clear monthly prices", "Rates are for detached homes up to 4,000 sq. ft. All three are 12-month plans with an initial fee.")}${plans}</section><section class="band soft">${head("Compare the plans side by side")}${compare()}</section>${founding}${visit}${faqSide("Home plan questions", faqs(3, 4, 5, 7))}`,
  "one-time-treatment": two(["One visit, inside and outside your home", "Treatment for common household pests", "No ongoing service agreement"], ["Prices start at $129 per visit", "Follow-up visits are billed separately", "Specialty treatments are billed separately"]) + `<section class="band soft">${head("One visit or a plan?")}${three([["zap", "Choose one visit", "You have one active problem now and don't want an agreement.", "Book one visit", "Strike Response"], ["leaf", "Choose Essentials", "Pests come back each season. Three visits a year, for $45 a month.", "Ask about Essentials", "Essentials"], ["shield-check", "Choose Shield 365", "You want year-round cover, rodent control and free return visits, for $55 a month.", "Ask about Shield 365", "Shield 365"]])}</section>${visit.replace("band soft", "band")}${faqSide("One-time visit questions", faqs(6, 0, 1))}`,
  "mosquito-tick-control": two(["A treatment every 21 days, April through October", "Your choice of mosquito or tick control", "Up to &frac14; acre per visit at the starting rate", "Available without a home plan"], ["Prices start at $79 per visit", "Larger areas get a custom quote", "Additional treatments are billed separately"]) + `<section class="band soft">${head("Yard only, or home and yard?")}${three([["leaf", "Yard Defense", "Yard treatments only, from $79 per visit.", "Ask about Yard Defense", "Yard Defense"], ["house", "Total Defense", "Everything in Shield 365 plus seven yard treatments, for $99 a month.", "Ask about Total Defense", "Total Defense"], ["building-2", "Outdoor Defense", "For businesses, timed around outdoor dining, events and grounds care.", "Ask about Outdoor Defense", "Outdoor Defense"]])}<p><a class="more" href="/pests/mosquitoes-and-ticks/">How to cut mosquitoes and ticks yourself</a></p></section>${faqSide("Yard treatment questions", faqs(8, 0, 2))}`,
  "commercial-pest-control": `<section class="band">${head("Three ways to work with us")}${three([["calendar-days", "Commercial Shield", "Monthly visits. We review staff reports, inspect areas with repeated activity, treat covered pests and flag maintenance needs.", "Request a monthly plan", "Commercial Shield"], ["zap", "Commercial Strike", "One targeted visit. We identify the pest, treat accessible problem areas and explain what to monitor next.", "Request a one-time visit", "Commercial Strike"], ["leaf", "Outdoor Defense", "Seasonal mosquito or tick treatments for patios, landscaping and paths, timed around your events and grounds care.", "Request a seasonal plan", "Outdoor Defense"]])}</section><section class="band soft">${head("Businesses we work with", "Quotes are based on the property, pests and service frequency, so you know what is included before work begins.")}<ul class="kinds">${[["hotel", "Hotels and hospitality"], ["utensils", "Restaurants and cafes"], ["building-2", "Offices"], ["store", "Retail"], ["building", "Apartments"], ["warehouse", "Warehouses"]].map(([i, t]) => `<li>${ic(i)}<h3>${t}</h3></li>`).join("")}</ul></section>${faqSide("Commercial questions", faqs(10, 2, 1))}`
};
for (const s of SERVICES) {
  const path = `/services/${s.slug}/`, c = [["Services", "/services/"], [s.name]];
  inner(path, `${s.name} in Northern Virginia | Sentinel Pest Control`, `${plain(s.lead)}`.slice(0, 158), c,
    top(c, s.h1, s.lead, `<div class="row">${btn(ask(s.plan ? {plan: s.plan} : {}), "Get my free inspection")}${call("ghost")}</div><p class="proof"><span>${s.tag}</span><span>$0 inspection fee</span><span>VA license #17232</span></p>`, s.slug) + svcBody[s.slug] + `<section class="band">${head("Other services")}${svcCards(s.slug)}</section>`, {ld: [serviceLd(s)]});
}

inner("/pests/", "Pests we handle | Sentinel Pest Control", "Signs of mice, ants, spiders, silverfish, crickets, centipedes, wasps, mosquitoes and ticks, what to do now, and which plan covers them.", [["Pests"]],
  top([["Pests"]], "Find out <em>what you're dealing with</em>", "Choose a pest for the signs to look for, what to do right now and which plan covers it.", ctas, "mice") +
  `<section class="band">${pestCards(PESTS)}</section><section class="band"><div class="strip"><div><h2>Not on the list, or not sure?</h2><p>Take a clear photo with a coin for scale, note the room and the time of day, then describe it in the form or call us. We'll tell you if we can help.</p></div>${ctas}</div></section>`);
for (const p of PESTS) {
  const name = p.title || p.id, path = `/pests/${p.slug}/`, c = [["Pests", "/pests/"], [name]], both = p.slug === "mosquitoes-and-ticks";
  inner(path, `${name}: signs and control | Sentinel Pest Control`, `Signs of ${p.one} at home, what to do right now, and the Sentinel plans that cover them in Northern Virginia.`, c,
    top(c, `${name} <em>${both ? "in your yard" : "in or around your home"}</em>`, p.sum, `<div class="row">${btn(ask({pest: p.id}), "Get help with " + p.one)}${call("ghost")}</div>`, p.slug) +
    `<nav class="band switch" aria-label="Pests"><ul>${PESTS.map(x => `<li><a href="/pests/${x.slug}/"${x === p ? ' aria-current="page"' : ""}>${thumb(x.slug)}<span>${x.slug === "mosquitoes-and-ticks" ? "Mosquitoes" : x.id}</span></a></li>`).join("")}</ul></nav>
<section class="band duo"><div class="box"><h2>Signs to look for</h2><ul class="yes">${li(p.signs)}</ul></div><div class="box dark"><h2>What to do right now</h2><ol class="num">${li(p.now)}</ol></div></section>
<section class="band soft"><div class="cover"><div><h2>Why they show up</h2><p class="lead">${p.why}</p><h2>What our plans cover</h2><p class="lead">${p.note}</p></div><div class="box"><h2>Plans that cover ${p.one}</h2><ul class="rates">${p.plans.map(n => `<li><a href="${ask({plan: n, pest: p.id})}"><strong>${n}</strong><span>${PLANS[n] ? `<b>${PLANS[n].price}</b> a month` : "From <b>$79</b> a visit"}</span></a></li>`).join("")}</ul><a class="more" href="/services/${both ? "mosquito-tick-control" : "home-pest-control"}/">See full plan details</a></div></div></section>`);
}

inner("/service-areas/", "Service areas in Northern Virginia | Sentinel Pest Control", "Sentinel Pest Control serves Fairfax, Loudoun, Prince William and Stafford counties, plus Manassas and Manassas Park.", [["Service areas"]],
  top([["Service areas"]], "Pest control <em>across Northern Virginia</em>", "We serve homes and businesses in four counties and two cities.", ctas, "homes") +
  `<section class="band">${head("Where we work", "Home plans, one-time visits, mosquito or tick control and commercial service, in all six areas.")}<ul class="places">${AREAS.map(a => `<li>${ic("map-pin")}<h3>${a}</h3></li>`).join("")}</ul><div class="strip"><div><h2>Not sure if you're in our area?</h2><p>Send your ZIP code with the form or call, and we'll tell you.</p></div>${ctas}</div></section><section class="band soft">${head("What we can help with")}${svcCards()}</section>`);

inner("/about/", "About us | Sentinel Pest Control", "Sentinel Pest Control is locally owned in Northern Virginia and licensed in Virginia, Pesticide Business License #17232.", [["About"]],
  top([["About"]], "Your property. <em>Our watch.</em>", "Sentinel Pest Control is a locally owned company protecting homes, yards and businesses in Northern Virginia.", ctas, "homes") +
  `<section class="band local"><img src="/assets/truck.jpg" alt="White Sentinel Pest Control service truck parked outside a brick house at dusk" width="1254" height="448"><div><h2>Local, licensed and easy to reach</h2><p class="lead">We look after homes, yards and businesses across four counties, Manassas and Manassas Park. Our business is licensed in Virginia under Pesticide Business License #17232, and that number is on our truck.</p>${areaChips}</div></section>
<section class="band soft">${head("What you can expect from us")}${three([["badge-dollar-sign", "Clear prices", "Home plan prices are on this website, with the terms beside them. Business quotes say what is included before work begins."], ["clipboard-list", "Free inspections", "Inspections cost $0 for everyone, and you don't have to buy anything."], ["message-square", "Straight answers", "We explain what we found, what we recommend and what each plan does and doesn't cover."]])}</section>${visit.replace("band soft", "band")}`);

inner("/faq/", "Pest control questions and answers | Sentinel Pest Control", "Answers about free inspections, home plans, return visits, yard treatments, wasp nests and commercial service.", [["FAQ"]],
  top([["FAQ"]], "Questions <em>and answers</em>", `Can't find yours? Call <a href="${TELHREF}">${TEL}</a>.`, ctas, "visit") +
  `<section class="band find" id="find" hidden><label for="fq">Search the questions</label><input class="i-find" id="fq" type="search" placeholder="Try prices, mice or return visits" autocomplete="off"><p id="fq-n" role="status"></p></section>` +
  Object.entries(FAQ).map(([h, a], i) => `<section class="band faq group${i % 2 ? " soft" : ""}"><div><h2>${h}</h2></div>${faqList(a)}</section>`).join(""),
  {ld: [{"@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqAll.map(([q, a]) => ({"@type": "Question", name: q, acceptedAnswer: {"@type": "Answer", text: plain(a)}}))}]});

inner("/founding-member/", "Founding Member Special: 10% off | Sentinel Pest Control", "The first 150 qualifying customers save 10% in their first year on Shield 365 or Total Defense, with a 3-year base price lock.", [["Founding Member offer"]],
  top([["Founding Member offer"]], "Save 10% <em>as a Founding Member</em>", "We're celebrating our launch with a discount for the first 150 qualifying customers, plus a base price locked in for three years.", `<div class="row">${btn(ask({plan: "Shield 365", founding: "yes"}), "Claim my discount")}${call("ghost")}</div>`, "family") +
  `<section class="band">${head("What you pay in the first year")}<div class="cards pair">${[["Shield 365", "$88.90", "$229", "$206.10", "$55", "$49.50"], ["Total Defense", "$146.70", "$279", "$251.10", "$99", "$89.10"]].map(([n, save, a, a2, m, m2], i) => `<article${i ? "" : ' class="main"'}><h3>${n}</h3><p>${PLANS[n].sub}</p><p class="price"><b>${save}</b> saved in your first year</p><dl><div><dt>Initial service</dt><dd><s>${a}</s> ${a2}</dd></div><div><dt>Each month, for 12 months</dt><dd><s>${m}</s> ${m2}</dd></div></dl>${btn(ask({plan: n, founding: "yes"}), "Claim on " + n, i ? "ghost" : "")}</article>`).join("")}</div><p class="small">Annual service agreement required. The discount applies to the initial service and the first 12 monthly payments. Regular base rates apply after that, during the three-year base price lock. Standard pricing applies to detached homes up to 4,000 sq. ft. Additional restrictions apply.</p></section><section class="band soft">${head("What each plan includes")}${compare()}</section>`);

inner("/free-inspection/", "Free pest inspection and contact | Sentinel Pest Control", `Request a free pest inspection in Northern Virginia or call ${TEL}. $0 inspection fee, no purchase required.`, [["Contact"]],
  top([["Contact"]], "Request your <em>free inspection</em>", "Tell us what you saw and we'll contact you to discuss it. There's no inspection fee and nothing to buy.", `<ul class="contact"><li><a href="${TELHREF}">${ic("phone")}<span><small>Call</small>${TEL}</span></a></li><li><a href="mailto:${MAIL}">${ic("mail")}<span><small>Email</small>${MAIL}</span></a></li><li><a href="/service-areas/">${ic("map-pin")}<span><small>Area</small>Northern Virginia</span></a></li></ul>`, "", form()) +
  `<section class="band">${head("How to prepare for your visit")}${three([["camera", "Note what you saw", "Write down where and when you saw pests. Photos help if the activity comes and goes."], ["package", "Clear the way", "Move small items so we can reach the area. There's no need to move heavy furniture."], ["paw-print", "Plan for pets", "Keep pets away from the areas being inspected, and tell us about locked gates."], ["search", "Leave evidence in place", "Don't disturb nests or droppings, so we can look at them safely."]], "four")}</section>${visit}`);

const PORTAL_MORE = {
  "Yard Defense": ["Seasonal yard treatments", ["A treatment every 21 days, April through October", "Your choice of mosquito or tick control"], "mosquito-tick-control"],
  "Strike Response": ["One-time treatment", ["One interior and exterior treatment", "No ongoing agreement"], "one-time-treatment"],
  "Commercial Shield": ["Monthly commercial service", ["Monthly visits", "Areas with repeated activity inspected", "Covered pests treated and maintenance needs flagged"], "commercial-pest-control"],
  "Commercial Strike": ["One-time commercial service", ["One targeted visit", "Accessible problem areas treated", "Advice on what to monitor next"], "commercial-pest-control"],
  "Outdoor Defense": ["Seasonal commercial yard service", ["Seasonal mosquito or tick treatments", "Timed around events and grounds care"], "commercial-pest-control"]
};
const planCards = [...Object.entries(PLANS).map(([n, p]) => [n, p.sub, p.items, "home-pest-control"]), ...Object.entries(PORTAL_MORE).map(([n, p]) => [n, ...p])];
inner("/customer-portal/", "Customer portal | Sentinel Pest Control", "Sign in to see your Sentinel Pest Control plan and visits, and to ask for a visit.", [["Customer portal"]],
  `<div id="p-in">` + top([["Customer portal"]], "Your plan, <em>all in one place</em>", "For current Sentinel customers. Sign in to see what your plan covers and when we're coming next.", `<ul class="pwhy"><li>${ic("shield-check")}<span><b>Your plan</b>What's included and what you pay</span></li><li>${ic("calendar-days")}<span><b>Your visits</b>Upcoming and past</span></li><li>${ic("message-square")}<span><b>Ask for a visit</b>Send a request in under a minute</span></li></ul>`, "", `<form id="plogin" class="pform">
    <div><h2>Customer sign in</h2><p>Use the phone number on your account.</p></div>
    <label>Phone number<input class="i-phone" name="phone" type="tel" autocomplete="username" placeholder="(703) 555-0123" required></label>
    <label>Access code<input class="i-key" id="pcode" name="code" autocomplete="current-password" autocapitalize="characters" spellcheck="false" maxlength="12" placeholder="6 letters and numbers" required></label>
    <button class="btn" disabled>Sign in</button>
    <p id="p-msg" role="alert"></p>
    <p class="small">Don't have a code, or lost it? Call <a href="${TELHREF}">${TEL}</a> and we'll set you up.</p>
  </form>`) + `<section class="band pways"><div class="ppay"><div><h2>Here to pay a bill?</h2><p>Billing opens in GorillaDesk, the billing service we use. It has its own sign-in, so you don't need an access code.</p></div><button type="button" class="btn" data-pay>${ic("badge-dollar-sign")}Pay my bill</button><p class="paymsg" role="status"></p></div><div class="strip"><div><h2>Not a customer yet?</h2><p>Start with a free inspection. There's no fee and nothing you have to buy.</p></div><div class="row">${btn(ask(), "Get my free inspection")}${btn("/services/", "See our plans", "ghost")}</div></div></section></div>
<div id="p-home" hidden><section class="phello"><div class="band"><div><h1 id="p-hi" tabindex="-1"></h1><p id="p-sub"></p></div><button type="button" class="btn ghost" id="p-out">${ic("log-out")}Sign out</button></div></section>
<section class="band pgrid"><div class="pcol">
  <p class="pnews" id="p-news" hidden></p>
  <article class="pplan"><div class="phead"><p>Your plan</p><span id="p-status"></span></div><h2 id="p-plan"></h2><div id="p-what"></div><dl id="p-facts"></dl></article>
  <article class="pcard"><h2>Your visits</h2><ul id="p-visits"></ul></article>
</div><div class="pcol">
  <article class="pnext"><div class="pdate" id="p-date"></div><div><p>Next visit</p><h2 id="p-when"></h2><p id="p-time"></p></div></article>
  <article class="pcard"><div class="ppay"><div><h2>Your bill</h2><p>Billing opens in GorillaDesk, the billing service we use, with its own sign-in.</p></div><button type="button" class="btn" data-pay>${ic("badge-dollar-sign")}Pay my bill</button><p class="paymsg" role="status"></p></div></article>
  <form id="pvisit" class="pform"><div><h2>Ask for a visit</h2><p>We'll contact you to confirm a time.</p></div>
    <label>What did you see?<select class="i-bug" name="pest">${opts(PEST_NAMES)}</select></label>
    <div class="two"><label>Preferred day <small>(optional)</small><input name="date" type="date"></label><label>Time<select name="time">${opts(["Any time", "Morning", "Afternoon"])}</select></label></div>
    <label>Message <small>(optional)</small><textarea name="comments" rows="3" maxlength="1500" placeholder="Where you saw it, or anything we should know"></textarea></label>
    <button class="btn">Send my request</button><p id="p-sent" role="status"></p></form>
  <article class="pcard"><h2>Your details</h2><dl id="p-you"></dl><p class="small">Something wrong? Call <a href="${TELHREF}">${TEL}</a>.</p></article>
</div></section></div>
<noscript><section class="band"><p>The portal needs JavaScript. You can also call us at ${TEL}.</p></section></noscript>
${planCards.map(([n, sub, items, slug]) => `<template data-plan="${n}"><div><p>${sub}</p><ul class="yes">${li(items)}</ul><a class="more" href="/services/${slug}/">Full plan details</a></div></template>`).join("\n")}`, {own: "portal", noindex: true});

inner("/privacy/", "Privacy | Sentinel Pest Control", "How Sentinel Pest Control uses the details you send us.", [["Privacy"]],
  top([["Privacy"]], "Privacy", "How we use the details you send us.") + `<section class="band prose"><ul class="three"><li>${ic("clipboard-list")}<h2>Requests you send us</h2><p>When you request an inspection or service, we collect the details you submit so our team can respond and discuss your request. Requests are stored in a database hosted by Cloudflare, and our team opens them with a password. To block spam, we also keep a scrambled form of your network address for a short time.</p></li><li>${ic("users")}<h2>Customer portal</h2><p>Customers sign in with their phone number and an access code from our team. The portal shows their plan, visits and contact details, and uses one cookie to keep them signed in. We store access codes in scrambled form. Pay my bill opens GorillaDesk, a third-party billing service with its own sign-in and cookies. It loads only when you press that button, and the details you enter there go straight to GorillaDesk.</p></li><li>${ic("message-square")}<h2>Questions</h2><p>For questions about your information, email <a href="mailto:${MAIL}">${MAIL}</a> or call <a href="${TELHREF}">${TEL}</a>.</p></li></ul></section>`);
add({path: "/404.html", noindex: true, title: "Page not found | Sentinel Pest Control", desc: "This page doesn't exist.", body: top([["Not found"]], "We couldn't find that page", "It may have moved. Try one of these instead.", ctas) + `<section class="band">${svcCards()}</section>`});

/* ---------- write ---------- */
for (const d of ["services", "pests", "service-areas", "about", "faq", "founding-member", "free-inspection", "customer-portal", "privacy"]) rmSync("public/" + d, {recursive: true, force: true});
for (const p of pages) {
  const f = "public" + (p.path.endsWith("/") ? p.path + "index.html" : p.path);
  mkdirSync(dirname(f), {recursive: true});
  writeFileSync(f, shell(p));
}
writeFileSync("public/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter(p => !p.noindex).map(p => `<url><loc>${SITE}${p.path}</loc></url>`).join("\n")}\n</urlset>\n`);
writeFileSync("public/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
// Addresses used by the previous website
writeFileSync("public/_redirects", "/request-service /free-inspection/ 301\n/book-inspection /free-inspection/ 302\n");
console.log(pages.length + " pages built");
