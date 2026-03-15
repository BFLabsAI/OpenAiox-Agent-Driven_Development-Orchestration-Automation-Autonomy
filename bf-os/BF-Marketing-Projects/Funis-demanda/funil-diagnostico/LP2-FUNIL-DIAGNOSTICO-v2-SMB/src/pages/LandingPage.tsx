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
            <nav className="absolute top-4 sm:top-6 w-full z-50 flex justify-center">
                <div className="container max-w-5xl mx-auto px-4">
                    <div className="flex justify-between items-center bg-white/95 backdrop-blur-xl border border-white/70 rounded-full px-4 sm:px-8 py-3 sm:py-4 shadow-[0_10px_30px_rgba(0,0,0,0.12)]">
                        <div className="flex items-center gap-3">
                            <img src="/blue-font-logo.png" alt="BF Labs Logo" className="h-9 sm:h-10 w-auto object-contain hidden sm:block" />
                            {/* Fallback/Mobile Icon if needed */}
                            <div className="w-9 h-9 sm:hidden rounded-full bg-accent-100 flex items-center justify-center border border-accent-200">
                                <div className="w-3.5 h-3.5 rounded-sm bg-primary-500"></div>
                            </div>
                        </div>

                        <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
                            <a href="#" className="hover:text-blue-600 transition-colors">Produto</a>
                            <a href="#" className="hover:text-blue-600 transition-colors">Solução</a>
                            <a href="#" className="hover:text-blue-600 transition-colors">Autoridade</a>
                            <a href="#" className="hover:text-blue-600 transition-colors">Contato</a>
                        </div>

                        <Button onClick={scrollToForm} size="sm" className="px-5 sm:px-8 py-2 sm:py-2.5 font-bold text-xs sm:text-sm">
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
