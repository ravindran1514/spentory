{
const C = window.SPENTORY, $ = (i) => document.getElementById(i), still = matchMedia("(prefers-reduced-motion:reduce)").matches;
const keep = { get(k) { try { return localStorage.getItem("site-" + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem("site-" + k, v); } catch {} } };

/* Every option, in groups. The third item says which screen of the demo to open: a tab, then what to press there. */
const GROUPS = [
  ["Add a spend", "Open it", ["Add entry"], [
    ["Expense, income or transfer", "Three kinds of entry on one screen. A transfer moves money between your own accounts and is never counted as spending."],
    ["Category picked for you", "Write “petrol” and Spentory chooses the category you used for it last time. Change it with one tap."],
    ["Add again", "The things you buy often wait at the top. Tap one and the amount, category and label are filled in."],
    ["Yesterday, or last week", "The last few days sit in a row, with a dot on days that already have records. Open the calendar for older dates."],
    ["Time of day", "Morning, noon, evening or night in one tap, or the exact time."],
    ["Save, add next", "Several bills in your hand? Save one and go straight to the next."],
    ["Paid by", "UPI, cash, card or bank, so you can see later how you paid."],
    ["Duplicate and undo", "Copy an old entry to today. Deleted the wrong one? Undo brings it back."]]],
  ["Home screen widget", "Open it", ["More", "Home screen widget"], [
    ["Today at a glance", "Today's spending, this month and what is left of your budget, on the home screen. Two sizes."],
    ["Your usual spends, one tap away", "Petrol, lunch, coffee: the three you note most often. Tap one and the form is filled in. You only press Save."],
    ["Press and hold the icon", "Add a spend, add income or open Reports straight from the app icon."],
    ["Private when you want", "Hide the amounts on the widget alone. The buttons still work."]]],
  ["Find any record", "Open it", ["Records"], [
    ["Search", "Type a note, a label, a category or an amount."],
    ["Filters that work together", "Label, category, type, account and paid by. Choose many at once, then remove any one from the row above the list."],
    ["Totals that follow", "Income and spending at the top always match the records you are looking at."]]],
  ["Reports", "Open it", ["Reports"], [
    ["Overview", "Income, expenses and cash flow, compared with the last period, plus your average per day, average per record and biggest spends."],
    ["Categories, level by level", "A ring for the whole month. Tap a group, then a category, to reach the records inside it."],
    ["Calendar", "Every day with its total. The darker the day, the more you spent. Tap it to see why."],
    ["Labels", "What each label cost, across all categories."],
    ["Month or year", "Switch to a year to see the months side by side in a cash flow table."]]],
  ["Labels and categories", "Open it", ["More", "Labels"], [
    ["Labels in your colours", "Choose from 16 colours and 69 icons for a trip, a person or your bike."],
    ["Rename and merge", "Give a label a new name and every old record follows. Use a name that exists and the two become one."],
    ["48 categories to begin", "Food, vehicle, home, bills, loans and more, already sorted into groups."],
    ["Your own categories", "Add new ones, or change the name, colour and icon of the ones that are there."]]],
  ["Bills, budgets and goals", "Open it", ["More", "Monthly bills"], [
    ["Bills to pay", "EMI, rent, recharge. Unpaid ones show on Home with the due day. Tap to mark one paid and the expense is recorded."],
    ["Bills found for you", "Spentory looks for payments you make every month and offers to add them."],
    ["Budgets", "A limit for the whole month or for one category, with what is left."],
    ["Savings goals", "Count what you put aside for a phone, a trip or gold. It does not change your account balances."]]],
  ["Accounts and cards", "Open it", ["More", "Accounts"], [
    ["Bank and cash", "Set today's balance once. Each entry after that keeps it right."],
    ["Credit cards", "Enter the limit to see how much is still available to spend."],
    ["Loans, your way", "Count a loan as income and spending, or show loans apart so they do not hide what you really spent."]]],
  ["Make it yours", "Open it", ["More", "Appearance"], [
    ["A quick hello", "The logo draws itself and opens into your records, in about two seconds. From the widget you go straight to the form."],
    ["Six colours, light and dark", "Ocean, Lagoon, Emerald, Sunset, Berry and Graphite. Dark mode can follow your phone."],
    ["Three text sizes", "Small, normal or large, on every screen."],
    ["Hide amounts", "Tap the eye on Home and every amount is blurred. Good for a bus or an office."]]],
  ["Never lose a day", "Open it", ["More", "Daily reminder"], [
    ["Nightly reminder", "A notification at the time you choose, in your own words, even when the app is closed. Tap it to add an entry."],
    ["Catch up", "Missed a few days? Home shows your last record and takes you to the missing dates."],
    ["Works offline", "Adding, searching and reports need no internet. Only Drive backup does."]]],
  ["Import, export and backup", "Open it", ["More", "Backup"], [
    ["Come from Wallet", "Export a CSV from the Wallet app and choose it here. Accounts, categories, labels and notes come along, and importing the same file twice adds nothing twice."],
    ["Export CSV", "All your records, ready for Excel or Google Sheets."],
    ["Full backup and restore", "One file with everything in it. Save it anywhere, and restore it on any phone."],
    ["Google Drive backup", "The same files, saved to your own Drive by themselves.", "drive"]]],
];
$("groups").innerHTML = GROUPS.map(([t, b, , items], i) => `<section><h3>${t}<button data-go="${i}" aria-pressed="false" aria-label="${b}: ${t}">${b}</button></h3><dl>${items.map(([n, d, k]) => `<div><dt>${n}${k && !C.driveReady ? '<span class="soon">Opening soon</span>' : ""}</dt><dd>${d}</dd></div>`).join("")}</dl></section>`).join("");
if (C.driveReady) $("soon").remove();

/* The app inside the phone. It loads when it comes near, and the buttons above press the real buttons in it. */
let frame = null, started = null, lastWidth = 0;
// The app always believes it is on a phone 360 wide. The picture is then scaled to the room there is.
const fit = () => {
  const phone = innerWidth <= 900;
  if (phone && innerWidth === lastWidth) return; // the address bar hiding is not a new size
  lastWidth = innerWidth;
  const room = innerHeight - (phone ? 120 : innerHeight <= 620 ? 104 : 142), s = phone ? Math.min(1, (innerWidth - 58) / 360) : Math.min(.95, Math.max(.6, room / 640));
  const st = $("live").style;
  st.setProperty("--s", s); st.setProperty("--w", `${360 * s}px`); st.setProperty("--h", `${Math.round(Math.max(600 * s, Math.min(room, 760 * s)))}px`);
};
fit(); addEventListener("resize", fit);
const start = () => started ??= new Promise((ok) => {
  frame = Object.assign(document.createElement("iframe"), { src: "demo/index.html", title: "Spentory, running with sample records" });
  frame.onload = () => { let n = 0; const t = setInterval(() => { if (frame.contentDocument?.querySelector(".nav") || n++ > 100) { clearInterval(t); $("hint").textContent = "It is live. Tap anything."; ok(); } }, 50); };
  $("live").firstElementChild.replaceChildren(frame);
});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const press = async (name) => {
  for (let i = 0; i < 20; i++) {
    const d = frame.contentDocument, b = [...d.querySelectorAll(".nav button,.menu button")].find((x) => (x.ariaLabel || x.querySelector("b")?.textContent || x.textContent).trim() === name);
    if (b) return b.click();
    await wait(50);
  }
};
document.querySelectorAll("[data-go]").forEach((b) => b.onclick = async () => {
  document.querySelectorAll("[data-go]").forEach((x) => x.setAttribute("aria-pressed", x === b));
  if (matchMedia("(max-width:900px)").matches) document.querySelector(".pocket").scrollIntoView({ behavior: still ? "auto" : "smooth" });
  await start();
  for (let i = 0; i < 5; i++) { const open = [...frame.contentDocument.querySelectorAll("dialog[open]")].pop(); if (!open) break; open.querySelector('[aria-label="Close"]')?.click(); await wait(60); }
  const g = GROUPS[b.dataset.go];
  for (const x of g[2]) await press(x);
  $("hint").textContent = `Showing: ${g[0]}`;
});
new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); start(); } }, { rootMargin: "300px" }).observe($("live"));

