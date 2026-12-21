import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown, ArrowUpRight, BadgePercent, Bath, BedDouble, Car, Check, ChevronRight,
  Expand, Flame, Gem, KeyRound, Leaf, MapPin, Maximize2, MessageCircle, Pause, Play,
  Sparkles, Sun, Trophy, Wind, X, ZoomIn, ZoomOut,
} from "lucide-react";
import heroVideo from "./assets/hero.mp4";
import promoPoster from "./assets/promo.jpg";
import sitePlan from "./assets/site.jpg?width=1600";
import typesPoster from "./assets/promo.jpg?width=900";
import livingTv from "./assets/3.jpg?width=900";
import terrace from "./assets/2.jpg?width=900";
import kidsRoom from "./assets/4.jpg?width=900";
import livingSofa from "./assets/1.jpg?width=900";

/* ---------- scroll reveal ---------- */
function Reveal({ children, kind = "reveal", delay = 0, className = "" }: {
  children: ReactNode; kind?: string; delay?: number; className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { el.classList.add("is-in"); io.disconnect(); } }),
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`${kind} ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

const rp = (n: number) => "Rp " + Math.round(n).toLocaleString("id-ID");

const WA_DISPLAY = "+62 851-8750-8679";
const waLink = (text = "Halo, saya tertarik Cendana Residence 2, mohon info unit dan jadwal survey") =>
  `https://wa.me/6285187508679?text=${encodeURIComponent(text)}`;

const TYPES = [
  { id: "mahoni", name: "Mahoni", lt: 72, lb: 57, price: 1_300_000_000, label: "1,3 M", tag: "Pilihan cerdas untuk keluarga muda", desc: "Layout efisien di lahan 72 m² — ruang keluarga lega, dapur menyatu, dan carport kanopi siap pakai." },
  { id: "banyan", name: "Banyan", lt: 72, lb: 63, price: 1_400_000_000, label: "1,4 M", tag: "Favorit · 3 kamar tidur · 3 kamar mandi", desc: "Desain Tropical Minimalist dengan sudut santai dan taman kecil pribadi. Tipe paling dicari di Cendana Residence 2." },
  { id: "gaharu", name: "Gaharu", lt: 84, lb: 67, price: 1_600_000_000, label: "1,6 M", tag: "Lahan terluas, ruang paling lapang", desc: "LT 84 m² memberi napas lebih: taman lebih besar, fasad lebih gagah, privasi lebih terjaga." },
] as const;

type UnitGroup = { id: string; title: string; icon: ReactNode; note: string; units: { code: string; type: string }[] };
const UNIT_GROUPS: UnitGroup[] = [
  { id: "limited", title: "Limited · Tipe 7", icon: <Flame size={18} />, note: "Unit tipe 7 Banyan — jumlahnya sangat terbatas.", units: [{ code: "D5/1", type: "Banyan" }, { code: "D5/32", type: "Banyan" }] },
  { id: "view", title: "View Terbaik", icon: <Leaf size={18} />, note: "Menghadap view paling natural di kawasan.", units: [{ code: "D2/6", type: "Banyan" }, { code: "D3/8", type: "Banyan" }, { code: "D5/17", type: "Banyan" }] },
  { id: "good", title: "Good Number", icon: <Gem size={18} />, note: "Nomor cantik pembawa hoki — angka 8 favorit.", units: ["D1/8", "D2/8", "D3/8", "D3/18", "D5/8", "D5/18"].map((c) => ({ code: c, type: "Banyan" })) },
  { id: "sport", title: "Dekat Sport Club", icon: <Trophy size={18} />, note: "Selangkah ke sport club & jogging track.", units: [{ code: "C1/2", type: "Damar" }, { code: "C2/9", type: "Damar" }, { code: "D1/9", type: "Banyan" }] },
];

const GALLERY = [
  { src: terrace, title: "Sudut Santai Pribadi", desc: "Teras kecil dengan roster wall — tempat kopi sore & ngobrol santai.", tall: true },
  { src: livingTv, title: "Ruang Keluarga & Inner Courtyard", desc: "Pintu kaca besar membuka ke taman dalam, cahaya masuk sepanjang hari.", tall: false },
  { src: kidsRoom, title: "Kamar Anak + Meja Belajar", desc: "Built-in wardrobe & meja belajar, rapi sejak hari pertama.", tall: true },
  { src: livingSofa, title: "Smart Door Lock di Pintu Utama", desc: "Masuk rumah tanpa kunci fisik, dinding cermin bikin ruang terasa luas.", tall: false },
];

const PROMOS = ["FREE PPN 100%", "FREE BPHTB", "FREE Biaya KPR", "FREE SHM & AJB", "FREE Kanopi", "FREE AC 1 Unit", "FREE Smart Door Lock", "Hold Unit Cukup 3 Juta"];

