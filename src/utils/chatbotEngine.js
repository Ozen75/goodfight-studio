// src/utils/chatbotEngine.js
import { studioProfile } from "../data/studio";

function formatRupiah(n) {
  return "Rp" + n.toLocaleString("id-ID");
}

// --- Daftar intent ---
// Urutan penting: intent yang lebih "spesifik" sebaiknya di atas
// jika ada keyword yang panjangnya sama.
const intents = [
  {
    name: "greeting",
    keywords: [
      "halo", "hai", "hello", "selamat pagi", "selamat siang",
      "selamat sore", "selamat malam", "assalamualaikum",
    ],
    reply: () =>
      `Halo! 👋 Selamat datang di ${studioProfile.name}. Saya bisa bantu info seputar harga, fasilitas, jam buka, lokasi, aturan, dan cara booking. Mau tanya apa?`,
  },
  {
    name: "thanks",
    keywords: ["terima kasih", "makasih", "thanks", "thank you", "thx"],
    reply: () => "Sama-sama! Kalau ada yang lain, tanya saja ya. 🎸",
  },
  {
    name: "help",
    keywords: ["bantuan", "help", "bisa apa", "bisa bantu apa", "menu", "info"],
    reply: () =>
      `Saya bisa bantu soal:\n• Harga sewa\n• Fasilitas\n• Jam buka\n• Lokasi\n• Aturan\n• Cara booking\n• Kontak\n\nSilakan tanya langsung ya!`,
  },
  {
    name: "price",
    keywords: [
      "harga", "tarif", "biaya", "per jam", "perjam", "paket",
      "duit", "ongkos", "rate", "price", "sewa berapa",
      "berapa sewa", "berapa harga", "berapa biaya", "berapa tarif",
    ],
    reply: () => {
      const list = studioProfile.priceList
        .map((p) => `• ${p.package} (${p.duration}): ${formatRupiah(p.price)}`)
        .join("\n");
      return `Daftar harga sewa ${studioProfile.name}:\n${list}\n\nMau booking? Buka halaman Booking (${studioProfile.bookingPage}) ya.`;
    },
  },
  {
    name: "facilities",
    keywords: [
      "fasilitas", "peralatan", "alat", "drum", "gitar", "bass",
      "mikrofon", "mic", "ampli", "amp", "mixer", "wifi",
      "ruangan", "lengkap", "ada apa aja", "ada apa saja",
    ],
    reply: () => {
      const list = studioProfile.facilities.map((f) => `• ${f}`).join("\n");
      return `Fasilitas di ${studioProfile.name}:\n${list}`;
    },
  },
  {
    name: "location",
    keywords: [
      "lokasi", "alamat", "dimana", "di mana", "maps", "map",
      "letak", "posisi", "buka maps",
    ],
    reply: () =>
      `Alamat ${studioProfile.name}:\n${studioProfile.address}\n\nGoogle Maps: ${studioProfile.mapsUrl}`,
  },
  {
    name: "hours",
    keywords: [
      "jam buka", "jam tutup", "jam operasional", "jam berapa",
      "kapan buka", "kapan tutup", "buka kapan", "tutup kapan",
      "buka jam", "tutup jam", "masih buka", "sudah buka",
      "buka sekarang", "operasional", "buka",
    ],
    reply: () =>
      `Jam operasional ${studioProfile.name}:\n• Senin–Jumat: ${studioProfile.operatingHours.weekdays}\n• Sabtu–Minggu: ${studioProfile.operatingHours.weekends}`,
  },
  {
    name: "booking",
    keywords: [
      "booking", "book", "reservasi", "pesan", "menyewa", "nyewa",
      "sewa", "cara sewa", "cara booking", "gimana booking",
      "bagaimana booking", "daftar",
    ],
    reply: () => {
      const steps = studioProfile.bookingSteps
        .map((s, i) => `${i + 1}. ${s}`)
        .join("\n");
      return `Cara booking di ${studioProfile.name}:\n${steps}\n\nLangsung buka halaman Booking: ${studioProfile.bookingPage}`;
    },
  },
  {
    name: "rules",
    keywords: [
      "aturan", "rule", "peraturan", "ketentuan", "syarat",
      "larangan", "dilarang", "kapasitas",
    ],
    reply: () => {
      const list = studioProfile.rules.map((r) => `• ${r}`).join("\n");
      return `Aturan di ${studioProfile.name}:\n${list}`;
    },
  },
  {
    name: "contact",
    keywords: [
      "kontak", "contact", "hubungi", "whatsapp", "wa", "instagram",
      "ig", "email", "admin", "cs", "telepon", "telp", "nomor",
    ],
    reply: () =>
      `Kontak ${studioProfile.name}:\n• WhatsApp: ${studioProfile.contact.whatsapp}\n• Instagram: ${studioProfile.contact.instagram}\n• Email: ${studioProfile.contact.email}`,
  },
  {
    name: "about",
    keywords: [
      "tentang", "about", "profil", "good fight", "goodfight", "deskripsi",
    ],
    reply: () =>
      `${studioProfile.name} — ${studioProfile.tagline}.\n${studioProfile.description}\n\nAlamat: ${studioProfile.address}`,
  },
];

// --- Fallback ---
function fallbackReply() {
  return (
    `Maaf, saya belum paham pertanyaan itu. 🙏\n\n` +
    `Saya bisa bantu soal:\n` +
    `• Harga sewa\n• Fasilitas\n• Jam buka\n• Lokasi\n• Aturan\n• Cara booking\n• Kontak\n\n` +
    `Untuk pertanyaan lain, hubungi WhatsApp ${studioProfile.contact.whatsapp} ya.`
  );
}

/**
 * Cari jawaban bot dari teks user.
 * Strategi: pilih intent dengan keyword terpanjang yang cocok
 * (semakin panjang keyword = semakin spesifik).
 */
export function getBotReply(userText) {
  const text = (userText || "").toLowerCase().trim();
  if (!text) return fallbackReply();

  let bestMatch = null;
  let bestScore = 0;

  for (const intent of intents) {
    for (const kw of intent.keywords) {
      if (text.includes(kw) && kw.length > bestScore) {
        bestScore = kw.length;
        bestMatch = intent;
      }
    }
  }

  return bestMatch ? bestMatch.reply() : fallbackReply();
}

// Saran pertanyaan awal untuk ditampilkan sebagai tombol cepat
export const QUICK_REPLIES = [
  "Berapa harga sewa?",
  "Fasilitas apa saja?",
  "Jam buka kapan?",
  "Cara booking?",
  "Alamat di mana?",
];