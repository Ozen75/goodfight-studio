import { useState } from "react";
import { Link } from "react-router-dom";
import { FaDrum, FaGuitar, FaMicrophone, FaKeyboard, FaMusic, FaSnowflake, FaTimes } from "react-icons/fa";
import Navbar from "../components/Navbar";
import { Footer } from "./Home";
import "./Home.css";
import "./Fasilitas.css";

// Foto dari folder assets/fas (foto asli studio)
import drumImg from "../assets/fas/drum.jpg";
import gitarImg from "../assets/fas/gitar.jpg";
import bassImg from "../assets/fas/bass.jpg";
import vokalImg from "../assets/fas/vokal.jpg";
import keyboardImg from "../assets/fas/keyboard.jpg";
import ruanganImg from "../assets/fas/ruangan.jpg";

// Tarif sewa berlaku per ruangan per jam
const TARIF_PER_JAM = 90000;

// ====== DATA RUANGAN ======
// Booking dilakukan per ruangan. Untuk menambah ruangan, copy satu blok di bawah.
const rooms = [
  {
    id: "latihan",
    name: "Ruang Latihan ber-AC",
    cover: ruanganImg,
    description: "Ruangan ber-AC dengan akustik yang nyaman untuk latihan band, persiapan pertunjukan, maupun jamming santai.",
    gallery: [ruanganImg, drumImg, gitarImg, bassImg, vokalImg, keyboardImg],
    facilities: [
      { name: "Drum", icon: <FaDrum />, desc: "1 set drum kit lengkap dengan snare, kick, toms, dan cymbal." },
      { name: "Gitar", icon: <FaGuitar />, desc: "2 gitar elektrik + 2 amplifier gitar." },
      { name: "Bass", icon: <FaMusic />, desc: "Bass elektrik + amplifier bass." },
      { name: "Vokal & PA", icon: <FaMicrophone />, desc: "Dynamic microphone, PA speaker, dan mixer." },
      { name: "Keyboard", icon: <FaKeyboard />, desc: "Keyboard / digital piano + stand." },
      { name: "AC & Akustik", icon: <FaSnowflake />, desc: "Ruangan ber-AC dengan peredam akustik di dinding." },
    ],
  },
];

const rupiah = n => "Rp " + n.toLocaleString("id-ID");

export default function Fasilitas() {
  const [selected, setSelected] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [pressedId, setPressedId] = useState(null);

  // Cover berubah warna sebentar, lalu pop-up terbuka
  const handleRoomClick = (room) => {
    setPressedId(room.id);
    setTimeout(() => {
      setSelected(room);
      setActiveImg(0);
      setPressedId(null);
    }, 300);
  };

  return (
    <div className="gf-home gf-fas">
      <Navbar />

      <section className="gf-fas__hero">
        <p className="gf-eyebrow">Fasilitas</p>
        <h1>Ruang Latihan <span>yang Nyaman</span></h1>
        <p className="gf-fas__sub">
          Sewa dihitung per ruangan, <strong>{rupiah(TARIF_PER_JAM)} / jam</strong>.
          Klik ruangan untuk melihat foto dan fasilitas di dalamnya.
        </p>
      </section>

      <section className="gf-fas__grid">
        {rooms.map(room => (
          <button
            key={room.id}
            className={`gf-fas__card${pressedId === room.id ? " is-pressed" : ""}`}
            onClick={() => handleRoomClick(room)}
          >
            <div className="gf-fas__img">
              <img src={room.cover} alt={room.name} loading="lazy" />
            </div>
            <div className="gf-fas__body">
              <div className="gf-fas__head">
                <span className="gf-fas__badge"><FaSnowflake /></span>
                <p className="gf-fas__cat">Ruangan</p>
              </div>
              <h3>{room.name}</h3>
              <p>{room.facilities.length} fasilitas di dalamnya</p>
            </div>
          </button>
        ))}
      </section>

      {selected && (
        <div className="gf-fas__modal" onClick={() => setSelected(null)}>
          <div className="gf-fas__dialog" onClick={e => e.stopPropagation()}>
            <button className="gf-fas__close" onClick={() => setSelected(null)} aria-label="Tutup">
              <FaTimes />
            </button>

            <div className="gf-fas__dialog-scroll">
              {/* Kiri: foto besar + thumbnail */}
              <div className="gf-fas__dialog-left">
                <div className="gf-fas__dialog-img">
                  <img src={selected.gallery[activeImg]} alt={selected.name} />
                </div>
                <div className="gf-fas__thumbs">
                  {selected.gallery.map((src, i) => (
                    <button
                      key={i}
                      className={i === activeImg ? "thumb active" : "thumb"}
                      onClick={() => setActiveImg(i)}
                      aria-label={`Foto ${i + 1}`}
                    >
                      <img src={src} alt="" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Kanan: judul, deskripsi, daftar fasilitas */}
              <div className="gf-fas__dialog-body">
                <p className="gf-fas__cat">Ruangan</p>
                <h2>{selected.name}</h2>
                <p>{selected.description}</p>

                <h4 className="gf-fas__subhead">Fasilitas di dalam ruangan</h4>
                <ul className="gf-fas__list">
                  {selected.facilities.map(f => (
                    <li key={f.name}>
                      <span className="gf-fas__list-icon">{f.icon}</span>
                      <div>
                        <strong>{f.name}</strong>
                        <p>{f.desc}</p>
                      </div>
                    </li>
                  ))}
                </ul>

                <p className="gf-fas__price">Sewa {rupiah(TARIF_PER_JAM)} / jam</p>
                <Link to="/booking" className="gf-btn gf-btn--gold">Booking Studio</Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}