import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import AgentListPage from './pages/AgentListPage';

function App() {
    return (
        <Router>
            <div className="min-h-screen bg-dark-900 text-white font-sans selection:bg-primary-500/30 selection:text-white relative overflow-x-hidden">

                {/* Massive top glow - Green theme */}
                <div className="absolute top-0 left-0 right-0 h-[1200px] w-full bg-hero-gradient pointer-events-none z-0"></div>

                {/* Secondary core glow directly behind the hero content */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-[radial-gradient(ellipse_50%_50%_at_50%_20%,_rgba(16,185,129,0.1)_0%,_rgba(15,23,42,0)_100%)] pointer-events-none z-0"></div>

                {/* Base grid pattern for texture */}
                <div className="fixed inset-0 z-0 bg-[url('/bg-grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(0,0,0,0))] opacity-[0.02] pointer-events-none"></div>

                <div className="relative z-10 flex flex-col min-h-screen">
                    <Routes>
                        <Route path="/" element={<LandingPage />} />
                        <Route path="/agents" element={<AgentListPage />} />
                    </Routes>
                </div>
            </div>
        </Router>
    );
}

export default App;