/* The phone beside the feature list changes with the text you are reading */
const steps = [...document.querySelectorAll("[data-shot]")];
$("shots").innerHTML = steps.map((s, i) => `<img src="img/${s.dataset.shot}.webp" alt="" width="585" height="1266"${i ? "" : ' class="on"'}>`).join("");
const shots = $("shots").children;
// Shows the picture of whichever text is nearest the middle of the window.
let queued = false;
const follow = () => { queued = false; const mid = innerHeight / 2, far = steps.map((x) => { const r = x.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - mid); }), n = far.indexOf(Math.min(...far)); [...shots].forEach((x, k) => x.classList.toggle("on", k === n)); };
addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(follow); } }, { passive: true });
follow();

const once = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  once.unobserve(e.target); e.target.classList.add("seen");
  if (!still) e.target.querySelectorAll("[data-count]").forEach((n) => { const to = +n.dataset.count, t0 = performance.now(), f = (t) => { const p = Math.min(1, (t - t0) / 900); n.textContent = Math.round(to * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); });
}), { threshold: .4 });
document.querySelectorAll(".tile,.move").forEach((s) => once.observe(s));

// The founder's photo opens once it is well in view.
const portrait = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { portrait.disconnect(); $("founder").classList.add("seen"); } }, { threshold: .45 });
portrait.observe(document.querySelector(".portrait"));

