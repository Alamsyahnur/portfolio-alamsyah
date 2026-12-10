// =====================================
// PORTFOLIO ALAMSYAH - tema CSR
// =====================================
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- 1. Daun melayang di layar pembuka ----------
const canvas = document.getElementById("leafCanvas");
const ctx = canvas.getContext("2d");
let leaves = [];

function resize() {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
}
function makeLeaf() {
  return {
    x: Math.random() * canvas.width,
    y: canvas.height + Math.random() * canvas.height,
    size: 6 + Math.random() * 10,
    speed: .3 + Math.random() * .7,
    sway: Math.random() * Math.PI * 2,
    angle: Math.random() * Math.PI
  };
}
function drawLeaf(l) {
  ctx.save();
  ctx.translate(l.x, l.y);
  ctx.rotate(l.angle);
  ctx.fillStyle = l.size > 11 ? "rgba(242, 184, 75, .35)" : "rgba(255, 240, 220, .25)"; // debu jalan
  ctx.beginPath();
  ctx.ellipse(0, 0, l.size, l.size / 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function animateLeaves() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  leaves.forEach(l => {
    l.y -= l.speed;                       // naik pelan seperti benih tertiup
    l.sway += .01;
    l.x += Math.sin(l.sway) * .5;
    l.angle += .005;
    if (l.y < -20) Object.assign(l, makeLeaf(), { y: canvas.height + 20 });
    drawLeaf(l);
  });
  requestAnimationFrame(animateLeaves);
}
resize();
addEventListener("resize", resize);
leaves = Array.from({ length: 28 }, makeLeaf);
if (!calm) animateLeaves();

// ---------- Cerita pembuka: truk tambang berjalan mengikuti scroll ----------
const story = document.querySelector(".story");
const $ = id => document.getElementById(id);
const clamp = v => Math.min(Math.max(v, 0), 1);
const seg = (p, a, b) => clamp((p - a) / (b - a));
const ease = t => t * t * (3 - 2 * t);
const villageParts = document.querySelectorAll("#village .v");
const wheels = document.querySelectorAll("#truck .wheel");
const storyTexts = document.querySelectorAll(".st");
const lamps = document.querySelectorAll(".lamp");
const dusts = document.querySelectorAll(".dust");
const clouds = document.querySelectorAll(".cloud");
const birds = document.querySelectorAll(".bird");

function updateStory() {
  const max = story.offsetHeight - innerHeight;
  const p = calm ? 1 : clamp(-story.getBoundingClientRect().top / max);

  // 1. Truk berjalan dari area tambang menuju desa
  const tx = 150 + 1150 * ease(seg(p, .02, .86));
  $("truck").setAttribute("transform", `translate(${tx} 690)`);
  wheels.forEach(w => w.setAttribute("transform", `rotate(${tx * 1.6})`));

  // 2. Bibit reklamasi, rumah, dan sekolah muncul saat truk lewat
  villageParts.forEach(v => {
    const t = ease(clamp((tx - (+v.dataset.x - 260)) / 140));
    v.setAttribute("transform", `translate(0 ${(1 - t) * 50})`);
    v.style.opacity = t;
  });

  // 3. Kamera mengikuti truk, lalu menjauh memperlihatkan semuanya
  const z = ease(seg(p, .6, .93));
  const scale = 2.4 - 1.4 * z;
  const cx = tx * (1 - z) + 800 * z;
  $("world").setAttribute("transform", `translate(800 640) scale(${scale}) translate(${-cx} -640)`);

  // 4. Malam berganti pagi
  $("dayLayer").setAttribute("opacity", seg(p, .45, .85));
  $("sun").setAttribute("cy", 360 - 160 * ease(seg(p, .45, .9)));
  $("stars").setAttribute("opacity", 1 - seg(p, .25, .55));

  // Lampu jalan menyala saat truk lewat (malam), padam saat pagi
  lamps.forEach(l => {
    const on = clamp((tx - (+l.dataset.x - 140)) / 60) * (1 - seg(p, .5, .75));
    l.querySelector(".glow").setAttribute("opacity", on * .55);
  });

  // Debu di belakang truk
  const driving = p > .02 && p < .86 ? 1 : 0;
  dusts.forEach((d, i) => {
    d.setAttribute("cx", tx - 110 - i * 26);
    d.setAttribute("cy", 676 - i * 5);
    d.setAttribute("r", 7 + i * 3);
    d.setAttribute("opacity", driving * (.45 - i * .06));
  });

  // Awan dan burung muncul saat pagi
  const morning = seg(p, .5, .8);
  $("clouds").setAttribute("opacity", morning);
  clouds.forEach(c => { const [x, y] = c.getAttribute("transform").match(/[\d.]+/g); c.dataset.x = c.dataset.x || x; c.dataset.y = c.dataset.y || y; c.setAttribute("transform", `translate(${+c.dataset.x + p * 500 * +c.dataset.s} ${c.dataset.y})`); });
  birds.forEach(b => { const t = seg(p, .7 + b.dataset.d / 1000, 1); b.setAttribute("transform", `translate(${-60 + 1750 * t} ${+b.dataset.y - 30 * Math.sin(t * 6)})`); b.setAttribute("opacity", t > 0 && t < 1 ? 1 : 0); });

  // 5. Teks muncul dan hilang
  storyTexts.forEach(t => {
    const a = +t.dataset.in, b = +t.dataset.out;
    const o = Math.min(seg(p, a, a + .06), 1 - seg(p, b - .06, b));
    t.style.opacity = o;
    t.style.transform = `translateY(${(1 - o) * 20}px)`;
    t.style.pointerEvents = o > .5 ? "auto" : "none";
  });
  $("cue").style.opacity = 1 - seg(p, 0, .05);
}
let ticking = false;
addEventListener("scroll", () => {
  if (!ticking) { ticking = true; requestAnimationFrame(() => { updateStory(); ticking = false; }); }
});
addEventListener("resize", updateStory);
updateStory();

// ---------- 2. Navbar aktif mengikuti scroll ----------
const links = document.querySelectorAll(".nav-link");
const sections = [...links].map(a => document.querySelector(a.getAttribute("href")));
addEventListener("scroll", () => {
  let current = 0;
  sections.forEach((s, i) => { if (scrollY >= s.offsetTop - 200) current = i; });
  links.forEach((a, i) => a.classList.toggle("active", i === current));
  growTimeline();
});

// ---------- 3. Timeline tumbuh seperti batang tanaman ----------
function growTimeline() {
  document.querySelectorAll(".timeline").forEach(tl => {
    const r = tl.getBoundingClientRect();
    const progress = Math.min(Math.max((innerHeight * .75 - r.top) / r.height, 0), 1);
    tl.style.setProperty("--grow", progress);
    tl.querySelectorAll("li").forEach(li => {
      const liTop = li.getBoundingClientRect().top;
      li.classList.toggle("on", liTop < innerHeight * .75);
    });
  });
}
growTimeline();

// Ikon pilar CSR tergambar saat terlihat
const pillarObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("on"); pillarObs.unobserve(e.target); }
}), { threshold: .4 });
document.querySelectorAll(".pillar").forEach(p => pillarObs.observe(p));

