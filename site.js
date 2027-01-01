{
const C = window.SPENTORY, $ = (i) => document.getElementById(i), still = matchMedia("(prefers-reduced-motion:reduce)").matches;
const keep = { get(k) { try { return localStorage.getItem("site-" + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem("site-" + k, v); } catch {} } };

/* The app inside the phone. It loads when it comes near, and the buttons above press the real buttons in it. */
let frame = null, started = null, lastWidth = 0;
// The app always believes it is on a phone 360 wide. The picture is then scaled to the room there is.
const fit = () => {
  const phone = innerWidth <= 900;
  if (phone && innerWidth === lastWidth) return; // the address bar hiding is not a new size
  lastWidth = innerWidth;
  const room = innerHeight - (phone ? 190 : innerHeight <= 620 ? 104 : 142), s = phone ? Math.min(1, (innerWidth - 58) / 360) : Math.min(.95, Math.max(.6, room / 640));
  const st = $("live").style;
  st.setProperty("--s", s); st.setProperty("--w", `${360 * s}px`); st.setProperty("--h", `${Math.round(Math.max(600 * s, Math.min(room, 760 * s)))}px`);
};
fit(); addEventListener("resize", fit);
const start = () => started ??= new Promise((ok) => {
  frame = Object.assign(document.createElement("iframe"), { src: "demo/index.html", title: "Spentory, running with sample records", allow: "microphone" });
  frame.onload = () => { let n = 0; const t = setInterval(() => { if (frame.contentDocument?.querySelector(".nav") || n++ > 100) { clearInterval(t); ok(); } }, 50); };
  $("live").firstElementChild.replaceChildren(frame);
});
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const press = async (name) => {
  for (let i = 0; i < 20; i++) {
    const d = frame.contentDocument, b = [...d.querySelectorAll(".nav button,.menu button,.way,.views button")].find((x) => (x.ariaLabel || x.querySelector("b")?.textContent || x.textContent).trim() === name);
    if (b) return b.click();
    await wait(50);
  }
};
const goes = [...document.querySelectorAll("[data-go]")];
goes.forEach((b) => b.onclick = async () => {
  goes.forEach((x) => x.setAttribute("aria-pressed", x === b));
  $("hint").textContent = b.querySelector("span").textContent;
  b.scrollIntoView({ block: "nearest", inline: "center", behavior: still ? "auto" : "smooth" });
  await start();
  for (let i = 0; i < 5; i++) { const open = [...frame.contentDocument.querySelectorAll("dialog[open]")].pop(); if (!open) break; open.querySelector('[aria-label="Close"]')?.click(); await wait(60); }
  for (const x of b.dataset.go.split(">")) await press(x);
});
new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); start(); } }, { rootMargin: "300px" }).observe($("live"));

// The email card stays out of the way while someone is using the app on the page.
new IntersectionObserver((es) => document.body.classList.toggle("trying", es[0].isIntersecting), { threshold: .25 }).observe($("demo"));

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
