import { useState, useCallback } from 'react';
import {
  ProfileSection,
  PrimaryCTA,
  SecondaryLinks,
  PrintscreensGallery,
  LeadFormModal,
  ThankYouPage
} from './components';
import { PRIMARY_CTAS, LeadPayload } from './data/content';

type ModalState = {
  type: 'closed' | 'form' | 'thankyou';
  source: string;
};

function App() {
  const [modalState, setModalState] = useState<ModalState>({
    type: 'closed',
    source: ''
  });

  const openLeadForm = useCallback((source: string) => {
    setModalState({ type: 'form', source });
  }, []);

  const closeModal = useCallback(() => {
    setModalState({ type: 'closed', source: '' });
  }, []);

  const handleLeadSubmit = useCallback((payload: LeadPayload) => {
    // Log lead capture for debugging/analytics
    console.log('Lead captured:', payload);

    // Store in localStorage for backup
    const leads = JSON.parse(localStorage.getItem('leads') || '[]');
    leads.push(payload);
    localStorage.setItem('leads', JSON.stringify(leads));

    // Show thank you page
    setModalState({ type: 'thankyou', source: payload.source });
  }, []);

  const handleCTAClick = useCallback((ctaId: string, opensForm: boolean) => {
    if (opensForm) {
      openLeadForm(ctaId);
    }
  }, [openLeadForm]);

  return (
    <div className="page">
      <div className="bg-grid" aria-hidden="true" />
      <div className="bg-glow bg-glow-a" aria-hidden="true" />
      <div className="bg-glow bg-glow-b" aria-hidden="true" />

      <main className="shell">
        <ProfileSection />

        <section className="ctas card">
          {PRIMARY_CTAS.map((cta) => (
            <PrimaryCTA
              key={cta.id}
              id={cta.id}
              label={cta.label}
              caption={cta.caption}
              urgency={cta.urgency}
              active={cta.active}
              opensForm={cta.opensForm}
              href={cta.href}
              onClick={() => handleCTAClick(cta.id, cta.opensForm || false)}
            />
          ))}
        </section>

        <PrintscreensGallery />

        <SecondaryLinks />

        <section className="credibility card">
          <h3>Por que este link existe</h3>
          <ul>
            <li>Diagnostico em 30 minutos, sem pitch tecnico.</li>
            <li>Demo somente apos qualificacao para manter foco em ROI.</li>
            <li>Blackbox gratuito para acelerar execucao com ativos prontos.</li>
          </ul>
        </section>
      </main>

      {modalState.type === 'form' && (
        <LeadFormModal
          isOpen={true}
          source={modalState.source}
          onClose={closeModal}
          onSubmit={handleLeadSubmit}
        />
      )}

      {modalState.type === 'thankyou' && (
        <ThankYouPage
          source={modalState.source}
          onClose={closeModal}
        />
      )}
    </div>
  );
}

export default App;