// ---------- 4. Angka dampak menghitung naik ----------
const counter = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, target = +el.dataset.count;
    let n = 0;
    const step = Math.ceil(target / 60);
    const run = () => {
      n = Math.min(n + step, target);
      el.textContent = n + (n === target ? "+" : "");
      if (n < target) requestAnimationFrame(run);
    };
    calm ? (el.textContent = target + "+") : run();
    counter.unobserve(el);
  });
}, { threshold: .6 });
document.querySelectorAll("[data-count]").forEach(el => counter.observe(el));

// ---------- 5. Efek tetesan air pada tombol ----------
document.addEventListener("click", e => {
  const btn = e.target.closest(".btn");
  if (!btn || calm) return;
  const r = btn.getBoundingClientRect();
  const d = document.createElement("span");
  const size = Math.max(r.width, r.height);
  d.className = "drop";
  d.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
  btn.appendChild(d);
  setTimeout(() => d.remove(), 700);
});

// ---------- 6. Data portfolio (ganti dengan karya asli) ----------
// Simpan gambar di folder assets/ lalu tulis namanya di "img"
const data = {
  projects: [
    { title: "City Light App", desc: "Aplikasi mobile & web untuk melaporkan dan memantau lampu jalan yang mati, lengkap dengan foto, lokasi, dan status laporan real-time. Dikerjakan bersama rekan tim.",
      media: [
        { t: "img", src: "assets/citylight-home.jpg" },
        { t: "img", src: "assets/citylight-riwayat.jpg" },
        { t: "img", src: "assets/citylight-tim-1.jpg" },
        { t: "img", src: "assets/citylight-tim-2.jpg" }
      ] },
    { title: "Animasi 2D & 3D", desc: "Fokus utama pembuatan animasi ini adalah mengenalkan masyarakat pada apa itu karbon, sebagai bentuk edukasi bernuansa CSR. Selain itu juga membuat karakter 2D serta model dan animasi 3D dengan Blender.",
      media: [
        { t: "video", src: "assets/anim-2.mp4", poster: "assets/anim-2.jpg" },
        { t: "video", src: "assets/anim-1.mp4", poster: "assets/anim-1.jpg" },
        { t: "img", src: "assets/animasi.jpg" }
      ] },
    { title: "Game Kampus Amikom", img: "assets/game.jpg", desc: "Proyek animasi dan pengembangan game kampus, dipresentasikan dalam seminar hasil proyek." },
    { title: "Konten Inconective", desc: "Desain konten berita dan komunitas untuk Instagram Inconective selama magang.",
      media: [
        { t: "img", src: "assets/inconective-1.jpg" },
        { t: "img", src: "assets/inconective-2.jpg" },
        { t: "img", src: "assets/inconective-3.jpg" },
        { t: "img", src: "assets/inconective.jpg" }
      ] }
  ],
  certificates: [
    { title: "MySkill Campus Ambassador Batch 2", img: "assets/cert-myskill.jpg", desc: "Ambassador Level 2 Prime, periode Mei – Agustus 2026." },
    { title: "Copywriting Introduction", img: "assets/cert-copywriting.jpg", desc: "Certificate of Course Completion – MySkill, Juni 2026." },
    { title: "Creating Integrated Marketing Plan", img: "assets/cert-marketing.jpg", desc: "Certificate of Course Completion – MySkill, Juni 2026." },
    { title: "Descriptive Statistic in Excel", img: "assets/cert-excel.jpg", desc: "Certificate of Course Completion – MySkill, Juni 2026." },
    { title: "English Certification Program", img: "assets/cert-english.jpg", desc: "EPrT – Universitas Amikom Purwokerto, Februari 2026." },
    { title: "Microsoft Office Training", img: "assets/cert-msoffice.jpg", desc: "Word, Excel, dan PowerPoint – TRUST Training Partners." },
    { title: "Dibimbing – Certificate of Participation", img: "assets/cert-dibimbing.jpg", desc: "Program digital skill bidang Business Marketing: HR." },
    { title: "Event Volunteer", img: "assets/cert-volunteer.jpg", desc: "Certificate of Appreciation sebagai relawan acara di Purwokerto." }
  ],
  committees: [
    { title: "Humas Rector Cup Amikom", img: "assets/rectorcup.jpg", desc: "April – Juni 2024. Mengelola komunikasi publik dan hubungan dengan peserta serta pihak eksternal." },
    { title: "Ticketing Konser Shaolin Music", img: "assets/shaolin.jpg", desc: "Agustus – September 2023. Mengelola penjualan, pendataan, dan distribusi tiket." },
    { title: "Leasing Officer Dies Natalis BEM", img: "assets/diesnatalis.jpg", desc: "September – Oktober 2026. Mencari sponsor dan mitra serta mengelola kebutuhan pendanaan." }
  ],
  organizations: [
    { title: "BEM Universitas Amikom Purwokerto", img: "assets/bem.jpg", desc: "Bidang Keuangan: mengelola keuangan acara internal dan eksternal, berkoordinasi dengan sponsor dan vendor." },
    { title: "Crew Ospek Amikom 2024 – 2025", img: "assets/ospek.jpg", desc: "Menyambut peserta baru, mengatur check-in, dan membantu koordinasi antardivisi." },
    { title: "Gerakan Memutus Rantai Jawa Tengah", img: "assets/gmr-3.jpg", desc: "Juni 2025 – Januari 2026. Kegiatan sosial, pengabdian masyarakat, dan program kemanusiaan." }
  ]
};

