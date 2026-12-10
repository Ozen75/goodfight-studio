import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaArrowLeft, FaCheck, FaCheckCircle, FaCopy, FaQrcode,
  FaUniversity, FaUpload, FaWhatsapp, FaTimes,
} from "react-icons/fa";
import Navbar from "../components/Navbar";
import { Footer } from "./Home";
import {
  ALLOWED_TYPES, BANK, DP_PERCENT, MAX_FILE_MB, QRIS_IMAGE, WA_ADMIN_DISPLAY,
} from "../data/paymentConfig";
import {
  buildWaLink, calcAmount, clearBooking, endTime, formatDate,
  loadBooking, makeBookingCode, rupiah,
} from "../utils/payment";
import { submitPayment } from "../services/paymentApi";
import "./Home.css";
import "./Payment.css";

export default function Payment() {
  const navigate = useNavigate();
  const [booking] = useState(() => loadBooking());
  const [payType, setPayType] = useState("dp");
  const [method, setMethod] = useState("transfer");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(null);
  const [qrisMissing, setQrisMissing] = useState(false);

  // bersihkan URL preview agar tidak bocor memori
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  // Kalau user buka /payment langsung tanpa isi booking
  if (!booking) {
    return (
      <div className="gf-home gf-pay">
        <Navbar />
        <main className="gf-pay__empty">
          <h1>Belum ada data booking</h1>
          <p>Isi form booking terlebih dahulu sebelum melakukan pembayaran.</p>
          <Link className="gf-btn gf-btn--gold" to="/booking">Ke halaman Booking</Link>
        </main>
        <Footer />
      </div>
    );
  }

  const amount = calcAmount(booking.total, payType);
  const remaining = booking.total - amount;

  async function copyRekening() {
    try {
      await navigator.clipboard.writeText(BANK.number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Gagal menyalin. Salin nomor rekening secara manual.");
    }
  }

  function handleFile(event) {
    const picked = event.target.files[0];
    setError("");
    if (!picked) return;

    if (!ALLOWED_TYPES.includes(picked.type)) {
      setError("Format file harus JPG, PNG, atau WEBP.");
      event.target.value = "";
      return;
    }
    if (picked.size > MAX_FILE_MB * 1024 * 1024) {
      setError(`Ukuran file maksimal ${MAX_FILE_MB} MB.`);
      event.target.value = "";
      return;
    }
    setFile(picked);
    setPreview(URL.createObjectURL(picked));
  }

  function removeFile() {
    setFile(null);
    setPreview("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!file) {
      setError("Upload bukti pembayaran terlebih dahulu.");
      return;
    }
    setLoading(true);
    setError("");

    const record = {
      code: makeBookingCode(),
      name: booking.name,
      band: booking.band,
      phone: booking.phone,
      date: booking.date,
      time: booking.time,
      duration: booking.duration,
      notes: booking.notes,
      total: booking.total,
      payType,
      amount,
      method,
      createdAt: new Date().toISOString(),
    };

    try {
      await submitPayment(record, file);
      clearBooking();
      setDone(record);
    } catch (err) {
      setError(err.message || "Terjadi kesalahan saat mengirim. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  // Layar sukses
  if (done) {
    return (
      <div className="gf-home gf-pay">
        <Navbar />
        <main className="gf-pay__success">
          <FaCheckCircle className="gf-pay__success-icon" />
          <h1>Pembayaran terkirim!</h1>
          <p>
            Simpan kode booking kamu. Langkah terakhir: kirim bukti pembayaran ke
            WhatsApp admin agar jadwal segera dikonfirmasi.
          </p>
          <div className="gf-pay__code">{done.code}</div>
          <dl className="gf-pay__summary">
            <div><dt>Nama</dt><dd>{done.name}</dd></div>
            <div><dt>Jadwal</dt><dd>{formatDate(done.date)}, {done.time}–{endTime(done.time, done.duration)} WIB</dd></div>
            <div><dt>Dibayar</dt><dd>{rupiah(done.amount)} ({done.payType === "dp" ? `DP ${DP_PERCENT}%` : "Lunas"})</dd></div>
            {done.payType === "dp" && (
              <div><dt>Sisa dibayar di studio</dt><dd>{rupiah(done.total - done.amount)}</dd></div>
            )}
          </dl>
          <a className="gf-btn gf-btn--gold" href={buildWaLink(done)} target="_blank" rel="noreferrer">
            <FaWhatsapp /> Kirim bukti ke WhatsApp Admin
          </a>
          <Link className="gf-pay__link" to="/">Kembali ke beranda</Link>
        </main>
        <Footer />
      </div>
    );
  }

  // Halaman pembayaran
  return (
    <div className="gf-home gf-pay">
      <Navbar />

      <section className="gf-pay__hero">
        <p className="gf-eyebrow">Pembayaran</p>
        <h1>Selesaikan <span>pembayaranmu</span></h1>
        <p>Pilih jenis dan metode pembayaran, lalu upload bukti transfer agar jadwal latihanmu diamankan.</p>
      </section>

      <form className="gf-pay__content" onSubmit={handleSubmit}>
        <div className="gf-pay__main">
          {/* 1. Jenis pembayaran */}
          <section className="gf-pay__card">
            <h2><span>1</span> Jenis pembayaran</h2>
            <div className="gf-pay__options">
              <label className={payType === "dp" ? "is-active" : ""}>
                <input type="radio" name="payType" checked={payType === "dp"} onChange={() => setPayType("dp")} />
                <strong>DP {DP_PERCENT}%</strong>
                <small>{rupiah(calcAmount(booking.total, "dp"))} sekarang, sisanya dibayar di studio</small>
              </label>
              <label className={payType === "full" ? "is-active" : ""}>
                <input type="radio" name="payType" checked={payType === "full"} onChange={() => setPayType("full")} />
                <strong>Bayar lunas</strong>
                <small>{rupiah(booking.total)} sekarang</small>
              </label>
            </div>
          </section>

          {/* 2. Metode */}
          <section className="gf-pay__card">
            <h2><span>2</span> Metode pembayaran</h2>
            <div className="gf-pay__options">
              <label className={method === "transfer" ? "is-active" : ""}>
                <input type="radio" name="method" checked={method === "transfer"} onChange={() => setMethod("transfer")} />
                <strong><FaUniversity /> Transfer Bank {BANK.bank}</strong>
                <small>Transfer manual ke rekening studio</small>
              </label>
              <label className={method === "qris" ? "is-active" : ""}>
                <input type="radio" name="method" checked={method === "qris"} onChange={() => setMethod("qris")} />
                <strong><FaQrcode /> QRIS</strong>
                <small>Scan dengan e-wallet atau m-banking</small>
              </label>
            </div>

            {method === "transfer" ? (
              <div className="gf-pay__bank">
                <span>Nomor rekening {BANK.bank}</span>
                <div className="gf-pay__bank-row">
                  <strong>{BANK.number}</strong>
                  <button type="button" onClick={copyRekening}>
                    {copied ? <><FaCheck /> Tersalin</> : <><FaCopy /> Salin</>}
                  </button>
                </div>
                <span>Atas nama</span>
                <strong>{BANK.holder}</strong>
              </div>
            ) : (
              <div className="gf-pay__qris">
                {qrisMissing ? (
                  <p>Gambar QRIS belum tersedia. Gunakan transfer bank atau hubungi admin di {WA_ADMIN_DISPLAY}.</p>
                ) : (
                  <img src={QRIS_IMAGE} alt="QRIS Good Fight Studio" onError={() => setQrisMissing(true)} />
                )}
                <small>Nominal yang dibayar: <b>{rupiah(amount)}</b></small>
              </div>
            )}
          </section>

          {/* 3. Upload bukti */}
          <section className="gf-pay__card">
            <h2><span>3</span> Upload bukti pembayaran</h2>
            {!file ? (
              <label className="gf-pay__drop">
                <FaUpload />
                <span>Pilih foto bukti transfer</span>
                <small>JPG / PNG / WEBP, maksimal {MAX_FILE_MB} MB</small>
                <input type="file" accept={ALLOWED_TYPES.join(",")} onChange={handleFile} hidden />
              </label>
            ) : (
              <div className="gf-pay__preview">
                <img src={preview} alt="Preview bukti pembayaran" />
                <div>
                  <b>{file.name}</b>
                  <small>{(file.size / 1024).toFixed(0)} KB</small>
                  <button type="button" onClick={removeFile}><FaTimes /> Hapus</button>
                </div>
              </div>
            )}
            {error && <p className="gf-pay__error" role="alert">{error}</p>}
          </section>
        </div>

        {/* Ringkasan */}
        <aside className="gf-pay__aside">
          <h2>Ringkasan pesanan</h2>
          <dl>
            <div><dt>Nama</dt><dd>{booking.name}</dd></div>
            {booking.band && <div><dt>Band / komunitas</dt><dd>{booking.band}</dd></div>}
            <div><dt>Tanggal</dt><dd>{formatDate(booking.date)}</dd></div>
            <div><dt>Jam</dt><dd>{booking.time}–{endTime(booking.time, booking.duration)} WIB</dd></div>
            <div><dt>Durasi</dt><dd>{booking.duration} jam</dd></div>
          </dl>
          <div className="gf-pay__totals">
            <div><span>Total biaya</span><b>{rupiah(booking.total)}</b></div>
            {payType === "dp" && <div><span>Sisa di studio</span><b>{rupiah(remaining)}</b></div>}
            <div className="gf-pay__due"><span>Bayar sekarang</span><strong>{rupiah(amount)}</strong></div>
          </div>
          <button className="gf-btn gf-btn--gold gf-pay__submit" type="submit" disabled={loading}>
            {loading ? "Mengirim..." : "Kirim konfirmasi pembayaran"}
          </button>
          <button className="gf-pay__back" type="button" onClick={() => navigate("/booking")}>
            <FaArrowLeft /> Ubah data booking
          </button>
        </aside>
      </form>

      <Footer />
    </div>
  );
}