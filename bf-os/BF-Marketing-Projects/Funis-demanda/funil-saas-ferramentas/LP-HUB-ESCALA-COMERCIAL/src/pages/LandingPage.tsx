import React from 'react';
import { Link } from 'react-router-dom';
import { HeroSection } from '../components/sections/HeroSection';
import { RealitySection } from '../components/sections/RealitySection';
import { ConsequenceSection } from '../components/sections/ConsequenceSection';
import { HubSystemSection } from '../components/sections/HubSystemSection';
import { PainSolutionMappingSection } from '../components/sections/PainSolutionMappingSection';
import { QualificationFormSection } from '../components/sections/QualificationFormSection';
import { HowItWorksSection } from '../components/sections/HowItWorksSection';
import { SocialProofSection } from '../components/sections/SocialProofSection';
import { AuthoritySection } from '../components/sections/AuthoritySection';
import { FAQSection } from '../components/sections/FAQSection';
import { FinalCTASection } from '../components/sections/FinalCTASection';
import { Footer } from '../components/layout/Footer';
import { StickyCTA } from '../components/ui/StickyCTA';
import { ExitIntentPopup } from '../components/ui/ExitIntentPopup';
import { SocialProofNotification } from '../components/ui/SocialProofNotification';
import { useExitIntent } from '../hooks/useExitIntent';

export default function LandingPage() {
    const { isExiting, resetExit } = useExitIntent();

    return (
        <div className="relative w-full overflow-x-hidden">
            {/* Minimal Navbar - Logo Only (per CRO best practices) */}
            <nav className="absolute top-6 w-full z-50 flex justify-center">
                <div className="container max-w-5xl mx-auto px-4">
                    <div className="flex justify-between items-center bg-dark-800/40 backdrop-blur-2xl border border-white/10 rounded-full px-8 py-4 shadow-[0_10px_40px_rgba(0,0,0,0.5)]">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center border border-primary-500/30">
                                <span className="text-primary-400 font-bold text-sm">BF</span>
                            </div>
                            <span className="font-display font-bold text-white tracking-wide">BF Labs</span>
                        </div>
                        <Link
                            to="/agents"
                            className="text-xs md:text-sm px-4 py-2 rounded-full border border-primary-400/40 text-primary-200 hover:bg-primary-500/15 transition-colors"
                        >
                            Agent List
                        </Link>
                    </div>
                </div>
            </nav>

            <main>
                {/* Problem Sections */}
                <HeroSection />
                <RealitySection />
                <ConsequenceSection />

                {/* Solution Sections */}
                <HubSystemSection />
                <PainSolutionMappingSection />

                {/* Qualification Form */}
                <QualificationFormSection />

                {/* Trust & Authority Sections */}
                <HowItWorksSection />
                <SocialProofSection />
                <AuthoritySection />

                {/* Objection Handling */}
                <FAQSection />

                {/* Final CTA */}
                <FinalCTASection />
            </main>

            <Footer />

            {/* CRO Elements */}
            <StickyCTA />
            <ExitIntentPopup onCtaClick={resetExit} />
            <SocialProofNotification />
        </div>
    );
}
