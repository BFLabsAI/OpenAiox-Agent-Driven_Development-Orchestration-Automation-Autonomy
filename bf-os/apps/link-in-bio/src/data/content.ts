// Profile and content data for link-in-bio

export const PROFILE = {
  avatar: '/avatar.svg',
  name: 'Bruno Falcao',
  company: 'BFLabs',
  tagline: 'Previsibilidade comercial em 48h',
  subheading: 'Diagnostico gratuito + plano de acao. Sem pitch, sem compromiso.'
};

export interface PrimaryCTAData {
  id: string;
  label: string;
  caption: string;
  urgency?: string | null;
  active?: boolean;
  opensForm?: boolean;
  href?: string;
  kind: 'diagnostic' | 'demo' | 'blackbox';
  priority: number;
}

export const PRIMARY_CTAS: PrimaryCTAData[] = [
  {
    id: 'diagnostic',
    label: 'Diagnostico Gratuito',
    caption: '30min para mapear oportunidades reais',
    urgency: 'Apenas 2 vagas esta semana',
    active: true,
    opensForm: true,
    kind: 'diagnostic',
    href: '#',
    priority: 1
  },
  {
    id: 'demo',
    label: 'Demo Personalizada',
    caption: 'Estrutura certa para sua operacao comercial',
    urgency: null,
    active: true,
    opensForm: true,
    kind: 'demo',
    href: '#',
    priority: 2
  },
  {
    id: 'blackbox',
    label: 'Entrar no Blackbox Gratis',
    caption: 'Comunidade + assets + playbooks',
    active: true,
    opensForm: false,
    kind: 'blackbox',
    href: 'https://blackbox.your-domain.com',
    priority: 3
  }
];

export interface SecondaryLinkData {
  id: string;
  title: string;
  caption: string;
  href: string;
}

export const SECONDARY_LINKS: SecondaryLinkData[] = [
  {
    id: 'whatsapp',
    title: 'WhatsApp Comercial',
    caption: 'Respostas rapidas para oportunidades em andamento',
    href: 'https://wa.me/5500000000000'
  },
  {
    id: 'library',
    title: 'Biblioteca de Conteudo',
    caption: 'Scripts, frameworks e materiais de execucao',
    href: 'https://your-domain.com/content-library'
  },
  {
    id: 'apply',
    title: 'Aplicacao High-Ticket',
    caption: 'Para operacoes acima de R$50k/mes',
    href: 'https://your-domain.com/apply'
  }
];

export const FATURAMENTO_OPTIONS = [
  'Ate R$10k/mes',
  'R$10k - R$30k/mes',
  'R$30k - R$50k/mes',
  'R$50k - R$100k/mes',
  'Acima de R$100k/mes'
];

export interface LeadPayload {
  name: string;
  email: string;
  whatsapp: string;
  empresa: string;
  faturamento: string;
  source: string;
  timestamp: Date;
}
