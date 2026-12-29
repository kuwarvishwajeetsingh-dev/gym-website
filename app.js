// Change the gym's details here.
const GYM = { name: "IronPulse Fitness", whatsapp: "" }; // e.g. "91XXXXXXXXXX"; empty = visitor picks a contact
const $ = s => document.querySelector(s), all = s => document.querySelectorAll(s);
all(".name").forEach(e => (e.textContent = GYM.name));
document.title = GYM.name;
all(".wa").forEach(a => Object.assign(a, { href: `https://wa.me/${GYM.whatsapp}?text=${encodeURIComponent(`Hi ${GYM.name}, ${a.dataset.text}.`)}`, target: "_blank", rel: "noopener noreferrer" }));

if (matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches)
  all(".tilt").forEach(el => {
    el.onpointermove = e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg)`;
    };
    el.onpointerleave = () => (el.style.transform = "");
  });

$("#bmi").onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target), m = (f.get("ft") * 30.48 + f.get("in") * 2.54) / 100, b = f.get("kg") / (m * m);
  e.target.querySelector("output").textContent = `BMI ${b.toFixed(1)}: ${b < 18.5 ? "below" : b < 25 ? "within" : "above"} the usual range. Every session counts.`;
};

// Streak: kept only in this browser. A Sunday off does not break it.
const day = d => d.toLocaleDateString("en-CA");
const previous = () => { const d = new Date(); do d.setDate(d.getDate() - 1); while (d.getDay() === 0); return day(d); };
let data = { name: "", streak: 0, visits: 0, last: "" };
try {
  const s = JSON.parse(localStorage.getItem("streak")) || {};
  data = { name: String(s.name || "").slice(0, 24), streak: Number(s.streak) || 0, visits: Number(s.visits) || 0, last: String(s.last || "") };
} catch {}
const save = () => { try { localStorage.setItem("streak", JSON.stringify(data)); } catch {} };
const photo = new Image(); photo.src = "hero.jpg";

function draw() {
  const c = $("#cv").getContext("2d"), live = data.last >= previous() ? data.streak : 0;
  c.fillStyle = "#111"; c.fillRect(0, 0, 1080, 1350);
  if (photo.naturalWidth) { const w = photo.height * 0.8; c.drawImage(photo, Math.min(photo.width * 0.72 - w / 2, photo.width - w), 0, w, photo.height, 0, 0, 1080, 1350); }
  const g = c.createLinearGradient(0, 400, 0, 1350); g.addColorStop(0, "#0000"); g.addColorStop(0.6, "#000e");
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1350);
  const text = (t, y, size, color) => { c.fillStyle = color; c.font = `${size}px Impact, "Arial Narrow", sans-serif`; c.fillText(t, 60, y, 960); };
  text(GYM.name.toUpperCase(), 110, 70, "#38c182");
  text("NO EXCUSES. JUST PROGRESS.", 770, 72, "#fff");
  text(`${live} DAY STREAK 🔥`, 960, 150, "#38c182");
  text(`${data.name || "I"} ${data.name ? "is" : "am"} showing up · ${data.visits} visits`, 1070, 50, "#fff");
  c.fillStyle = "#38c182"; c.fillRect(0, 1210, 1080, 140);
  text("Can you beat my streak? Join me 💪", 1297, 56, "#111");
}
photo.onload = draw;
$("#who").value = data.name;
$("#who").oninput = e => { data.name = e.target.value.trim(); save(); draw(); };
$("#check").onclick = () => {
  const today = day(new Date());
  if (data.last === today) return ($("#msg").textContent = "Already counted today.");
  data.streak = data.last >= previous() ? data.streak + 1 : 1;
  data.visits++; data.last = today; save(); draw();
  $("#msg").textContent = "Done. See you next time!";
};
$("#share").onclick = () => $("#cv").toBlob(async blob => {
  const file = new File([blob], "my-streak.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] }).catch(() => {});
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(file), download: file.name });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $("#msg").textContent = "Image saved. Post it anywhere.";
});
draw();

// Service arrows and gallery filters
["prev", "next"].forEach((id, i) => ($("#" + id).onclick = () => $(".slider").scrollBy({ left: i ? 390 : -390 })));
all(".filters button").forEach(b => (b.onclick = () => {
  all(".filters button").forEach(x => x.classList.toggle("on", x === b));
  all(".gal figure").forEach(f => (f.hidden = b.dataset.f !== "all" && f.dataset.cat !== b.dataset.f));
}));
