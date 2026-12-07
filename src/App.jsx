import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Fasilitas from "./pages/Fasilitas";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/fasilitas" element={<Fasilitas />} />
    </Routes>
  );
}

export default App;
