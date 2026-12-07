import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaBars, FaTimes } from "react-icons/fa";
import "./Navbar.css";

const links = [
  { to: "/", label: "Home" },
  { to: "/fasilitas", label: "Fasilitas" },
  { to: "/booking", label: "Booking" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <header className="gfn">
      <div className="gfn__bar">
        <Link to="/" className="gfn__logo" onClick={() => setOpen(false)}>
          Good Fight<span>Studio</span>
        </Link>

        <nav className="gfn__links">
          {links.map(l => (
            <Link key={l.to} to={l.to} className={pathname === l.to ? "active" : ""}>
              {l.label}
            </Link>
          ))}
        </nav>

        <button
          className="gfn__toggle"
          onClick={() => setOpen(o => !o)}
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
        >
          {open ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {open && (
        <nav className="gfn__drawer">
          {links.map(l => (
            <Link
              key={l.to}
              to={l.to}
              className={pathname === l.to ? "active" : ""}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
