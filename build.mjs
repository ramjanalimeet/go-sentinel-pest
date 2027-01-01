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
  "Inspections and booking": [["Is the pest inspection free?", "Yes. Free pest inspections are an ongoing offer for everyone, with no purchase required."], ["Can I pay on this website?", "No. Scheduling and payment are handled directly with Sentinel Pest Control."], ["Which areas do you serve?", "Fairfax, Loudoun, Prince William and Stafford counties, plus Manassas and Manassas Park."]],
  "Home plans": [["What are the plan terms?", "Essentials, Shield 365 and Total Defense are 12-month plans with an initial fee plus monthly billing. Rates are for detached homes up to 4,000 sq. ft."], ["How often do you visit?", "Essentials includes three quarterly visits, in spring, summer and fall. Shield 365 and Total Defense include four, including winter."], ["Are return visits included?", "Shield 365 and Total Defense include free return visits for covered pests and mice, beginning 30 days after service. With Essentials, additional visits are billed separately."], ["What does a one-time visit include?", "Strike Response includes one interior and exterior treatment for common household pests. Specialty treatments and follow-up visits are billed separately."], ["What is the Founding Member Discount?", "The first 150 qualifying customers get 10% off the initial service and the first 12 monthly payments, plus a three-year base price lock, on Shield 365 and Total Defense. An annual service agreement and additional restrictions apply."]],
  "Yard, wasps and business": [["Do yard plans cover both mosquitoes and ticks?", "You choose mosquito or tick control. Yard Defense treatments are every 21 days from April through October. Total Defense includes seven monthly treatments over the same months."], ["What about wasp nests and bees?", "Nest removal is limited to accessible exterior wasp nests up to 15 feet high. Bees are excluded."], ["Do you work with commercial properties?", "Yes. Commercial Shield offers monthly visits, Commercial Strike is a one-time service, and Outdoor Defense offers seasonal mosquito or tick treatment. Quotes are based on the property, pests and service frequency."]]
};
const faqAll = Object.values(FAQ).flat(), faqs = (...n) => n.map(i => faqAll[i]);

/* ---------- parts ---------- */
const btn = (href, text, cls = "") => `<a class="btn big ${cls}" href="${href}">${text}</a>`;
const call = (cls = "") => `<a class="btn big ${cls}" href="${TELHREF}">Call ${TEL}</a>`;
const eye = t => `<p class="eye">${t}</p>`;
const plan = (n, p = PLANS[n]) => `<article${p.main ? ' class="main"' : ""}><h3>${n}</h3><p>${p.sub}</p><p class="price"><b>${p.price}</b> per month</p><p>${p.fee}</p>${p.deal ? `<p class="deal">${p.deal}</p>` : ""}<ul>${li(p.items)}</ul>${btn(ask({plan: n}), "Choose " + n, p.main ? "" : "ghost")}</article>`;
const plans = `<div class="cards">${Object.keys(PLANS).map(n => plan(n)).join("")}</div>`;
const faqList = a => `<div class="qa">${a.map(([q, t], i) => `<details${i ? "" : " open"}><summary>${q}</summary><p>${t}</p></details>`).join("")}</div>`;
const svcCards = `<ul class="svc">${SERVICES.map(s => `<li><p class="tagline">${s.tag}</p><h3>${s.name}</h3><p>${s.short}</p><a href="/services/${s.slug}/">${s.name} details</a></li>`).join("")}</ul>`;
const pestCards = list => `<ul class="grid">${list.map(p => `<li><h3><a href="/pests/${p.slug}/">${p.title || p.id}</a></h3><p>${p.sum}</p></li>`).join("")}</ul>`;
const areaChips = `<ul class="chips">${li(AREAS)}</ul>`;
const STEPS = ["We inspect the accessible areas you're worried about", "We identify any visible pest activity", "We look for likely entry points", "You get treatment recommendations for your home", "You get an estimate, with no obligation"];
const visit = `<section class="band visit"><img src="/assets/visit.jpg" alt="A man in a white polo shirt shaking hands with a woman at a front door" width="1344" height="768" loading="lazy"><div>${eye("How it works")}<h2>What happens at your free inspection</h2><ul>${li(STEPS)}</ul>${btn(ask(), "Get my free inspection")}</div></section>`;
const founding = `<section class="band inset"><div class="founding"><div>${eye("Founding Member Special")}<h2>Join early and <em>save 10%</em> for your first year</h2><p>For the first 150 qualifying customers on Shield 365 or Total Defense.</p>${btn(ask({plan: "Shield 365", founding: "yes"}), "Claim my discount")}</div><ul><li><b>$88.90</b> first-year savings on Shield 365</li><li><b>$146.70</b> first-year savings on Total Defense</li><li><b>3 years</b> with your base price locked in</li></ul><p class="small">Annual service agreement required. The discount applies to the initial service and the first 12 monthly payments. Regular base rates apply after that, during the three-year base price lock. Standard pricing applies to detached homes up to 4,000 sq. ft. Additional restrictions apply.</p></div></section>`;
const areas = `<section class="band inset"><div class="areas"><div>${eye("Service areas")}<h2>Your neighborhood is on our watch</h2><p class="lead">Locally owned, serving homes and businesses across Northern Virginia.</p><p><a class="more" href="/service-areas/">See our service areas</a></p></div>${areaChips}</div></section>`;
const last = `<section class="band last"><div><h2>Saw something? <em>Let us take a look.</em></h2><p class="lead">Your inspection is free, with no purchase required.</p></div><div class="row">${btn(ask(), "Get my free inspection")}${call("light")}</div></section>`;
const planNote = `<p class="small">Free return visits begin 30 days after service. Rat infestations and sealing entry points are quoted separately. Larger yards and additional treatments are billed separately.</p>`;

