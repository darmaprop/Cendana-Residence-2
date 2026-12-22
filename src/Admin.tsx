import { useEffect, useState } from "react";
import { fontOptions, siteConfig } from "./site.config";
import { applyFonts } from "./applySiteConfig";
import {
  defaultImages,
  imageLabels,
  type ImageKey,
  type SiteImages,
} from "./siteImages";

type Fonts = typeof siteConfig.fonts;

// Kecilkan gambar sebelum disimpan
function compressImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const maxWidth = 1600;
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas tidak tersedia"));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = reject;
    img.src = url;
  });
}

// Kirim ke plugin Vite yang menulis file. Hanya jalan saat npm run dev.
async function postToDevServer(url: string, payload: unknown) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || !result.ok) {
    throw new Error(result.error ?? `Gagal menyimpan (${response.status})`);
  }
  return result;
}

export default function Admin() {
  const [fonts, setFonts] = useState<Fonts>(siteConfig.fonts); // <-- BERUBAH
  const [saved, setSaved] = useState(false);
  const [images, setImages] = useState<SiteImages>(defaultImages); // <-- BERUBAH
  const [pending, setPending] = useState<Partial<SiteImages>>({}); // <-- BERUBAH
  const [imagesSaved, setImagesSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    applyFonts(fonts);
  }, [fonts]);

  function change(key: keyof Fonts, value: string) {
    setFonts((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  }

  async function save() {
    setError("");
    try {
      await postToDevServer("/__admin/save-fonts", { fonts });
      setSaved(true);
    } catch (e) {
      setError(`Font gagal disimpan ke file: ${String(e)}`);
    }
  }

  function reset() {
    setFonts(siteConfig.fonts);
    setSaved(false);
  }

  async function uploadImage(key: ImageKey, file: File | undefined) {
    if (!file) return;
    const dataUrl = await compressImage(file);
    setImages((prev) => ({ ...prev, [key]: dataUrl }));
    setPending((prev) => ({ ...prev, [key]: dataUrl })); // <-- BERUBAH
    setImagesSaved(false);
  }

  function resetImage(key: ImageKey) {
    setImages((prev) => ({ ...prev, [key]: defaultImages[key] }));
    setPending((prev) => { // <-- BERUBAH
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setImagesSaved(false);
  }

  async function saveImages() {
    setError("");
    try {
      for (const [key, dataUrl] of Object.entries(pending)) { // <-- BERUBAH
        await postToDevServer("/__admin/save-image", { key, dataUrl });
      }
      setPending({});
      setImagesSaved(true);
    } catch (e) {
      setError(`Gambar gagal disimpan ke file: ${String(e)}`);
    }
  }

  const fields: { key: keyof Fonts; label: string }[] = [
    { key: "hero", label: "Font judul Hero" },
    { key: "heading", label: "Font judul section" },
    { key: "body", label: "Font teks biasa" },
  ];

  const imageKeys = Object.keys(defaultImages) as ImageKey[];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#111", color: "#eee" }}>
      <aside style={{ width: 360, padding: 24, borderRight: "1px solid #333", overflowY: "auto", maxHeight: "100vh" }}>
        <h1 style={{ fontSize: 20, marginBottom: 24 }}>Panel Edit</h1>

        {error && <p style={{ color: "#f87171", fontSize: 14, marginBottom: 20 }}>{error}</p>}

        {fields.map((field) => (
          <label key={field.key} style={{ display: "block", marginBottom: 20 }}>
            <span style={{ display: "block", marginBottom: 8, fontSize: 14 }}>
              {field.label}
            </span>
            <select
              value={fonts[field.key]}
              onChange={(e) => change(field.key, e.target.value)}
              style={{ width: "100%", padding: 10, background: "#222", color: "#eee" }}
            >
              {fontOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
        ))}

        <button onClick={save} style={{ padding: "10px 18px", marginRight: 8 }}>
          Simpan Font ke File
        </button>
        <button onClick={reset} style={{ padding: "10px 18px" }}>
          Reset Font
        </button>
        {saved && <p style={{ marginTop: 16, fontSize: 14 }}>Font tertulis ke src/site.config.ts.</p>}

        <h2 style={{ fontSize: 17, margin: "36px 0 16px" }}>Gambar</h2>

        {imageKeys.map((key) => (
          <div key={key} style={{ marginBottom: 22 }}>
            <p style={{ fontSize: 14, marginBottom: 8 }}>{imageLabels[key]}</p>
            <img
              src={images[key]}
              alt={imageLabels[key]}
              style={{ width: "100%", height: 120, objectFit: "cover", borderRadius: 8, marginBottom: 8 }}
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => uploadImage(key, e.target.files?.[0])}
              style={{ fontSize: 13, maxWidth: "100%" }}
            />
            {pending[key] && (
              <button onClick={() => resetImage(key)} style={{ marginLeft: 8, padding: "4px 10px" }}>
                Batalkan
              </button>
            )}
          </div>
        ))}

        <button onClick={saveImages} style={{ padding: "10px 18px" }}>
          Simpan Gambar ke File
        </button>
        {imagesSaved && <p style={{ marginTop: 16, fontSize: 14 }}>Gambar tertulis ke src/assets.</p>}
      </aside>

      <main style={{ flex: 1, padding: 48, overflowY: "auto", maxHeight: "100vh" }}>
        <p className="font-hero" style={{ fontSize: 56, lineHeight: 1.05 }}>
          Rumah Modern Minimalis <em>Siap Huni</em>
        </p>
        <p className="font-display" style={{ fontSize: 36, marginTop: 40 }}>
          Judul Section Contoh
        </p>
        <p style={{ marginTop: 24, maxWidth: 560, lineHeight: 1.7 }}>
          Ini contoh teks biasa. Ganti dropdown di kiri, teks ini dan contoh
          di atas langsung berubah mengikuti font yang dipilih.
        </p>
      </main>
    </div>
  );
}