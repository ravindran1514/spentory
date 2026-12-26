// Made-up records for the demo and the pictures on the website. No real person's data.
// Dates end on the day given, so the demo always looks current.
function spentorySample(today) {
const end = new Date(today + "T12:00"), pad = (n) => String(n).padStart(2, "0");
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), pick = (a) => a[Math.floor(rnd() * a.length)];
const entries = [];
const add = (d, time, category, rupees, o = {}) => { const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${time}`; if (d <= end) entries.push({ id: "s" + entries.length, account: "bank", category, amount: Math.round(rupees * 100), date, pay: "UPI", ...o }); };
const food = [["Filter coffee", 1002, 30], ["Lunch", 1001, 140], ["Groceries", 1000, 620], ["Tea and snacks", 1002, 45], ["Biryani", 1001, 220], ["Fruit", 1000, 180]];
for (let m = 5; m >= 0; m--) {
  const y = end.getFullYear(), mo = end.getMonth() - m, day = (n) => new Date(y, mo, n, 12), last = new Date(y, mo + 1, 0).getDate();
  add(day(1), "10:00", 10011, 52000, { label: "Salary", note: "Salary" });
  add(day(3), "09:10", 3005, -12000, { note: "House rent", bill: "rent" });
  add(day(5), "11:00", 8006, -4200, { note: "Bike EMI", label: "Bike", bill: "emi" });
  add(day(7), "18:20", 7002, -799, { note: "Broadband" });
  add(day(8), "20:00", 3002, -(1100 + rnd() * 700), { note: "Electricity" });
  for (let n = 1; n <= last; n++) {
    if (rnd() < .82) { const f = pick(food); add(day(n), pick(["09:20", "13:10", "17:45"]), f[1], -Math.round(f[2] * (.8 + rnd() * .5)), { note: f[0], pay: pick(["UPI", "UPI", "Cash"]) }); }
    if (n % 6 === 2) add(day(n), "08:40", 5000, -Math.round(420 + rnd() * 260), { note: "Petrol", label: "Bike", account: "card", pay: "Card" });
    if (n % 9 === 4) add(day(n), "19:30", pick([2000, 6008, 6010, 6001]), -Math.round(250 + rnd() * 1300), { label: pick(["Family", undefined, "Friends"]) });
  }
  if (m === 1) { add(day(14), "07:00", 6009, -6400, { note: "Train and hotel", label: "Goa trip" }); add(day(16), "20:30", 1001, -1850, { note: "Beach dinner", label: "Goa trip", account: "card", pay: "Card" }); }
  add(day(20), "10:00", 20001, -3000, { to: "card" });
}
for (const e of entries) for (const k in e) if (e[k] === undefined) delete e[k];
return {
  version: 1, entries, theme: "light",
  accounts: [{ id: "bank", name: "Bank account", opening: 1840000, limit: 0, color: "#2457e6", icon: "bank" }, { id: "card", name: "Credit card", opening: 0, limit: 5000000, color: "#0a8f7f", icon: "card" }, { id: "cash", name: "Cash", opening: 235000, limit: 0, color: "#d97706", icon: "cash" }],
  budgets: { 0: 4500000, 1001: 350000, 5000: 300000 }, categories: [],
  labels: [{ name: "Bike", color: "#8145d8", icon: "bike" }, { name: "Family", color: "#d6336c", icon: "heart" }, { name: "Goa trip", color: "#0f8fcf", icon: "plane" }, { name: "Friends", color: "#d97706", icon: "users" }, { name: "Salary", color: "#1f9254", icon: "wallet" }],
  bills: [{ id: "rent", name: "House rent", amount: 1200000, day: 3, category: 3005, account: "bank" }, { id: "emi", name: "Bike EMI", amount: 420000, day: 5, category: 8006, account: "bank", label: "Bike" }, { id: "net", name: "Broadband", amount: 79900, day: 28, category: 7002, account: "bank" }, { id: "card", name: "Insurance", amount: 145000, day: 30, category: 8008, account: "bank" }],
  goals: [{ id: "g1", name: "New phone", target: 4000000, saved: 2650000, color: "#0a8f7f", icon: "phone" }, { id: "g2", name: "Goa again", target: 2500000, saved: 900000, color: "#0f8fcf", icon: "plane" }],
};
}