const form = (planName = "Not sure", h = "h2") => `<form id="quote" data-plan="${planName}">
    <div><${h}>Get your free inspection</${h}><p>Tell us what you saw and we'll contact you.</p></div>
    <div class="two">
      <label for="name">Full name <b class="req">*</b><input class="i-user" id="name" name="name" placeholder="Your name" autocomplete="name" maxlength="200" required></label>
      <label for="phone">Phone number <b class="req">*</b><input class="i-phone" id="phone" name="phone" placeholder="(703) 555-0123" type="tel" autocomplete="tel" pattern="[0-9+\\(\\)\\-. ]{10,}" title="Phone number with area code" required></label>
      <label for="pest">What did you see?<select class="i-bug" id="pest" name="pest">${["Not sure", ...PESTS.map(p => p.id), "Something else"].map(x => `<option>${x}</option>`).join("")}</select></label>
      <label for="zip">ZIP code <b class="req">*</b><input class="i-pin" id="zip" name="zip" placeholder="22030" inputmode="numeric" autocomplete="postal-code" pattern="[0-9]{5}" maxlength="5" title="5-digit ZIP code" required></label>
      <label for="email">Email <small>(optional)</small><input class="i-mail" id="email" name="email" placeholder="you@example.com" type="email" autocomplete="email"></label>
      <label for="plan">Service<select class="i-shield" id="plan" name="plan">${["Not sure", ...Object.keys(PLANS), "Yard Defense", "Strike Response", "Commercial Shield", "Commercial Strike", "Outdoor Defense"].map(x => `<option${x === planName ? " selected" : ""}>${x}</option>`).join("")}</select></label>
    </div>
    <label for="notes">Message <small>(optional)</small><textarea id="notes" name="comments" rows="2" maxlength="2000" placeholder="Where you saw it, pets, type of property"></textarea></label>
    <label class="check" id="founding-row" hidden><input type="checkbox" id="founding-in" name="founding" value="yes"><span>I'm interested in the Founding Member Discount</span></label>
    <label class="check"><input type="checkbox" id="consent" name="consent" value="yes" required><span>Sentinel Pest Control may contact me about this request. I've read the <a href="/privacy/">privacy policy</a>.</span></label>
    <input class="trap" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
    <button class="btn big">Request my free inspection</button>
    <p id="status" role="status"></p>
    <p class="small">No purchase required. A request does not confirm an appointment.</p>
  </form>`;

