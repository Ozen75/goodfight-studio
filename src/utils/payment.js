import { DP_PERCENT, WA_ADMIN, BANK } from "../data/paymentConfig";

const BOOKING_KEY = "gf_booking";
const PAYMENT_KEY = "gf_payments";

export const rupiah = value => "Rp " + Number(value).toLocaleString("id-ID");

export function formatDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// Untuk menghitung jam selesai dari jam mulai + durasi, contoh "14:00" + 2 => "16:00"
export function endTime(start, duration) {
  const [h, m] = start.split(":").map(Number);
  const total = (h * 60 + m + duration * 60) % (24 * 60);
  const hh = String(Math.floor(total / 60)).padStart(2, "0");
  const mm = String(total % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function calcAmount(total, type) {
  return type === "dp" ? Math.round((total * DP_PERCENT) / 100) : total;
}

export function makeBookingCode() {
  const d = new Date();
  const pad = n => String(n).padStart(2, "0");
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `GF-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${rand}`;
}

// penyimpanan sementara di browser
export function saveBooking(booking) {
  try {
    sessionStorage.setItem(BOOKING_KEY, JSON.stringify(booking));
  } catch {
    /* abaikan jika storage penuh / diblokir */
  }
}

export function loadBooking() {
  try {
    const raw = sessionStorage.getItem(BOOKING_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearBooking() {
  try {
    sessionStorage.removeItem(BOOKING_KEY);
  } catch {
    /* abaikan */
  }
}

export function savePayment(record) {
  try {
    const list = JSON.parse(localStorage.getItem(PAYMENT_KEY) || "[]");
    list.push(record);
    localStorage.setItem(PAYMENT_KEY, JSON.stringify(list));
  } catch {
    /* abaikan */
  }
}

// WhatsApp
export function buildWaLink(record) {
  const lines = [
    "Halo Admin Good Fight Studio, saya sudah melakukan pembayaran.",
    "",
    `Kode booking : ${record.code}`,
    `Nama         : ${record.name}`,
    `Band/komunitas: ${record.band || "-"}`,
    `Jadwal       : ${formatDate(record.date)}, ${record.time} - ${endTime(record.time, record.duration)} WIB`,
    `Durasi       : ${record.duration} jam`,
    `Total biaya  : ${rupiah(record.total)}`,
    `Pembayaran   : ${record.payType === "dp" ? `DP ${DP_PERCENT}%` : "Lunas"} - ${rupiah(record.amount)}`,
    `Metode       : ${record.method === "qris" ? "QRIS" : `Transfer ${BANK.bank}`}`,
    "",
    "Bukti pembayaran saya lampirkan di chat ini. Mohon dikonfirmasi, terima kasih.",
  ];
  return `https://wa.me/${WA_ADMIN}?text=${encodeURIComponent(lines.join("\n"))}`;
}