import { useState } from 'react';
import { LeadPayload, FATURAMENTO_OPTIONS } from '../data/content';

interface LeadFormModalProps {
  isOpen: boolean;
  source: string;
  onClose: () => void;
  onSubmit: (payload: LeadPayload) => void;
}

export function LeadFormModal({ isOpen, source, onClose, onSubmit }: LeadFormModalProps) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    whatsapp: '',
    empresa: '',
    faturamento: ''
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...form,
      source,
      timestamp: new Date()
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>x</button>
        <h2 className="modal-title">
          {source === 'diagnostic' ? 'Diagnostico Gratuito' : 'Demo Personalizada'}
        </h2>
        <form onSubmit={handleSubmit} className="lead-form">
          <input
            type="text"
            placeholder="Seu nome"
            value={form.name}
            onChange={(e) => setForm({...form, name: e.target.value})}
            required
          />
          <input
            type="email"
            placeholder="Seu email"
            value={form.email}
            onChange={(e) => setForm({...form, email: e.target.value})}
            required
          />
          <input
            type="tel"
            placeholder="WhatsApp (com DDD)"
            value={form.whatsapp}
            onChange={(e) => setForm({...form, whatsapp: e.target.value})}
            required
          />
          <input
            type="text"
            placeholder="Nome da empresa"
            value={form.empresa}
            onChange={(e) => setForm({...form, empresa: e.target.value})}
            required
          />
          <select
            value={form.faturamento}
            onChange={(e) => setForm({...form, faturamento: e.target.value})}
            required
          >
            <option value="">Faturamento mensal</option>
            {FATURAMENTO_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          <button type="submit" className="submit-btn">
            Agendar Agora
          </button>
        </form>
      </div>
    </div>
  );
}