// Booking pop-up. Opens from every "free inspection" link; without JavaScript those links go to the form page.
const PICK = [...Object.entries(PLANS).map(([n, p]) => [n, p.sub, `<b>${p.price}</b> a month`, p.fee, p.main]), ["Yard Defense", "Mosquito or tick control", "From <b>$79</b> a visit"], ["Strike Response", "One-time visit", "From <b>$129</b>"], ["Commercial Shield", "For your business", "<b>By quote</b>"]];
const radios = (name, list) => `<div class="pills">${list.map((x, i) => `<label><input type="radio" name="${name}" value="${x}"${i ? "" : " checked"}><span>${x}</span></label>`).join("")}</div>`;
const booking = `<dialog id="book" aria-labelledby="book-t"><form id="bform" novalidate>
  <div class="bhead"><div><p id="book-n">Step 1 of 3</p><h2 id="book-t" tabindex="-1">Choose your service</h2></div><button type="button" class="x" data-close aria-label="Close"></button><div class="prog"><i></i></div></div>
  <div class="bbody">
    <section data-step="Choose your service">
      <p>Your inspection is free whichever you pick, and you can change your mind later.</p>
      <div class="picks"><label class="wide"><input type="radio" name="plan" value="Not sure" checked><span><strong>I'm not sure yet</strong><small>Inspect first, then recommend what fits</small></span></label>${PICK.map(([n, s, p, f, m]) => `<label${m ? ' class="pop"' : ""}><input type="radio" name="plan" value="${n}"><span><strong>${n}</strong><small>${s}</small><span class="amt">${p}</span>${f ? `<small>${f}</small>` : ""}</span></label>`).join("")}</div>
      <label class="check" id="b-founding" hidden><input type="checkbox" name="founding" value="yes"><span>I'm interested in the Founding Member Discount: 10% off the first year for the first 150 qualifying customers</span></label>
    </section>
    <section data-step="What and when" hidden>
      <fieldset><legend>What did you see?</legend>${radios("pest", ["Not sure", ...PESTS.map(p => p.id), "Something else"])}</fieldset>
      <div class="two"><label>Preferred date <small>(optional)</small><input type="date" name="date"></label><fieldset><legend>Time of day</legend>${radios("time", ["Any time", "Morning", "Afternoon"])}</fieldset></div>
      <label>Anything we should know? <small>(optional)</small><textarea name="comments" rows="2" maxlength="2000" placeholder="Where you saw it, pets, type of property"></textarea></label>
    </section>
    <section data-step="Your details" hidden>
      <p class="sum" id="b-sum"></p>
      <div class="two">
        <label>Full name<input class="i-user" name="name" autocomplete="name" maxlength="200" required></label>
        <label>Phone number<input class="i-phone" name="phone" type="tel" autocomplete="tel" placeholder="(703) 555-0123" pattern="[0-9+\\(\\)\\-. ]{10,}" title="Phone number with area code" required></label>
        <label>ZIP code<input class="i-pin" name="zip" inputmode="numeric" autocomplete="postal-code" placeholder="22030" pattern="[0-9]{5}" maxlength="5" title="5-digit ZIP code" required></label>
        <label>Email <small>(optional)</small><input class="i-mail" name="email" type="email" autocomplete="email" maxlength="200"></label>
      </div>
      <label class="check"><input type="checkbox" name="consent" value="yes" required><span>Sentinel Pest Control may contact me about this request. I've read the <a href="/privacy/" target="_blank">privacy policy</a>.</span></label>
      <input class="trap" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">
    </section>
    <section data-step="Request received" hidden class="done"><i></i><p class="lead" id="b-done"></p><div class="row"><button type="button" class="btn big" data-close>Done</button><a class="btn big ghost call" href="${TELHREF}">Call ${TEL}</a></div></section>
  </div>
  <div class="bfoot"><button type="button" class="btn big ghost" id="b-back" hidden>Back</button><p id="b-status" role="status"></p><button class="btn big" id="b-next">Continue</button></div>
</form></dialog>`;

const crumbs = c => `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a>${c.map(([t, u]) => u ? `<a href="${u}">${t}</a>` : `<span aria-current="page">${t}</span>`).join("")}</nav>`;
const top = (c, h1, lead, extra = "", aside = "") => `<section class="band phero${aside ? " split" : ""}"><div>${crumbs(c)}<h1>${h1}</h1><p class="lead">${lead}</p>${extra}</div>${aside}</section>`;
const ctas = `<div class="row">${btn(ask(), "Get my free inspection")}${call("ghost")}</div>`;

