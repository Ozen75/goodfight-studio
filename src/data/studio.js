// src/data/studio.js
export const studioProfile = {
  name: "Good Fight Studio",
  tagline: "Studio musik profesional untuk rekaman & latihan band",
  description:
    "Good Fight Studio menyediakan ruang kedap suara dengan peralatan lengkap untuk latihan band, rekaman demo, dan produksi musik.",

  address: "Jl. Contoh No. 1, Medan, Sumatera Utara",
  mapsUrl: "https://maps.google.com/?q=Good+Fight+Studio+Medan",

  contact: {
    whatsapp: "0812-3456-7890",
    instagram: "@goodfightstudio",
    email: "hello@goodfightstudio.com",
  },

  operatingHours: {
    weekdays: "10.00 – 23.00 WIB",
    weekends: "09.00 – 24.00 WIB",
  },

  priceList: [
    { package: "Reguler", duration: "1 jam", price: 75000 },
    { package: "Paket 3 Jam", duration: "3 jam", price: 200000 },
    { package: "Paket 5 Jam", duration: "5 jam", price: 320000 },
    { package: "Full Day", duration: "8 jam", price: 500000 },
  ],

  facilities: [
    "AC",
    "Drum akustik",
    "Gitar elektrik & bass",
    "Amplifier gitar & bass",
    "Mikrofon condenser",
    "Mixer & monitoring",
    "Ruang kedap suara",
    "WiFi",
    "Area parkir",
    "Ruang tunggu",
  ],

  rules: [
    "Booking minimal H-1",
    "DP 50% untuk konfirmasi slot",
    "Dilarang merokok di dalam ruangan",
    "Maksimal kapasitas ruangan 6 orang",
  ],

  bookingSteps: [
    "Buka halaman Booking",
    "Pilih tanggal dan jam",
    "Pilih paket durasi",
    "Bayar DP 50% untuk konfirmasi",
  ],

  bookingPage: "/booking",
};