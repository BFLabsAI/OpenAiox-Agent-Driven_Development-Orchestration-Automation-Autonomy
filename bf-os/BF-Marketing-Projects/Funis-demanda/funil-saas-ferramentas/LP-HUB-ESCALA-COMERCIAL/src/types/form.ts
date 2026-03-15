export interface FormData {
    // Step 1: Seu Negocio
    faturamento: string;
    volumeLeads: string;

    // Step 2: Sua Operacao
    crmAtual: string;
    investimentoTrafego: string;
    timeComercial: string;

    // Step 3: Sua Dor + Contato
    dorPrincipal: string;
    objetivoPrincipal: string;
    nome: string;
    email: string;
    whatsapp: string;
    cargo: string;
    empresa: string;
}

export interface FormStep {
    id: number;
    title: string;
    subtitle: string;
    fields: string[];
}

export interface FormFieldConfig {
    name: keyof FormData;
    label: string;
    type: 'text' | 'email' | 'tel' | 'radio' | 'select';
    options?: { value: string; label: string }[];
    placeholder?: string;
    microcopy?: string;
    required: boolean;
}