/* ---------- page shell ---------- */
const NAV = [["Home", "/"], ["Services", "/services/", SERVICES.map(s => [s.name, `/services/${s.slug}/`]).concat([["Founding Member offer", "/founding-member/"]])], ["Pests", "/pests/", PESTS.map(p => [p.title || p.id, `/pests/${p.slug}/`])], ["Service areas", "/service-areas/"], ["About", "/about/"], ["FAQ", "/faq/"], ["Contact", "/free-inspection/"]];
const logo = f => `<a class="logo" href="/"><img src="/assets/${f}.png" alt="Sentinel Pest Control" width="389" height="104"></a>`;
const cur = (u, path) => (u === "/" ? path === "/" : path.startsWith(u)) ? ' aria-current="true"' : "";
const shell = ({path, title, desc, body, ld = [], hero, noindex}) => {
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
<link rel="preload" href="/assets/hanken.woff2" as="font" type="font/woff2" crossorigin>${hero ? '\n<link rel="preload" href="/assets/hero.jpg" as="image">' : ""}
<link rel="stylesheet" href="/styles.css">
<script type="application/ld+json">${JSON.stringify(data)}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="top"><div><a href="/founding-member/"><i class="i tag"></i><span class="t"><b>Founding Member Special:</b> 10% off your first year</span></a><p><a href="/service-areas/"><i class="i pin"></i>Serving Northern Virginia</a><a data-portal hidden><i class="i user"></i>Customer portal</a></p></div></div>
<header class="site"><div>
  ${logo("logo")}
  <nav aria-label="Main">${NAV.map(([t, u, sub]) => sub ? `<div class="drop"><a href="${u}"${cur(u, path)}>${t}</a><div>${sub.map(([a, b]) => `<a href="${b}"${cur(b, path)}>${a}</a>`).join("")}</div></div>` : `<a href="${u}"${cur(u, path)}>${t}</a>`).join("")}</nav>
  <a class="phone" href="${TELHREF}" aria-label="Call ${TEL}"><i class="i tel"></i><span><small>Call for a quote</small>${TEL}</span></a>
  <a class="btn" href="${ask()}">Free inspection</a>
  <details class="menu"><summary aria-label="Menu"></summary><nav aria-label="Mobile">${NAV.map(([t, u, sub]) => sub ? `<details><summary>${t}</summary><a href="${u}">All ${t.toLowerCase()}</a>${sub.map(([a, b]) => `<a href="${b}">${a}</a>`).join("")}</details>` : `<a href="${u}">${t}</a>`).join("")}<a data-portal hidden>Customer portal</a></nav></details>
</div></header>

<main id="main">
${body}
</main>

<footer class="band"><div class="cols">
  <div>${logo("logo-white")}<p>Your property. Our watch.</p><p>Locally owned in Northern Virginia<br>VA Pesticide Business License #17232</p></div>
  <div><h2>Services</h2><ul>${SERVICES.map(s => `<li><a href="/services/${s.slug}/">${s.name}</a></li>`).join("")}<li><a href="/founding-member/">Founding Member offer</a></li></ul></div>
  <div><h2>Pests</h2><ul>${PESTS.map(p => `<li><a href="/pests/${p.slug}/">${p.title || p.id}</a></li>`).join("")}</ul></div>
  <div><h2>Company</h2><ul><li><a href="/about/">About</a></li><li><a href="/service-areas/">Service areas</a></li><li><a href="/faq/">FAQ</a></li><li><a data-portal hidden>Customer portal</a></li><li><a href="/privacy/">Privacy</a></li></ul></div>
  <div><h2>Get in touch</h2><ul><li><a href="${TELHREF}">${TEL}</a></li><li><a href="mailto:${MAIL}">${MAIL}</a></li><li><a href="${ask()}">Request an inspection</a></li></ul></div>
</div><p class="copy">&copy; 2026 Sentinel Pest Control</p></footer>
<div class="bar"><a class="btn light" href="${TELHREF}">Call now</a><a class="btn" href="${ask()}">Free inspection</a></div>
${booking}
<script src="/config.js"></script>
<script src="/app.js"></script>
</body>
</html>
`;
};
const crumbLd = (c, path) => ({"@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", "/"], ...c].map(([t, u], i) => ({"@type": "ListItem", position: i + 1, name: t, item: SITE + (u || path)}))});
const serviceLd = s => ({"@context": "https://schema.org", "@type": "Service", name: s.name, description: s.short, provider: {"@id": SITE + "/#business"}, areaServed: "Northern Virginia"});

/* ---------- pages ---------- */
const pages = [];
const add = p => pages.push(p);
const inner = (path, title, desc, c, body, extra = {}) => add({path, title, desc, body, ld: [crumbLd(c, path), ...(extra.ld || [])], ...(extra.noindex && {noindex: true})});

add({path: "/", hero: true, title: "Sentinel Pest Control | Northern Virginia", desc: `Pest control for homes and businesses in Northern Virginia. Free inspections, plans from $45 a month, VA license #17232. Call ${TEL}.`, body: `<section class="hero band">
  <div class="pitch">
    <p class="badge">Locally owned, VA license #17232</p>
    <h1>Pest control for <em>Northern Virginia</em> homes and businesses</h1>
    <p class="lead">Start with a free inspection. We find the problem, explain your options and give you an estimate with no obligation.</p>
    <ul class="ticks"><li>$0 inspection fee</li><li>Plans from $45 a month</li><li>One-time visits available</li><li>4 counties, plus Manassas</li></ul>
    <div class="row">${btn("#quote", "Get my free inspection")}${call("line")}</div>
  </div>
  <div class="film" id="film">
    <video id="video" preload="none" playsinline poster="/assets/visit.jpg" width="1920" height="1080" aria-label="One-minute video: how Sentinel Pest Control works"><source src="/assets/how-it-works.mp4" type="video/mp4"><track kind="captions" src="/assets/how-it-works.vtt" srclang="en" label="English"></video>
    <button type="button" id="play"><i></i><span>See how we work<small>1 minute, with sound</small></span></button>
  </div>
</section>
<section class="band trust" aria-label="Why Sentinel">
  <img src="/assets/truck.jpg" alt="White Sentinel Pest Control service truck parked outside a brick house at dusk" width="1254" height="448" loading="lazy">
  <ul><li><b>Free return visits</b> on Shield 365 and Total Defense</li><li><b>3-year price lock</b> for Founding Members</li><li><b>Licensed</b> VA Pesticide Business #17232</li><li><b>No agreement</b> needed for one-time visits</li></ul>
</section>
<section class="band glow">${eye("Our services")}<h2>Pick the service that fits your property</h2><p class="lead">Every one starts with a free inspection.</p>${svcCards}</section>
<section class="band">${eye("Plans and prices")}<h2>Prices you can see before you call</h2><p class="lead">Rates are for detached homes up to 4,000 sq. ft. All three are 12-month plans with an initial fee.</p>${plans}${planNote}</section>
${founding}
<section class="band">${eye("Pests we handle")}<h2>What did you see?</h2><p class="lead">Choose a pest for the signs, what to do right now and which plan covers it.</p>${pestCards(PESTS)}</section>
${visit}
<section class="reviews band" id="reviews" hidden><h2>What customers say</h2><div id="rev"></div></section>
${areas}
<section class="band faq">${eye("Questions and answers")}<h2>Questions people ask first</h2>${faqList(faqs(0, 3, 4, 5))}<p class="center"><a class="more" href="/faq/">See all questions</a></p></section>
<section class="band ask"><div><h2>Saw something? <em>Let us take a look.</em></h2><p class="lead">Your inspection is free, with no purchase required. Send the form, or call us.</p><div class="row">${call("light")}<a class="btn big line" data-book hidden>Schedule online</a></div></div>${form()}</section>`});

inner("/services/", "Pest control services | Sentinel Pest Control", "Home plans, one-time treatments, mosquito and tick control, and commercial pest control across Northern Virginia.", [["Services"]],
  top([["Services"]], "Pest control services <em>in Northern Virginia</em>", "Ongoing plans, single visits, yard treatments and commercial service. Each one starts with a free inspection.", ctas) +
  `<section class="band">${svcCards}</section>
<section class="band glow">${eye("Home plans")}<h2>Compare our home plans</h2>${compare()}</section>${visit}${founding}<div class="gap"></div>${last}`);

function compare() {
  const rows = [["Monthly price", "$45", "$55", "$99"], ["Initial fee", "$179", "$229", "$279"], ["Home visits a year", "3", "4", "4"], ["Ants, spiders, crickets, centipedes, silverfish", 1, 1, 1], ["Paper wasp nest removal", 1, 1, 1], ["Rodent control", 0, 1, 1], ["Yellow jacket control", 0, 1, 1], ["Free return visits", 0, 1, 1], ["Mosquito or tick treatments", 0, 0, "7 a year"]];
  const c = v => v === 1 ? '<span class="y">Included</span>' : v === 0 ? '<span class="n">Not included</span>' : v;
  return `<div class="tbl"><table><thead><tr><th scope="col">What you get</th>${ALL3.map(n => `<th scope="col">${n}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((v, i) => `<td data-l="${ALL3[i]}">${c(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
const three = a => `<ul class="three">${a.map(([h, t, l, p]) => `<li><h3>${h}</h3><p>${t}</p>${l ? `<a href="${ask({plan: p})}">${l}</a>` : ""}</li>`).join("")}</ul>`;
const two = (a, b) => `<section class="band duo"><div><h2>What's included</h2><ul class="ticks one">${li(a)}</ul></div><div class="plainbox"><h2>Good to know</h2><ul>${li(b)}</ul></div></section>`;
const svcBody = {
  "home-pest-control": `<section class="band">${eye("Plans and prices")}<h2>Three plans, clear monthly prices</h2><p class="lead">Rates are for detached homes up to 4,000 sq. ft. All three are 12-month plans with an initial fee.</p>${plans}${planNote}</section><section class="band glow"><h2>Compare the plans side by side</h2>${compare()}</section>${founding}${visit}<section class="band faq"><h2>Home plan questions</h2>${faqList(faqs(3, 4, 5, 7))}</section>`,
  "one-time-treatment": two(["One visit, inside and outside your home", "Treatment for common household pests", "No ongoing service agreement"], ["Prices start at $129 per visit", "Follow-up visits are billed separately", "Specialty treatments are billed separately"]) + `<section class="band glow"><h2>One visit or a plan?</h2>${three([["Choose one visit", "You have one active problem now and don't want an agreement."], ["Choose Essentials", "Pests come back each season. Three visits a year, for $45 a month.", "Ask about Essentials", "Essentials"], ["Choose Shield 365", "You want year-round cover, rodent control and free return visits, for $55 a month.", "Ask about Shield 365", "Shield 365"]])}</section>${visit}<section class="band faq"><h2>One-time visit questions</h2>${faqList(faqs(6, 0, 1))}</section>`,
  "mosquito-tick-control": two(["A treatment every 21 days, April through October", "Your choice of mosquito or tick control", "Up to &frac14; acre per visit at the starting rate", "Available without a home plan"], ["Prices start at $79 per visit", "Larger areas get a custom quote", "Additional treatments are billed separately"]) + `<section class="band glow"><h2>Yard only, or home and yard?</h2>${three([["Yard Defense", "Yard treatments only, from $79 per visit.", "Ask about Yard Defense", "Yard Defense"], ["Total Defense", "Everything in Shield 365 plus seven yard treatments, for $99 a month.", "Ask about Total Defense", "Total Defense"], ["Outdoor Defense", "For businesses, timed around outdoor dining, events and grounds care.", "Ask about Outdoor Defense", "Outdoor Defense"]])}<p class="gap-s"><a class="more" href="/pests/mosquitoes-and-ticks/">How to cut mosquitoes and ticks yourself</a></p></section><section class="band faq"><h2>Yard treatment questions</h2>${faqList(faqs(8, 0, 2))}</section>`,
  "commercial-pest-control": `<section class="band">${eye("Commercial services")}<h2>Three ways to work with us</h2>${three([["Commercial Shield", "Monthly visits. We review staff reports, inspect areas with repeated activity, treat covered pests and flag maintenance needs.", "Request a monthly plan", "Commercial Shield"], ["Commercial Strike", "One targeted visit. We identify the pest, treat accessible problem areas and explain what to monitor next.", "Request a one-time visit", "Commercial Strike"], ["Outdoor Defense", "Seasonal mosquito or tick treatments for patios, landscaping and paths, timed around your events and grounds care.", "Request a seasonal plan", "Outdoor Defense"]])}</section><section class="band inset"><div class="areas"><div>${eye("Who we serve")}<h2>Businesses we work with</h2><p class="lead">Quotes are based on the property, pests and service frequency, so you know what is included before work begins.</p></div><ul class="chips">${li(["Hotels and hospitality", "Restaurants and cafes", "Offices", "Retail", "Apartments", "Warehouses"])}</ul></div></section><section class="band faq"><h2>Commercial questions</h2>${faqList(faqs(10, 2, 1))}</section>`
};
for (const s of SERVICES) {
  const path = `/services/${s.slug}/`, c = [["Services", "/services/"], [s.name]];
  inner(path, `${s.name} in Northern Virginia | Sentinel Pest Control`, `${plain(s.lead)}`.slice(0, 158), c,
    top(c, s.h1, s.lead, `<ul class="ticks"><li>$0 inspection fee</li><li>VA license #17232</li></ul><div class="row">${call("ghost")}</div>`, form(s.plan)) + svcBody[s.slug] + last, {ld: [serviceLd(s)]});
}

inner("/pests/", "Pests we handle | Sentinel Pest Control", "Signs of mice, ants, spiders, silverfish, crickets, centipedes, wasps, mosquitoes and ticks, what to do now, and which plan covers them.", [["Pests"]],
  top([["Pests"]], "Find out <em>what you're dealing with</em>", "Choose a pest for the signs to look for, what to do right now and which plan covers it.") +
  `<section class="band">${pestCards(PESTS)}<div class="plainbox wide"><h2>Not on the list, or not sure?</h2><p>Take a clear photo with a coin for scale, note the room and the time of day, then describe it in the form or call us. We'll tell you if we can help.</p>${ctas}</div></section>${last}`);
for (const p of PESTS) {
  const name = p.title || p.id, path = `/pests/${p.slug}/`, c = [["Pests", "/pests/"], [name]], both = p.slug === "mosquitoes-and-ticks";
  const others = PESTS.filter(x => x !== p), i = PESTS.indexOf(p);
  inner(path, `${name}: signs and control | Sentinel Pest Control`, `Signs of ${p.one} at home, what to do right now, and the Sentinel plans that cover them in Northern Virginia.`, c,
    top(c, `${name} <em>${both ? "in your yard" : "in or around your home"}</em>`, p.sum, `<div class="row">${btn(ask({pest: p.id}), "Get help with " + p.one)}${call("ghost")}</div>`) +
    `<section class="band read"><div class="prose"><h2>Signs to look for</h2><ul class="ticks one">${li(p.signs)}</ul><h2>Why they show up</h2><p>${p.why}</p><h2>What to do right now</h2><ul class="ticks one">${li(p.now)}</ul><h2>What our plans cover</h2><p>${p.note}</p></div>
<aside><h2>Plans that cover ${p.one}</h2><ul>${p.plans.map(n => `<li><b>${n}</b><span>${PLANS[n] ? PLANS[n].price + " per month" : "From $79 per visit"}</span></li>`).join("")}</ul>${btn(ask({pest: p.id}), "Get my free inspection")}<p class="small"><a href="/services/${both ? "mosquito-tick-control" : "home-pest-control"}/">See full plan details</a></p></aside></section>
<section class="band glow"><h2>Other pests we handle</h2>${pestCards([0, 1, 2, 3].map(k => others[(i + k) % others.length]))}</section>${last}`);
}

inner("/service-areas/", "Service areas in Northern Virginia | Sentinel Pest Control", "Sentinel Pest Control serves Fairfax, Loudoun, Prince William and Stafford counties, plus Manassas and Manassas Park.", [["Service areas"]],
  top([["Service areas"]], "Pest control <em>across Northern Virginia</em>", "We serve homes and businesses in four counties and two cities.", ctas) +
  `<section class="band"><h2>Where we work</h2><ul class="grid places">${AREAS.map(a => `<li><h3>${a}</h3><p>Home plans, one-time visits, mosquito or tick control and commercial service.</p></li>`).join("")}</ul><div class="plainbox wide"><h2>Not sure if you're in our area?</h2><p>Send your ZIP code with the form or call, and we'll tell you.</p>${ctas}</div></section><section class="band glow">${eye("Our services")}<h2>What we can help with</h2>${svcCards}</section>${last}`);

inner("/about/", "About us | Sentinel Pest Control", "Sentinel Pest Control is locally owned in Northern Virginia and licensed in Virginia, Pesticide Business License #17232.", [["About"]],
  top([["About"]], "Your property. <em>Our watch.</em>", "Sentinel Pest Control is a locally owned company protecting homes, yards and businesses in Northern Virginia.", ctas) +
  `<section class="band duo mid"><img class="round" src="/assets/truck.jpg" alt="White Sentinel Pest Control service truck parked outside a brick house at dusk" width="1254" height="448"><div>${eye("Who we are")}<h2>Local, licensed and easy to reach</h2><p class="lead">We look after homes, yards and businesses across four counties, Manassas and Manassas Park. Our business is licensed in Virginia under Pesticide Business License #17232, and that number is on our truck.</p></div></section>
<section class="band glow"><h2>What you can expect from us</h2>${three([["Clear prices", "Home plan prices are on this website, with the terms beside them. Business quotes say what is included before work begins."], ["Free inspections", "Inspections cost $0 for everyone, and you don't have to buy anything."], ["Straight answers", "We explain what we found, what we recommend and what each plan does and doesn't cover."]])}</section>${visit}${areas}<div class="gap"></div>${last}`);

inner("/faq/", "Pest control questions and answers | Sentinel Pest Control", "Answers about free inspections, home plans, return visits, yard treatments, wasp nests and commercial service.", [["FAQ"]],
  top([["FAQ"]], "Questions <em>and answers</em>", `Can't find yours? Call <a href="${TELHREF}">${TEL}</a>.`) +
  `<section class="band faq left">${Object.entries(FAQ).map(([h, a]) => `<h2>${h}</h2>${faqList(a)}`).join("")}</section>${last}`,
  {ld: [{"@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqAll.map(([q, a]) => ({"@type": "Question", name: q, acceptedAnswer: {"@type": "Answer", text: a}}))}]});

inner("/founding-member/", "Founding Member Special: 10% off | Sentinel Pest Control", "The first 150 qualifying customers save 10% in their first year on Shield 365 or Total Defense, with a 3-year base price lock.", [["Founding Member offer"]],
  top([["Founding Member offer"]], "Save 10% <em>as a Founding Member</em>", "We're celebrating our launch with a discount for the first 150 qualifying customers, plus a base price locked in for three years.", `<div class="row">${btn(ask({plan: "Shield 365", founding: "yes"}), "Claim my discount")}${call("ghost")}</div>`) +
  `<section class="band"><h2>What you pay in the first year</h2><div class="tbl"><table><thead><tr><th scope="col">Plan</th><th scope="col">Initial service</th><th scope="col">Monthly, 12 months</th><th scope="col">You save</th></tr></thead><tbody><tr><th scope="row">Shield 365</th><td data-l="Initial service"><s>$229</s> $206.10</td><td data-l="Monthly, 12 months"><s>$55</s> $49.50</td><td data-l="You save"><b>$88.90</b></td></tr><tr><th scope="row">Total Defense</th><td data-l="Initial service"><s>$279</s> $251.10</td><td data-l="Monthly, 12 months"><s>$99</s> $89.10</td><td data-l="You save"><b>$146.70</b></td></tr></tbody></table></div></section>${founding}<div class="gap"></div>${last}`);

inner("/free-inspection/", "Free pest inspection and contact | Sentinel Pest Control", `Request a free pest inspection in Northern Virginia or call ${TEL}. $0 inspection fee, no purchase required.`, [["Contact"]],
  top([["Contact"]], "Request your <em>free inspection</em>", "Tell us what you saw and we'll contact you to discuss it. There's no inspection fee and nothing to buy.", `<ul class="contact"><li><b>Call</b><a href="${TELHREF}">${TEL}</a></li><li><b>Email</b><a href="mailto:${MAIL}">${MAIL}</a></li><li data-bookrow hidden><b>Book</b><a data-book hidden>Schedule online</a></li><li><b>Area</b><span>Northern Virginia</span></li></ul>`, form()) +
  `<section class="band"><h2>How to prepare for your visit</h2><ul class="grid">${[["Note what you saw", "Write down where and when you saw pests. Photos help if the activity comes and goes."], ["Clear the way", "Move small items so we can reach the area. There's no need to move heavy furniture."], ["Plan for pets", "Keep pets away from the areas being inspected, and tell us about locked gates."], ["Leave evidence in place", "Don't disturb nests or droppings, so we can look at them safely."]].map(([h, t]) => `<li><h3>${h}</h3><p>${t}</p></li>`).join("")}</ul></section>${visit.replace(/<a class="btn.*?<\/a>/, "")}`);

inner("/privacy/", "Privacy | Sentinel Pest Control", "How Sentinel Pest Control uses the details you send us.", [["Privacy"]],
  top([["Privacy"]], "Privacy", "How we use the details you send us.") + `<section class="band prose"><p>When you request an inspection or service, we collect the details you submit so our team can respond and discuss your request. Requests are stored in a database hosted by Cloudflare, and our team opens them with a password. To block spam, we also keep a scrambled form of your network address for a short time.</p><p>The Sentinel customer portal is provided through a third-party service. It handles sign-in, account information and its own cookies. Details you enter there are sent directly to that provider and managed in Sentinel's system.</p><p>For questions about your information, email <a href="mailto:${MAIL}">${MAIL}</a> or call <a href="${TELHREF}">${TEL}</a>.</p></section>`);
add({path: "/404.html", noindex: true, title: "Page not found | Sentinel Pest Control", desc: "This page doesn't exist.", body: top([["Not found"]], "We couldn't find that page", "It may have moved. Try one of these instead.", ctas) + `<section class="band">${svcCards}</section>`});

/* ---------- write ---------- */
for (const d of ["services", "pests", "service-areas", "about", "faq", "founding-member", "free-inspection", "privacy"]) rmSync("public/" + d, {recursive: true, force: true});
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
