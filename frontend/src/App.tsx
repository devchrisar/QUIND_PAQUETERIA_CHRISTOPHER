import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import SignUp from "./components/SignUp"; // Registro de paquetes
import TrackDelivery from "./components/TrackDelivery"; // Rastrear entrega

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<SignUp />} />
        {/* Ruta para registro de paquetes */}
        <Route path="/track-delivery/:packageId" element={<TrackDelivery />} />
        {/* Ruta para rastrear entrega */}
      </Routes>
    </Router>
  );
};

export default App;
