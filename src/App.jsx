import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Fasilitas from "./pages/Fasilitas";
import Booking from "./pages/Booking";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/fasilitas" element={<Fasilitas />} />
      <Route path="/booking" element={<Booking />} />
    </Routes>
  );
}

export default App;
