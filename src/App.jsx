import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Fasilitas from "./pages/Fasilitas";
import Booking from "./pages/Booking";
import Payment from "./pages/Payment";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/fasilitas" element={<Fasilitas />} />
      <Route path="/booking" element={<Booking />} />
      <Route path="/payment" element={<Payment />} />
    </Routes>
  );
}

export default App;
