import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';

function App() {
    return (
        <Router>
            <div className="min-h-screen bg-[#0e1f45] text-surface-100 font-sans selection:bg-accent-200 selection:text-primary-900 relative overflow-x-hidden">
                {/* Subtle texture */}
                <div className="fixed inset-0 z-0 bg-[url('/bg-grid.svg')] bg-center opacity-[0.12] pointer-events-none"></div>
                {/* Soft top light only */}
                <div className="absolute top-0 left-0 right-0 h-[320px] bg-[radial-gradient(ellipse_80%_55%_at_50%_0%,rgba(255,255,255,0.14),transparent_75%)] pointer-events-none z-0"></div>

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
