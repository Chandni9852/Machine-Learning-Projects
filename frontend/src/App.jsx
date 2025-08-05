import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import RiskPage from './pages/RiskPage';
import LocatorPage from './pages/LocatorPage';
import RelocationPage from './pages/RelocationPage';
import AuthPage from './pages/AuthPage';
import Footer from './components/Footer';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/risk" element={<RiskPage />} />
            <Route path="/locator" element={<LocatorPage />} />
            <Route path="/relocation" element={<RelocationPage />} />
            <Route path="/auth" element={<AuthPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