// Jumlah pada folder otomatis mengikuti data
document.querySelectorAll(".folder").forEach(f => {
  f.querySelector("b").textContent = data[f.dataset.cat].length;
});

const gallery = document.getElementById("gallery");
const track = document.getElementById("track");
const tabs = document.querySelectorAll("#tabs button");

function showCategory(cat) {
  gallery.hidden = false;
  tabs.forEach(t => t.classList.toggle("active", t.dataset.cat === cat));
  track.innerHTML = "";
  data[cat].forEach((item, i) => {
    const card = document.createElement("article");
    card.className = "card";
    card.style.animationDelay = i * .08 + "s";
    const list = item.media || [{ t: "img", src: item.img }];
    const cover = list[0];
    const coverHTML = cover.t === "video"
      ? `<video src="${cover.src}" poster="${cover.poster || ""}" autoplay muted loop playsinline></video>`
      : `<img src="${cover.src}" alt="${item.title}" onerror="this.outerHTML='<div class=ph></div>'">`;
    card.innerHTML = `${coverHTML}${list.length > 1 ? `<span class="badge">${cover.t === "video" ? "▶ " : ""}${list.length} media</span>` : ""}
      <div><h4>${item.title}</h4><p>${item.desc}</p><button class="btn">Details</button></div>`;
    card.querySelector("button").onclick = () => openModal(item);
    track.appendChild(card);
  });
  track.scrollLeft = 0;
}