document.querySelectorAll("[data-look]").forEach((b) => b.onclick = () => { document.querySelectorAll("[data-look]").forEach((x) => x.setAttribute("aria-pressed", x === b)); $("look").src = `img/${b.dataset.look}.webp`; });

/* Who visits and downloads: only what the privacy page says, and only once a sheet is connected */
const send = (o) => C.collectUrl ? fetch(C.collectUrl, { method: "POST", body: JSON.stringify(o), keepalive: true }).then((r) => r.json()) : Promise.resolve({});
if (C.collectUrl) { let seen = false; try { seen = sessionStorage.getItem("counted"); sessionStorage.setItem("counted", 1); } catch {} if (!seen) send({ event: "visit" }).catch(() => {}); }
const good = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length < 200;
const save = async (o) => {
  let r = await send(o);
  // If the sheet cannot check the Google sign-in, keep the address as an ordinary, unchecked one.
  if (!r.email && o.credential) { const p = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(o.credential.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)))); if (good(p.email || "")) r = await send({ event: "signup", email: p.email }); }
  if (r.email) keep.set("email", r.email);
  return r;
};
const fetchApk = () => { const a = Object.assign(document.createElement("a"), { href: "spentory.apk", download: "spentory.apk" }); document.body.append(a); a.click(); a.remove(); };
const dlg = $("get"), show = (done) => { $("gf").hidden = done; $("done").hidden = !done; if (!dlg.open) dlg.showModal(); };
const download = (o) => { fetchApk(); show(true); save({ ...o, event: "download" }).catch(() => {}); };
document.querySelectorAll("[data-get]").forEach((b) => b.onclick = () => { const e = keep.get("email"); $("card")?.remove(); if (!C.collectUrl || e) download(e ? { email: e } : {}); else show(false); });
dlg.querySelectorAll(".x").forEach((x) => x.onclick = () => dlg.close());
dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };
$("gf").onsubmit = (e) => { e.preventDefault(); const v = $("email").value.trim().toLowerCase(); if (!good(v)) { document.querySelector(".err").textContent = "Enter a full email, like name@gmail.com."; $("email").focus(); return; } keep.set("email", v); download({ email: v }); };

/* The pop-up on arrival: Google's own. Where Google shows nothing, a small card with its button and an email box. */
const thanks = (el) => { el.innerHTML = "<b>Thank you</b><p>We will write only when there is something new.</p>"; setTimeout(() => el.remove(), 3000); };
const card = () => {
  if ($("card") || dlg.open || keep.get("asked") || keep.get("email")) return;
  const el = Object.assign(document.createElement("form"), { className: "card", id: "card", noValidate: true });
  el.innerHTML = '<button type="button" class="x" aria-label="Close">×</button><b>Hear about new versions</b><p>Leave your email and we will tell you when Spentory is updated. <a href="privacy.html">Privacy</a></p><input type="email" aria-label="Email" autocomplete="email" placeholder="you@example.com"><p class="err" role="alert"></p><button class="btn wide">Continue</button>';
  el.querySelector(".x").onclick = () => { keep.set("asked", 1); el.remove(); };
  el.onsubmit = async (e) => { e.preventDefault(); const v = el.querySelector("input").value.trim().toLowerCase(), m = el.querySelector(".err"); if (!good(v)) return m.textContent = "Enter a full email, like name@gmail.com."; try { const r = await save({ event: "signup", email: v }); if (!r.email) throw 0; thanks(el); } catch { m.textContent = "Not saved. Check your connection and try again."; } };
  document.body.append(el);
  if (window.google?.accounts) { const g = document.createElement("div"); g.className = "gsi"; el.querySelector("input").before(g); google.accounts.id.renderButton(g, { theme: "outline", size: "large", width: Math.min(316, innerWidth - 84), text: "continue_with" }); }
};
if (C.collectUrl && !keep.get("email")) {
  if (C.googleClientId) {
    const s = Object.assign(document.createElement("script"), { src: "https://accounts.google.com/gsi/client", async: true });
    s.onload = () => {
      google.accounts.id.initialize({ client_id: C.googleClientId, callback: ({ credential }) => {
        if (dlg.open && !$("gf").hidden) return download({ credential });
        const el = $("card"); if (el) thanks(el);
        save({ event: "signup", credential }).catch(() => {});
      } });
      google.accounts.id.renderButton($("gbtn"), { theme: "outline", size: "large", width: Math.min(360, innerWidth - 96), text: "continue_with" });
      // Closing Google's pop-up is a "no", so the card stays away then.
      google.accounts.id.prompt((m) => { if (m.isDismissedMoment?.()) keep.set("asked", 1); else if (m.isSkippedMoment?.()) setTimeout(card, 3000); });
    };
    s.onerror = () => setTimeout(card, 6000);
    document.head.append(s);
  } else setTimeout(card, 6000);
}
}