export default function App() {
  const [scrollY, setScrollY] = useState(0);
  const [vh, setVh] = useState(800);
  const [typeId, setTypeId] = useState<string>("banyan");
  const [dp, setDp] = useState(10);
  const [tenor, setTenor] = useState(20);
  const [rate, setRate] = useState(6.5);
  const [groupId, setGroupId] = useState("limited");
  const [pickedUnit, setPickedUnit] = useState<{ code: string; type: string } | null>({ code: "D5/1", type: "Banyan" });
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [planZoom, setPlanZoom] = useState(1);
  const [planOpen, setPlanOpen] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const toggleVideo = () => {
    const v = videoRef.current; if (!v) return;
    if (v.paused) { void v.play(); setVideoPlaying(true); }
    else { v.pause(); setVideoPlaying(false); }
  };

  useEffect(() => {
    let raf = 0;
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setScrollY(window.scrollY)); };
    const onResize = () => setVh(window.innerHeight);
    onResize(); onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onResize); cancelAnimationFrame(raf); };
  }, []);

  const heroP = Math.min(1, scrollY / Math.max(1, vh)); // 0..1 scrub through hero
  const docH = typeof document !== "undefined" ? document.documentElement.scrollHeight - vh : 1;
  const progress = Math.min(1, scrollY / Math.max(1, docH));

  const type = TYPES.find((t) => t.id === typeId) ?? TYPES[1];
  const monthly = useMemo(() => {
    const principal = type.price * (1 - dp / 100);
    const r = rate / 100 / 12, n = tenor * 12;
    return principal * r / (1 - Math.pow(1 + r, -n));
  }, [type, dp, tenor, rate]);

  const group = UNIT_GROUPS.find((g) => g.id === groupId) ?? UNIT_GROUPS[0];

  const sliderFill = (v: number, min: number, max: number) => ({ "--fill": `${((v - min) / (max - min)) * 100}%` } as React.CSSProperties);

  return (
    <div data-safe-area-inset-root className="min-h-screen overflow-x-clip bg-[var(--forest)] text-[var(--cream)]"
      style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}>

      {/* scroll progress */}
      <div className="fixed left-0 top-0 z-[60] h-[3px] bg-gradient-to-r from-[var(--gold)] to-[var(--gold-2)]" style={{ width: `${progress * 100}%` }} />

      {/* header */}
      <header data-safe-area-sticky-top className="sticky z-50 border-b border-[var(--line)] bg-[rgba(6,35,26,.72)] backdrop-blur-xl"
        style={{ top: "var(--safe-area-inset-top)" }}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 sm:px-8">
          <a href="#atas" className="leading-none">
            <span className="font-display text-lg font-semibold tracking-wide">Cendana <span className="gold-grad italic">Residence 2</span></span>
            <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.28em] text-[var(--cream)]/60">cendekiahoky.id · by Kalindo Land</span>
          </a>
          <nav className="ml-auto hidden items-center gap-6 text-[13px] font-semibold text-[var(--cream)]/80 md:flex">
            <a className="hover:text-[var(--gold-2)]" href="#promo">Promo</a>
            <a className="hover:text-[var(--gold-2)]" href="#tipe">Tipe Rumah</a>
            <a className="hover:text-[var(--gold-2)]" href="#unit">Unit Favorit</a>
            <a className="hover:text-[var(--gold-2)]" href="#galeri">Galeri</a>
            <a className="hover:text-[var(--gold-2)]" href="#siteplan">Site Plan</a>
          </nav>
          <a href={waLink()} target="_blank" rel="noopener" className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[var(--gold-2)] px-4 py-2 text-[13px] font-extrabold text-[var(--forest)] transition hover:bg-[var(--gold)] md:ml-0">
            <MessageCircle size={15} /> Jadwalkan Survey
          </a>
        </div>
      </header>

      {/* ============ HERO : video scrub zoom + parallax ============ */}
      <section id="atas" className="relative" style={{ height: "175vh" }}>
        <div className="sticky top-0 h-screen overflow-hidden">
          <div className="absolute inset-0 will-change-transform"
            style={{ transform: `scale(${1 + heroP * 0.45}) translateY(${heroP * 6}%)`, filter: `brightness(${1 - heroP * 0.45})` }}>
            <video ref={videoRef} src={heroVideo} poster={promoPoster}
              autoPlay muted loop playsInline preload="auto"
              aria-label="Video Cendana Residence 2"
              className="absolute inset-0 h-full w-full object-cover" />
          </div>
          <button onClick={toggleVideo} aria-label={videoPlaying ? "Jeda video hero" : "Putar video hero"}
            className="absolute bottom-6 left-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-black/40 text-white backdrop-blur transition hover:bg-[var(--gold-2)] hover:text-[var(--forest)] sm:left-8"
            style={{ opacity: Math.max(0, 1 - heroP * 2) }}>
            {videoPlaying ? <Pause size={17} /> : <Play size={17} />}
          </button>
          <div className="absolute inset-0 bg-gradient-to-b from-[rgba(6,35,26,.55)] via-transparent to-[var(--forest)]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[rgba(6,35,26,.65)] via-transparent to-transparent" />

          <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-14 sm:px-8 sm:pb-20"
            style={{ transform: `translateY(${-heroP * 120}px)`, opacity: 1 - heroP * 1.15 }}>
            <Reveal>
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--gold)]/50 bg-black/30 px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[var(--gold-2)] backdrop-blur">
                <Sparkles size={14} /> Special Promo · Free PPN 100%
              </p>
            </Reveal>
            <h1 className="font-display max-w-4xl text-[clamp(2.6rem,8.5vw,6.2rem)] font-medium leading-[0.98]">
              Rumah Modern Minimalis <span className="gold-grad italic">Siap Huni</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[var(--cream)]/85 sm:text-lg">
              Tipe <strong className="text-white">Banyan</strong> di Cendana Residence 2 — desain Tropical Minimalist,
              3 kamar tidur, 3 kamar mandi, dan sudut santai pribadi untuk keluarga.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a href={waLink("Halo, saya tertarik Cendana Residence 2. Saya mau hold unit cukup 3 juta, mohon info unit yang tersedia dan jadwal survey")} target="_blank" rel="noopener" className="pulse-ring inline-flex items-center gap-2 rounded-full bg-[var(--gold-2)] px-6 py-3.5 text-sm font-extrabold text-[var(--forest)] transition hover:bg-[var(--gold)]">
                <MessageCircle size={17} /> Hold Unit Cukup 3 Juta <ChevronRight size={17} />
              </a>
              <a href="#tipe" className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20">
                Lihat Tipe & Harga
              </a>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-8 gap-y-3 text-sm">
              <span><span className="font-display block text-2xl font-semibold text-[var(--gold-2)]">1 M'an</span><span className="text-[var(--cream)]/70">harga mulai</span></span>
              <span><span className="font-display block text-2xl font-semibold text-[var(--gold-2)]">6 Jt'an<span className="text-base">/bln</span></span><span className="text-[var(--cream)]/70">angsuran mulai</span></span>
              <span><span className="font-display block text-2xl font-semibold text-[var(--gold-2)]">3 KT · 3 KM</span><span className="text-[var(--cream)]/70">tipe Banyan</span></span>
            </div>
          </div>

          <div className="absolute bottom-5 right-5 z-10 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-white/70 sm:right-8"
            style={{ opacity: 1 - heroP * 2 }}>
            Scroll <ArrowDown size={15} className="animate-bounce" />
          </div>
          <div className="pointer-events-none absolute right-8 top-24 z-0 hidden select-none font-display text-[7rem] font-semibold italic leading-none text-stroke lg:block"
            style={{ transform: `translateY(${heroP * 160}px)` }}>Banyan</div>
        </div>
      </section>

      {/* marquee promo */}
      <div id="promo" className="relative z-10 -mt-2 border-y border-[var(--gold)]/30 bg-[var(--gold-2)] py-3.5 text-[var(--forest)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-7 gap-y-2 px-4 sm:px-8">
          {PROMOS.map((p) => (
            <span key={p} className="flex items-center gap-2 text-[13px] font-extrabold uppercase tracking-wider">
              <Leaf size={14} /> {p}
            </span>
          ))}
        </div>
      </div>

      {/* ============ sudut santai story ============ */}
      <section className="relative mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal kind="reveal-l" className="relative">
            <div className="overflow-hidden rounded-[2rem]">
              <img src={terrace} alt="Sudut santai pribadi dengan meja, kursi, dan tanaman" className="aspect-[4/5] w-full object-cover will-change-transform sm:aspect-[5/6]"
                style={{ transform: `scale(1.15) translateY(${Math.max(-40, Math.min(40, (scrollY - vh * 1.6) * -0.04))}px)` }} />
            </div>
            <div className="floaty absolute -bottom-5 left-5 rounded-2xl bg-[var(--cream)] px-5 py-4 text-[var(--ink)] shadow-2xl">
              <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[var(--moss)]"><Sun size={15} /> Taman kecil pribadi</p>
              <p className="font-display mt-1 text-xl font-semibold">Sudut santai sendiri di rumah</p>
            </div>
          </Reveal>
          <div>
            <Reveal>
              <h2 className="font-display text-[clamp(2rem,5vw,3.4rem)] font-medium leading-[1.05]">
                Punya sudut santai sendiri di rumah? <span className="gold-grad italic">Siapa yang nggak mau!</span>
              </h2>
            </Reveal>
            <Reveal delay={120}>
              <p className="mt-6 text-base leading-relaxed text-[var(--cream)]/80 sm:text-lg">
                Bayangkan setelah seharian beraktivitas, kamu bisa menikmati waktu sore di taman kecil pribadi,
                atau berkumpul bersama keluarga di rumah yang nyaman. Ditambah desain Tropical Minimalist,
                Tipe Banyan bisa jadi pilihan hunian untuk memulai babak baru bersama keluarga.
              </p>
            </Reveal>
            <div className="mt-9 grid grid-cols-2 gap-4">
              {[
                { icon: <BedDouble />, t: "3 Kamar Tidur", d: "Untuk keluarga yang bertumbuh" },
                { icon: <Bath />, t: "3 Kamar Mandi", d: "Pagi tanpa antre" },
                { icon: <Wind />, t: "Tropical Minimalist", d: "Sejuk, terang, hemat energi" },
                { icon: <KeyRound />, t: "Smart Door Lock", d: "Gratis, sudah terpasang" },
              ].map((f, i) => (
                <Reveal key={f.t} delay={i * 90}>
                  <div className="h-full rounded-2xl border border-[var(--line)] bg-white/[0.04] p-5 transition hover:border-[var(--gold)]/60 hover:bg-white/[0.07]">
                    <span className="text-[var(--gold-2)]">{f.icon}</span>
                    <p className="mt-3 font-bold">{f.t}</p>
                    <p className="mt-1 text-sm text-[var(--cream)]/65">{f.d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal delay={150}>
              <p className="mt-8 flex items-start gap-2 text-sm text-[var(--cream)]/75">
                <MapPin size={17} className="mt-0.5 shrink-0 text-[var(--gold-2)]" />
                Lokasi paling strategis — dekat sport club & jogging track di dalam kawasan.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============ promo poster + free list ============ */}
      <section className="bg-[var(--cream)] text-[var(--ink)]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1fr_1.15fr]">
          <Reveal kind="reveal-zoom" className="relative mx-auto w-full max-w-md">
            <img src={promoPoster} alt="Poster promo Free PPN 100% Cendana Residence" className="w-full rounded-[1.6rem] shadow-[0_35px_70px_-20px_rgba(6,35,26,.45)]" />
            <span className="absolute -right-3 -top-3 rotate-6 rounded-full bg-red-600 px-4 py-2 text-sm font-extrabold text-white shadow-lg">FREE PPN 100%</span>
          </Reveal>
          <div>
            <Reveal>
              <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.25em] text-[var(--moss)]"><BadgePercent size={16} /> Special Promo</p>
              <h2 className="font-display mt-3 text-[clamp(2rem,5vw,3.4rem)] font-medium leading-[1.05]">
                Semua biaya besar, <span className="italic text-[var(--moss)]">kami yang tanggung.</span>
              </h2>
              <p className="mt-4 max-w-lg text-[var(--muted)]">Start from <strong className="text-[var(--ink)]">1 M'an</strong> — dan daftar gratisnya panjang. Kamu cukup siapkan 3 juta untuk hold unit pilihanmu.</p>
            </Reveal>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {["PPN 100%", "BPHTB", "Biaya KPR", "SHM & AJB", "Kanopi", "AC 1 Unit", "Smart Door Lock"].map((p, i) => (
                <Reveal key={p} delay={i * 60}>
                  <div className="flex items-center gap-3 rounded-xl border border-[var(--ink)]/10 bg-white px-4 py-3.5 font-bold shadow-sm">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--moss)] text-white"><Check size={15} /></span>
                    FREE {p}
                  </div>
                </Reveal>
              ))}
              <Reveal delay={420}>
                <a href="#unit" className="flex items-center justify-between gap-3 rounded-xl bg-[var(--forest)] px-4 py-3.5 font-extrabold text-[var(--gold-2)] shadow-sm transition hover:bg-[var(--forest-2)]">
                  Hold unit cukup 3 juta <ArrowUpRight size={18} />
                </a>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ============ tipe rumah + kalkulator ============ */}
      <section id="tipe" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
        <Reveal>
          <h2 className="font-display max-w-3xl text-[clamp(2rem,5.5vw,3.6rem)] font-medium leading-[1.05]">
            Tentukan hunian <span className="gold-grad italic">impian Anda</span>
          </h2>
          <p className="mt-3 text-[var(--cream)]/70">3 pilihan tipe rumah terbaik untuk keluarga. Ketuk tipe untuk melihat estimasi angsurannya.</p>
        </Reveal>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {TYPES.map((t, i) => {
            const active = t.id === typeId;
            return (
              <Reveal key={t.id} delay={i * 110}>
                <button onClick={() => setTypeId(t.id)} aria-pressed={active}
                  className={`w-full rounded-[1.6rem] border p-6 text-left transition duration-300 ${active
                    ? "border-[var(--gold)] bg-[var(--cream)] text-[var(--ink)] shadow-[0_30px_60px_-20px_rgba(217,164,65,.45)] md:-translate-y-2"
                    : "border-[var(--line)] bg-white/[0.04] hover:border-[var(--gold)]/50 hover:bg-white/[0.07]"}`}>
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-display text-3xl font-semibold uppercase tracking-wide">{t.name}</span>
                    {t.id === "banyan" && <span className="rounded-full bg-red-600 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">Favorit</span>}
                  </div>
                  <p className={`mt-1 text-sm font-semibold ${active ? "text-[var(--muted)]" : "text-[var(--cream)]/60"}`}>{t.tag}</p>
                  <div className="mt-5 flex gap-6 text-sm font-bold">
                    <span>LT {t.lt} m²</span><span>LB {t.lb} m²</span>
                  </div>
                  <p className={`font-display mt-4 inline-block rounded-xl px-4 py-2 text-4xl font-semibold ${active ? "bg-[var(--gold-2)] text-[var(--forest)]" : "bg-white/10 text-[var(--gold-2)]"}`}>
                    {t.label}
                  </p>
                  <p className={`mt-4 text-sm leading-relaxed ${active ? "text-[var(--muted)]" : "text-[var(--cream)]/65"}`}>{t.desc}</p>
                </button>
              </Reveal>
            );
          })}
        </div>

        {/* calculator */}
        <Reveal kind="reveal-zoom">
          <div className="mt-8 grid gap-8 rounded-[1.8rem] border border-[var(--line)] bg-gradient-to-br from-white/[0.07] to-white/[0.02] p-6 sm:p-9 lg:grid-cols-[1.2fr_1fr]">
            <div className="space-y-7">
              <p className="font-display text-2xl font-medium">Estimasi angsuran <span className="gold-grad italic">{type.name}</span> <span className="text-base text-[var(--cream)]/60">· {rp(type.price)}</span></p>
              {[
                { label: "Uang muka (DP)", val: `${dp}% · ${rp(type.price * dp / 100)}`, min: 0, max: 50, v: dp, set: setDp },
                { label: "Tenor", val: `${tenor} tahun`, min: 5, max: 30, v: tenor, set: setTenor },
                { label: "Bunga per tahun", val: `${rate.toFixed(1).replace(".", ",")}%`, min: 3, max: 12, v: rate, set: setRate, step: 0.1 },
              ].map((s) => (
                <label key={s.label} className="block">
                  <span className="mb-2.5 flex flex-wrap justify-between gap-2 text-sm font-bold">
                    <span className="text-[var(--cream)]/75">{s.label}</span><span className="text-[var(--gold-2)]">{s.val}</span>
                  </span>
                  <input type="range" className="w-full" min={s.min} max={s.max} step={s.step ?? 1} value={s.v}
                    style={sliderFill(s.v, s.min, s.max)} onChange={(e) => s.set(Number(e.target.value))} />
                </label>
              ))}
            </div>
            <div className="flex flex-col justify-center rounded-3xl bg-[var(--forest-2)] p-7 text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-[var(--cream)]/60">Angsuran / bulan</p>
              <p key={Math.round(monthly)} className="font-display mt-2 text-[clamp(1.9rem,5vw,2.9rem)] font-semibold leading-none text-[var(--gold-2)]">{rp(monthly)}</p>
              <p className="mt-3 text-sm text-[var(--cream)]/65">Plafon KPR {rp(type.price * (1 - dp / 100))} · {tenor} tahun</p>
              <p className="mt-4 text-xs leading-relaxed text-[var(--cream)]/45">Estimasi kasar untuk gambaran awal. Angka resmi mengikuti persetujuan bank & promo yang berlaku.</p>
            </div>
          </div>
        </Reveal>

        <Reveal className="mx-auto mt-12 max-w-xl">
          <img src={typesPoster} alt="Poster harga Mahoni 1,3 M, Banyan 1,4 M, Gaharu 1,6 M" className="w-full rounded-[1.6rem] border border-[var(--line)] shadow-2xl" />
        </Reveal>
      </section>

      {/* ============ RUCON furnish ============ */}
      <section className="relative overflow-hidden bg-[var(--gold-2)] text-[var(--forest)]">
        <div className="pointer-events-none absolute left-4 top-2 select-none font-display text-[clamp(3.5rem,12vw,7rem)] font-semibold italic leading-none text-[var(--forest)]/10">Rucon</div>
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-8 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <Reveal>
              <p className="inline-flex items-center gap-2 rounded-full bg-[var(--forest)] px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[var(--gold-2)]">
                <Flame size={14} /> Tersedia Unit Rucon dengan Furnish
              </p>
              <h2 className="font-display mt-5 text-[clamp(2.2rem,6vw,4rem)] font-medium leading-[1.02]">
                Rucon Mahoni, <span className="italic">fully furnished.</span> Tinggal bawa koper.
              </h2>
              <p className="mt-4 max-w-lg font-medium text-[var(--forest)]/75">
                Rumah contoh (rucon) tipe Mahoni luas 126/57 dijual lengkap dengan furnish-nya.
                Cara bayar KPR subsidi — unit seperti ini biasanya yang pertama habis.
              </p>
            </Reveal>
            <Reveal delay={140}>
              <div className="mt-8 flex flex-wrap gap-3">
                <span className="rounded-2xl bg-white/70 px-5 py-4"><span className="block text-xs font-extrabold uppercase tracking-widest text-[var(--forest)]/60">Luas</span><span className="font-display text-2xl font-semibold">126 / 57</span></span>
                <span className="rounded-2xl bg-white/70 px-5 py-4"><span className="block text-xs font-extrabold uppercase tracking-widest text-[var(--forest)]/60">Kondisi</span><span className="font-display text-2xl font-semibold">Fully Furnish</span></span>
                <span className="rounded-2xl bg-white/70 px-5 py-4"><span className="block text-xs font-extrabold uppercase tracking-widest text-[var(--forest)]/60">Cara Bayar</span><span className="font-display text-2xl font-semibold">KPR Subsidi</span></span>
              </div>
            </Reveal>
          </div>
          <Reveal kind="reveal-r">
            <div className="rounded-[1.8rem] bg-[var(--forest)] p-7 text-[var(--cream)] shadow-2xl sm:p-9">
              <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-[var(--cream)]/60">Harga (plafon)</p>
              <p className="font-display mt-2 break-words text-[clamp(1.7rem,5vw,2.6rem)] font-semibold leading-tight text-[var(--gold-2)]">Rp 1.970.344.500</p>
              <div className="my-6 h-px bg-[var(--line)]" />
              <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-[var(--cream)]/60">Angsuran</p>
              <p className="font-display mt-2 text-[clamp(1.7rem,5vw,2.6rem)] font-semibold leading-tight">Rp 10.191.912<span className="text-lg text-[var(--cream)]/60">/bln</span></p>
              <a href={waLink("Halo, saya tertarik unit Rucon Mahoni fully furnish 126/57 di Cendana Residence 2, mohon info dan jadwal survey")} target="_blank" rel="noopener" className="mt-7 flex items-center justify-center gap-2 rounded-full bg-[var(--gold-2)] px-6 py-3.5 text-sm font-extrabold text-[var(--forest)] transition hover:bg-[var(--gold)]">
                <MessageCircle size={17} /> Amankan Rucon Ini <ArrowUpRight size={17} />
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ unit favorit ============ */}
      <section id="unit" className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
        <Reveal>
          <h2 className="font-display max-w-3xl text-[clamp(2rem,5.5vw,3.6rem)] font-medium leading-[1.05]">
            Unit favorit <span className="gold-grad italic">CR2</span> — silakan hold unit cantiknya
          </h2>
          <p className="mt-3 max-w-xl text-[var(--cream)]/70">Pilih kategori, ketuk nomor unitnya, lalu jadwalkan survey sebelum diambil orang.</p>
        </Reveal>

        <div className="mt-9 flex flex-wrap gap-2.5">
          {UNIT_GROUPS.map((g) => (
            <button key={g.id} onClick={() => setGroupId(g.id)} aria-pressed={groupId === g.id}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-extrabold transition ${groupId === g.id
                ? "bg-[var(--gold-2)] text-[var(--forest)] shadow-lg" : "border border-[var(--line)] bg-white/[0.04] text-[var(--cream)]/80 hover:border-[var(--gold)]/60"}`}>
              {g.icon} {g.title}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_1fr]">
          <Reveal kind="reveal-l">
            <div className="h-full rounded-[1.8rem] border border-[var(--line)] bg-white/[0.04] p-6 sm:p-8">
              <p key={group.id} className="text-[var(--cream)]/75">{group.note}</p>
              <div key={group.id + "-grid"} className="mt-6 flex flex-wrap gap-3">
                {group.units.map((u) => {
                  const active = pickedUnit?.code === u.code;
                  return (
                    <button key={u.code} onClick={() => setPickedUnit(u)} aria-pressed={active}
                      className={`min-w-[104px] rounded-2xl border px-5 py-4 text-left transition duration-300 ${active
                        ? "scale-[1.04] border-[var(--gold)] bg-[var(--gold-2)] text-[var(--forest)] shadow-[0_18px_35px_-12px_rgba(242,201,76,.6)]"
                        : "border-[var(--line)] bg-[var(--forest-2)] hover:border-[var(--gold)]/60"}`}>
                      <span className="font-display block text-2xl font-semibold">{u.code}</span>
                      <span className={`text-xs font-bold uppercase tracking-widest ${active ? "text-[var(--forest)]/65" : "text-[var(--cream)]/50"}`}>{u.type}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-6 text-sm text-[var(--cream)]/55">Ketersediaan berubah cepat — konfirmasi unit saat jadwalkan survey.</p>
            </div>
          </Reveal>

          <Reveal kind="reveal-r">
            <div className="flex h-full flex-col justify-center rounded-[1.8rem] bg-[var(--cream)] p-7 text-[var(--ink)] sm:p-9">
              {pickedUnit ? (
                <>
                  <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-[var(--moss)]">Unit pilihanmu</p>
                  <p className="font-display mt-2 text-6xl font-semibold">{pickedUnit.code}</p>
                  <p className="mt-2 font-semibold text-[var(--muted)]">Tipe {pickedUnit.type} · {group.title}</p>
                  <ul className="mt-5 space-y-2 text-sm font-semibold">
                    <li className="flex gap-2"><Check size={17} className="shrink-0 text-[var(--moss)]" /> Hold cukup 3 juta</li>
                    <li className="flex gap-2"><Check size={17} className="shrink-0 text-[var(--moss)]" /> Free PPN 100% + BPHTB + biaya KPR</li>
                    <li className="flex gap-2"><Check size={17} className="shrink-0 text-[var(--moss)]" /> Free kanopi, AC & smart door lock</li>
                  </ul>
                  <a href={waLink(`Halo, saya tertarik unit ${pickedUnit.code} tipe ${pickedUnit.type} di Cendana Residence 2. Mohon cek ketersediaannya dan info hold unit serta jadwal survey`)} target="_blank" rel="noopener" className="mt-7 inline-flex items-center justify-center gap-2 rounded-full bg-[var(--forest)] px-6 py-3.5 text-sm font-extrabold text-[var(--gold-2)] transition hover:bg-[var(--forest-2)]">
                    <MessageCircle size={17} /> Hold {pickedUnit.code} via WhatsApp <ChevronRight size={17} />
                  </a>
                </>
              ) : <p className="font-semibold text-[var(--muted)]">Ketuk nomor unit untuk memilih.</p>}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ galeri parallax ============ */}
      <section id="galeri" className="bg-[var(--forest-2)]/60">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
          <Reveal>
            <h2 className="font-display text-[clamp(2rem,5.5vw,3.6rem)] font-medium leading-[1.05]">
              Intip <span className="gold-grad italic">dalamnya</span>
            </h2>
            <p className="mt-3 text-[var(--cream)]/70">Foto asli unit contoh. Ketuk untuk memperbesar.</p>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {GALLERY.map((g, i) => (
              <Reveal key={g.title} delay={i * 100} className={i % 2 === 1 ? "lg:mt-12" : ""}>
                <button onClick={() => setLightbox(i)} className="group relative block w-full overflow-hidden rounded-[1.5rem] text-left">
                  <img src={g.src} alt={g.title} className="aspect-[3/4] w-full object-cover transition duration-700 group-hover:scale-110" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                  <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition group-hover:bg-[var(--gold-2)] group-hover:text-[var(--forest)]"><Expand size={16} /></span>
                  <span className="absolute inset-x-0 bottom-0 p-5">
                    <span className="font-display block text-xl font-semibold leading-snug text-white">{g.title}</span>
                    <span className="mt-1 block text-[13px] leading-relaxed text-white/75">{g.desc}</span>
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ site plan ============ */}
      <section id="siteplan" className="mx-auto max-w-7xl px-4 py-20 sm:px-8 sm:py-28">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <Reveal>
            <h2 className="font-display text-[clamp(2rem,5.5vw,3.6rem)] font-medium leading-[1.05]">Site <span className="gold-grad italic">plan</span></h2>
            <p className="mt-3 max-w-xl text-[var(--cream)]/70">Di tepi Kali Angke, tiga tahap pengembangan. Titik merah = sold, tanda bintang = hook.</p>
          </Reveal>
          <Reveal delay={100}>
            <div className="flex items-center gap-2">
              <button aria-label="Perkecil site plan" onClick={() => setPlanZoom((z) => Math.max(1, +(z - 0.5).toFixed(1)))} className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] bg-white/[0.05] transition hover:border-[var(--gold)]"><ZoomOut size={18} /></button>
              <span className="min-w-[52px] text-center text-sm font-extrabold">{Math.round(planZoom * 100)}%</span>
              <button aria-label="Perbesar site plan" onClick={() => setPlanZoom((z) => Math.min(3, +(z + 0.5).toFixed(1)))} className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] bg-white/[0.05] transition hover:border-[var(--gold)]"><ZoomIn size={18} /></button>
              <button onClick={() => setPlanOpen(true)} className="ml-1 inline-flex items-center gap-2 rounded-full bg-[var(--gold-2)] px-5 py-3 text-sm font-extrabold text-[var(--forest)] transition hover:bg-[var(--gold)]"><Maximize2 size={16} /> Layar Penuh</button>
            </div>
          </Reveal>
        </div>

        <Reveal kind="reveal-zoom">
          <div className="mt-9 overflow-auto rounded-[1.8rem] border border-[var(--line)] bg-[#0b3d2a]" style={{ maxHeight: "78vh" }}>
            <img src={sitePlan} alt="Site plan Cendana Residence 2" className="block transition-[width] duration-500"
              style={{ width: `${planZoom * 100}%`, maxWidth: "none" }} />
          </div>
        </Reveal>

        <div className="mt-7 flex flex-wrap gap-2.5">
          {[["Banyan", "63/72", "#e56aa0"], ["Mahoni", "57/72", "#f3d9c8"], ["Gaharu", "67/84", "#a8d4ea"], ["Damar", "36/66", "#cfe3ae"], ["Eboni", "48/66", "#cdb3d6"], ["Matoa", "47/60", "#d94f7e"]].map(([n, s, c]) => (
            <span key={n} className="inline-flex items-center gap-2.5 rounded-full border border-[var(--line)] bg-white/[0.04] px-4 py-2.5 text-sm font-bold">
              <span className="h-3.5 w-7 rounded" style={{ background: c }} /> {n} <span className="text-[var(--cream)]/55">{s}</span>
            </span>
          ))}
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white/[0.04] px-4 py-2.5 text-sm font-bold"><Car size={16} className="text-[var(--gold-2)]" /> Akses Jl. Masjid</span>
        </div>
      </section>

      {/* ============ CTA survey ============ */}
      <section id="survey" className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(217,164,65,.22),transparent_60%)]"
          style={{ transform: `translateY(${Math.max(-60, Math.min(60, (scrollY - vh * 5) * -0.03))}px)` }} />
        <div className="relative mx-auto max-w-4xl px-4 py-24 text-center sm:px-8 sm:py-32">
          <Reveal>
            <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-[var(--gold-2)]">Siap Huni · Hold Unit Cukup 3 Juta</p>
            <h2 className="font-display mt-4 text-[clamp(2.2rem,6.5vw,4.2rem)] font-medium leading-[1.05]">
              Dapatkan penawaran spesial & <span className="gold-grad italic">jadwalkan survey</span> lokasi sekarang juga
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-[var(--cream)]/80">
              {pickedUnit
                ? <>Unit incaranmu <strong className="text-white">{pickedUnit.code}</strong> (Tipe {pickedUnit.type}) — sampaikan kode ini saat menghubungi tim Cendekia agar langsung dicek ketersediaannya.</>
                : "Lihat langsung sudut santai, inner courtyard, dan view naturalnya. Rasanya beda dari sekadar foto."}
            </p>
          </Reveal>
          <Reveal delay={140}>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <a href={waLink(pickedUnit ? `Halo, saya tertarik unit ${pickedUnit.code} tipe ${pickedUnit.type} di Cendana Residence 2, mohon info dan jadwal survey` : undefined)} target="_blank" rel="noopener" className="pulse-ring inline-flex items-center gap-2 rounded-full bg-[#22c55e] px-7 py-4 text-sm font-extrabold text-white transition hover:bg-[#16a34a]">
                <MessageCircle size={18} /> WhatsApp {WA_DISPLAY}
              </a>
              <a href="https://cendekiahoky.id" target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full bg-[var(--gold-2)] px-7 py-4 text-sm font-extrabold text-[var(--forest)] transition hover:bg-[var(--gold)]">
                Cendekia  Hoky . Com <ArrowUpRight size={17} />
              </a>
              <a href="https://www.instagram.com/cendekiahoky/" target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-7 py-4 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20">
                Instagram @cendekiahoky
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="border-t border-[var(--line)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-start justify-between gap-6 px-4 py-10 text-sm text-[var(--cream)]/65 sm:px-8">
          <div>
            <p className="font-display text-lg font-semibold text-[var(--cream)]">Cendana <span className="gold-grad italic">Residence 2</span></p>
            <p className="mt-1 font-bold text-[var(--gold-2)]">cendekiahoky.id</p>
            <p className="mt-1">baikh.com · Facebook: Cendekia Hoky</p>
            <a href={waLink()} target="_blank" rel="noopener" className="mt-2 inline-flex items-center gap-2 font-bold text-[var(--cream)] hover:text-[var(--gold-2)]">
              <MessageCircle size={16} /> WhatsApp {WA_DISPLAY}
            </a>
            <p className="mt-3 text-xs uppercase tracking-[0.22em] text-[var(--cream)]/50">Produce by <span className="font-extrabold text-[var(--cream)]/80">baikh.com</span></p>
          </div>
          <p className="flex max-w-sm items-start gap-2">
            <MapPin size={16} className="mt-0.5 shrink-0 text-[var(--gold-2)]" />
            Jl. Scientia Square Barat I PST No. 19, Kel. Medang, Kec. Pagedangan 15334
          </p>
          <p className="max-w-xs text-xs leading-relaxed text-[var(--cream)]/45">
            Harga, promo & ketersediaan unit dapat berubah sewaktu-waktu mengikuti ketentuan pengembang dan bank.
          </p>
        </div>
      </footer>

      {/* floating WhatsApp */}
      <a href={waLink()} target="_blank" rel="noopener" aria-label={`Chat WhatsApp ${WA_DISPLAY}`}
        className="pulse-ring fixed bottom-5 right-4 z-[55] inline-flex items-center gap-2 rounded-full bg-[#22c55e] px-5 py-3.5 text-sm font-extrabold text-white shadow-2xl transition hover:bg-[#16a34a] sm:right-6">
        <MessageCircle size={19} /> <span className="hidden sm:inline">Chat WhatsApp</span><span className="sm:hidden">WA</span>
      </a>

      {/* lightbox galeri */}
      {lightbox !== null && (
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-black/92 pt-[max(1rem,var(--safe-area-inset-top))] pb-6 backdrop-blur" role="dialog" aria-label={GALLERY[lightbox].title}>
          <div className="flex min-h-full items-center justify-center px-4">
            <figure className="w-full max-w-2xl">
              <img src={GALLERY[lightbox].src} alt={GALLERY[lightbox].title}
                className="mx-auto w-auto max-w-full rounded-2xl object-contain max-h-[calc(100dvh-var(--safe-area-inset-top)-10rem)]" />
              <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span>
                  <span className="font-display block text-xl font-semibold text-white">{GALLERY[lightbox].title}</span>
                  <span className="text-sm text-white/70">{GALLERY[lightbox].desc}</span>
                </span>
                <span className="flex gap-2">
                  <button onClick={() => setLightbox((lightbox + GALLERY.length - 1) % GALLERY.length)} className="rounded-full border border-white/30 px-4 py-2 text-sm font-bold text-white">← Sebelumnya</button>
                  <button onClick={() => setLightbox((lightbox + 1) % GALLERY.length)} className="rounded-full border border-white/30 px-4 py-2 text-sm font-bold text-white">Berikutnya →</button>
                  <button aria-label="Tutup" onClick={() => setLightbox(null)} className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--gold-2)] text-[var(--forest)]"><X size={18} /></button>
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      )}

      {/* site plan fullscreen */}
      {planOpen && (
        <div className="fixed inset-0 z-[80] overflow-y-auto bg-[#06231a] pt-[max(1rem,var(--safe-area-inset-top))] pb-6" role="dialog" aria-label="Site plan layar penuh">
          <div className="mx-auto max-w-6xl px-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="font-display text-2xl font-semibold">Cendana Residence 2 — Site Plan</p>
              <button onClick={() => setPlanOpen(false)} className="inline-flex items-center gap-2 rounded-full bg-[var(--gold-2)] px-5 py-2.5 text-sm font-extrabold text-[var(--forest)]"><X size={16} /> Tutup</button>
            </div>
            <img src={sitePlan} alt="Site plan Cendana Residence 2 layar penuh" className="w-full rounded-2xl" />
          </div>
        </div>
      )}
    </div>
  );
}
