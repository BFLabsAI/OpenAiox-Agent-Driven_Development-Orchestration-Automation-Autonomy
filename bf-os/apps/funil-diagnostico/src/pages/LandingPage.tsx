import React from 'react';
import { HeroSection } from '../components/sections/HeroSection';
import { RealitySection } from '../components/sections/RealitySection';
import { TensionSection } from '../components/sections/TensionSection';
import { SolutionSection } from '../components/sections/SolutionSection';
import { AuthoritySection } from '../components/sections/AuthoritySection';
import { DiagnosticCTASection } from '../components/sections/DiagnosticCTASection';
import { FAQSection } from '../components/sections/FAQSection';
import { Footer } from '../components/layout/Footer';
import { StickyCTA } from '../components/ui/StickyCTA';
import { Button } from '../components/ui/Button';

export default function LandingPage() {
    const scrollToForm = () => {
        document.getElementById('diagnostic-form')?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="relative w-full overflow-x-hidden">
            {/* Background gradients applied here or in App/index.css */}

            {/* Modern Capsule Navbar */}
            <nav className="absolute top-6 w-full z-50 flex justify-center">
                <div className="container max-w-5xl mx-auto px-4">
                    <div className="flex justify-between items-center bg-navy-800/40 backdrop-blur-2xl border border-white/10 rounded-full px-8 py-4 shadow-[0_10px_40px_rgba(0,0,0,0.5)]">
                        <div className="flex items-center gap-3">
                            <img src="/white-font-logo.png" alt="BF Labs Logo" className="h-6 w-auto object-contain hidden sm:block" />
                            {/* Fallback/Mobile Icon if needed */}
                            <div className="w-8 h-8 sm:hidden rounded-full bg-cyan-500/20 flex items-center justify-center border border-cyan-500/30">
                                <div className="w-3 h-3 rounded-sm bg-cyan-400 shadow-[0_0_10px_rgba(0,229,255,0.8)]"></div>
                            </div>
                        </div>

                        <div className="hidden md:flex items-center gap-10 text-sm font-medium text-gray-300">
                            <a href="#" className="hover:text-white hover:text-glow transition-all">Produto</a>
                            <a href="#" className="hover:text-white hover:text-glow transition-all">Solução</a>
                            <a href="#" className="hover:text-white hover:text-glow transition-all">Autoridade</a>
                            <a href="#" className="hover:text-white hover:text-glow transition-all">Contato</a>
                        </div>

                        <Button onClick={scrollToForm} size="sm" className="px-8 py-2.5 font-bold shadow-[0_0_20px_rgba(0,229,255,0.3)] hover:shadow-[0_0_30px_rgba(0,229,255,0.5)] text-sm">
                            Começar
                        </Button>
                    </div>
                </div>
            </nav>

            <main>
                <HeroSection />
                <RealitySection />
                <TensionSection />
                <SolutionSection />
                <AuthoritySection />
                <DiagnosticCTASection />
                <FAQSection />
            </main>

            <Footer />
            <StickyCTA />
        </div>
    );
}
