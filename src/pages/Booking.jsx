import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaCalendarAlt, FaCheckCircle, FaClock, FaMusic, FaTimes } from "react-icons/fa";
import Navbar from "../components/Navbar";
import { Footer } from "./Home";
import "./Home.css";
import { saveBooking } from "../utils/payment";
import "./Booking.css";
import { checkAvailability } from "../services/paymentApi";

const TARIF_PER_JAM = 90000;
const ROOM_NAME = "Ruang Latihan ber-AC";

const rupiah = value => "Rp " + value.toLocaleString("id-ID");

function getToday() {
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  return today.toISOString().slice(0, 10);
}

function formatDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function handleInvalid(event) {
  const field = event.target;

  if (field.validity.valueMissing) {
    field.setCustomValidity("Kolom ini wajib diisi.");
  } else if (field.validity.rangeUnderflow && field.type === "date") {
    field.setCustomValidity("Tanggal booking tidak boleh sebelum hari ini.");
  } else if (field.validity.rangeUnderflow && field.type === "number") {
    field.setCustomValidity("Durasi minimal 1 jam.");
  } else if (field.validity.stepMismatch) {
    field.setCustomValidity("Masukkan durasi dalam angka bulat.");
  } else {
    field.setCustomValidity("Periksa kembali isian ini.");
  }
}

export default function Booking() {
  const [booking, setBooking] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!booking) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = event => {
      if (event.key === "Escape") setBooking(null);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [booking]);

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const duration = Number(formData.get("duration"));

    setBooking({
      name: formData.get("name"),
      band: formData.get("band"),
      phone: formData.get("phone"),
      date: formData.get("date"),
      time: formData.get("time"),
      duration,
      notes: formData.get("notes"),
      total: duration * TARIF_PER_JAM,
    });
  }

  return (
    <div className="gf-home gf-booking">
      <Navbar />

      <section className="gf-booking__hero">
        <p className="gf-eyebrow">Booking Studio</p>
        <h1>Rencanakan <span>sesi latihanmu</span></h1>
        <p>Isi detail jadwal dan kebutuhanmu. Tim kami akan menghubungi melalui WhatsApp untuk konfirmasi jadwal.</p>
      </section>

      <main className="gf-booking__content">
        <form
          className="gf-booking__form"
          onSubmit={handleSubmit}
          onInvalid={handleInvalid}
          onInput={event => event.target.setCustomValidity("")}
        >
          <div className="gf-booking__form-heading">
            <span className="gf-booking__icon"><FaCalendarAlt /></span>
            <div>
              <h2>Detail pemesanan</h2>
              <p>Lengkapi informasi sesi latihanmu.</p>
            </div>
          </div>

          <div className="gf-booking__fields">
            <label>
              Nama pemesan
              <input name="name" type="text" autoComplete="name" placeholder="Nama lengkap" required />
            </label>
            <label>
              Nama band / komunitas (opsional)
              <input name="band" type="text" placeholder="Contoh: The Rockers" />
            </label>
            <label>
              Nomor WhatsApp
              <input name="phone" type="tel" autoComplete="tel" placeholder="Contoh: 081234567890" required />
            </label>
            <label>
              Tanggal booking
              <input name="date" type="date" min={getToday()} required />
            </label>
            <label>
              Jam mulai
              <input name="time" type="time" required />
            </label>
            <label>
              Durasi (jam)
              <input name="duration" type="number" min="1" step="1" defaultValue="1" required />
            </label>
            <label>
              Ruangan
              <input type="text" value={ROOM_NAME} readOnly />
            </label>
            <label className="gf-booking__notes">
              Catatan (opsional)
              <textarea name="notes" rows="3" placeholder="Contoh: kebutuhan alat tambahan" />
            </label>
          </div>

          <div className="gf-booking__rate">
            <span><FaMusic /> Tarif sewa</span>
            <strong>{rupiah(TARIF_PER_JAM)} <small>/ jam</small></strong>
          </div>

          <button className="gf-btn gf-btn--gold gf-booking__submit" type="submit">
            Lihat ringkasan booking
          </button>
        </form>

        <aside className="gf-booking__aside">
          <div className="gf-booking__aside-icon"><FaClock /></div>
          <h2>Perlu diketahui</h2>
          <ul>
            <li>Tarif dihitung per ruangan per jam.</li>
            <li>Pastikan tanggal dan jam sudah sesuai sebelum mengirim permintaan.</li>
            <li>Ketersediaan jadwal akan dikonfirmasi oleh tim kami melalui WhatsApp.</li>
          </ul>
          <div className="gf-booking__aside-price">
            <span>Mulai dari</span>
            <strong>{rupiah(TARIF_PER_JAM)} <small>/ jam</small></strong>
          </div>
        </aside>
      </main>

      {booking && (
        <div
          className="gf-booking__modal"
          onClick={() => setBooking(null)}
        >
          <section
            className="gf-booking__confirmation"
            role="dialog"
            aria-modal="true"
            aria-labelledby="gf-booking-summary-title"
            onClick={event => event.stopPropagation()}
          >
            <button
              className="gf-booking__close"
              type="button"
              aria-label="Tutup ringkasan booking"
              onClick={() => setBooking(null)}
            >
              <FaTimes />
            </button>
            <div className="gf-booking__confirmation-title">
              <FaCheckCircle />
              <div>
                <h2 id="gf-booking-summary-title">Ringkasan booking</h2>
                <p>Permintaan booking berhasil dibuat. Silakan tunggu konfirmasi ketersediaan jadwal dan informasi selanjutnya melalui WhatsApp dari kami.</p>
              </div>
            </div>
            <dl>
              <div><dt>Nama</dt><dd>{booking.name}</dd></div>
              <div><dt>WhatsApp</dt><dd>{booking.phone}</dd></div>
              <div><dt>Ruangan</dt><dd>{ROOM_NAME}</dd></div>
              <div><dt>Jadwal</dt><dd>{formatDate(booking.date)}, pukul {booking.time}</dd></div>
              <div><dt>Durasi</dt><dd>{booking.duration} jam</dd></div>
              <div><dt>Estimasi biaya</dt><dd>{rupiah(booking.total)}</dd></div>
              {booking.notes && <div><dt>Catatan</dt><dd>{booking.notes}</dd></div>}
            </dl>
            <button
              className="gf-btn gf-btn--gold gf-booking__submit"
              type="button"
              onClick={() => {
                saveBooking(booking);
                navigate("/payment");
              }}
            >
              Lanjut ke pembayaran
            </button>
            <button className="gf-booking__edit" type="button" onClick={() => setBooking(null)}>
              Kembali ke form
            </button>
          </section>
        </div>
      )}

      <Footer />
    </div>
  );
}

async function handleSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const date = formData.get("date");
  const time = formData.get("time");
  const duration = Number(formData.get("duration"));

  try {
    const check = await checkAvailability(date, time, duration);
    if (!check.available) {
      alert(check.message);
      return;
    }
  } catch (err) {
    alert(err.message);
    return;
  }

  setBooking({
    name: formData.get("name"),
    band: formData.get("band"),
    phone: formData.get("phone"),
    date,
    time,
    duration,
    notes: formData.get("notes"),
    total: duration * TARIF_PER_JAM,
  });
}