document.querySelectorAll(".folder").forEach(f =>
  f.addEventListener("click", () => {
    showCategory(f.dataset.cat);
    gallery.scrollIntoView({ block: "start" });
  })
);
tabs.forEach(t => t.addEventListener("click", () => showCategory(t.dataset.cat)));
document.getElementById("prev").onclick = () => track.scrollBy({ left: -300 });
document.getElementById("next").onclick = () => track.scrollBy({ left: 300 });

// ---------- 7. Modal detail ----------
const modal = document.getElementById("modal");
const mMedia = document.getElementById("mMedia");
const mThumbs = document.getElementById("mThumbs");
function openModal(item) {
  const list = item.media || [{ t: "img", src: item.img }];
  const show = i => {
    const m = list[i];
    mMedia.innerHTML = m.t === "video"
      ? `<video src="${m.src}" controls autoplay loop playsinline></video>`
      : `<img src="${m.src}" alt="${item.title}">`;
    [...mThumbs.children].forEach((b, k) => b.classList.toggle("on", k === i));
  };
  mThumbs.innerHTML = "";
  if (list.length > 1) list.forEach((m, i) => {
    const b = document.createElement("button");
    b.innerHTML = `<img src="${m.poster || m.src}" alt="">${m.t === "video" ? '<span class="play">▶</span>' : ""}`;
    b.onclick = () => show(i);
    mThumbs.appendChild(b);
  });
  show(0);
  document.getElementById("mTitle").textContent = item.title;
  document.getElementById("mDesc").textContent = item.desc;
  modal.classList.add("show");
}
function closeModal() { modal.classList.remove("show"); mMedia.innerHTML = ""; }
document.getElementById("modalClose").onclick = closeModal;
modal.onclick = e => { if (e.target === modal) closeModal(); };
addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

// ---------- 8. Form pesan (membuka aplikasi email) ----------
document.getElementById("mailForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("mName").value;
  const msg = document.getElementById("mMsg").value;
  location.href = `mailto:alamsyah.nurramadhan1@gmail.com?subject=Pesan dari ${encodeURIComponent(name)}&body=${encodeURIComponent(msg)}`;
});

// ---------- 9. Komentar (tersimpan di browser pengunjung) ----------
const cList = document.getElementById("cList");
let comments = [];
try { comments = JSON.parse(localStorage.getItem("comments")) || []; } catch {}

function renderComments() {
  cList.innerHTML = "";
  comments.forEach(c => {
    const li = document.createElement("li");
    li.innerHTML = `<small></small><b></b><p></p>`;
    li.querySelector("small").textContent = c.date;
    li.querySelector("b").textContent = c.name;
    li.querySelector("p").textContent = c.text;
    cList.appendChild(li);
  });
  document.getElementById("cCount").textContent = comments.length;
}
document.getElementById("commentForm").addEventListener("submit", e => {
  e.preventDefault();
  comments.unshift({
    name: document.getElementById("cName").value,
    text: document.getElementById("cText").value,
    date: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
  });
  try { localStorage.setItem("comments", JSON.stringify(comments)); } catch {}
  renderComments();
  e.target.reset();
});
renderComments();

// ---------- Foto GMR: klik untuk memperbesar ----------
document.querySelectorAll(".gmr-grid figure").forEach(f =>
  f.addEventListener("click", () => openModal({
    img: f.querySelector("img").src,
    title: "Gerakan Memutus Rantai",
    desc: f.querySelector("figcaption").textContent
  }))
);
