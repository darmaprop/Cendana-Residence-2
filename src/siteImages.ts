import promo from "./assets/promo.jpg";
import types from "./assets/types.jpg";
import site from "./assets/site.jpg";
import livingTv from "./assets/3.jpg";
import terrace from "./assets/2.jpg";
import kidsRoom from "./assets/4.jpg";
import livingSofa from "./assets/1.jpg";

export const defaultImages = {
  promo,
  types,
  site,
  terrace,
  livingTv,
  kidsRoom,
  livingSofa,
};

export type ImageKey = keyof typeof defaultImages;
export type SiteImages = Record<ImageKey, string>;

export const imageLabels: Record<ImageKey, string> = {
  promo: "Poster Promo / poster video Hero",
  types: "Poster Harga Tipe Rumah",
  site: "Gambar Site Plan",
  terrace: "Galeri: Sudut Santai Pribadi",
  livingTv: "Galeri: Ruang Keluarga",
  kidsRoom: "Galeri: Kamar Anak",
  livingSofa: "Galeri: Smart Door Lock",
};

// Gambar sekarang dibaca langsung dari file di src/assets. // <-- BERUBAH
// Panel menulis file itu, Vite hot reload yang memperbarui halaman.
export function useSiteImages(): SiteImages { // <-- BERUBAH
  return defaultImages;
}