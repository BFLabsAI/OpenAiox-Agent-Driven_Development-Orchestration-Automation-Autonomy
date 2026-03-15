interface ThankYouPageProps {
  source: string;
  onClose: () => void;
}

export function ThankYouPage({ source, onClose }: ThankYouPageProps) {
  return (
    <div className="modal-overlay">
      <div className="modal-content thankyou">
        <div className="thankyou-icon">✓</div>
        <h2 className="thankyou-title">Confirmado!</h2>
        <p className="thankyou-message">
          Proximo passo: Verifique seu email para confirmar o horario.
        </p>
        <div className="thankyou-actions">
          <a 
            href="https://calendar.google.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="thankyou-btn calendar"
          >
            Adicionar ao Calendario
          </a>
          <a 
            href="https://wa.me/5500000000000" 
            target="_blank" 
            rel="noopener noreferrer"
            className="thankyou-btn whatsapp"
          >
            Entrar no WhatsApp
          </a>
        </div>
        <button className="modal-close-btn" onClick={onClose}>
          Fechar
        </button>
      </div>
    </div>
  );
}
