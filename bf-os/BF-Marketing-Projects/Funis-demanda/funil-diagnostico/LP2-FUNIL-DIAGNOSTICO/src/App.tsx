import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';

function App() {
    return (
        <Router>
            <div className="min-h-screen bg-[#020617] text-[#E2E8F0] font-sans selection:bg-[#00E5FF]/30 selection:text-white relative overflow-x-hidden">

                {/* Massive top glow from the reference image */}
                <div className="absolute top-0 left-0 right-0 h-[1200px] w-full bg-[radial-gradient(ellipse_100%_100%_at_50%_0%,_100%_100%_at_50%_0%,_rgba(0,163,255,0.25)_0%,_rgba(0,120,255,0.15)_30%,_rgba(2,6,23,0)_70%)] pointer-events-none z-0"></div>

                {/* Secondary core glow directly behind the hero content */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-[radial-gradient(ellipse_50%_50%_at_50%_20%,_rgba(0,229,255,0.1)_0%,_rgba(2,6,23,0)_100%)] pointer-events-none z-0"></div>

                {/* Base grid pattern for texture */}
                <div className="fixed inset-0 z-0 bg-[url('/bg-grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(0,0,0,0))] opacity-[0.02] pointer-events-none"></div>

                <div className="relative z-10 flex flex-col min-h-screen">
                    <Routes>
                        <Route path="/" element={<LandingPage />} />
                    </Routes>
                </div>
            </div>
        </Router>
    );
}

export default App;
