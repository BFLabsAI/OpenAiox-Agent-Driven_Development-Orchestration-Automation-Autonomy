import { FormStep, FormFieldConfig } from '../types/form';

export const formSteps: FormStep[] = [
    {
        id: 1,
        title: "Seu Negocio",
        subtitle: "Para entender seu momento atual",
        fields: ['faturamento', 'volumeLeads']
    },
    {
        id: 2,
        title: "Sua Operacao",
        subtitle: "Para dimensionar a solucao",
        fields: ['crmAtual', 'investimentoTrafego', 'timeComercial']
    },
    {
        id: 3,
        title: "Sua Dor",
        subtitle: "Para direcionar a demo",
        fields: ['dorPrincipal', 'objetivoPrincipal', 'nome', 'email', 'whatsapp', 'cargo', 'empresa']
    }
];

export const formFields: FormFieldConfig[] = [
    // Step 1
    {
        name: 'faturamento',
        label: 'Qual e o faturamento mensal da sua empresa?',
        type: 'radio',
        options: [
            { value: 'ate-50k', label: 'Ate R$ 50.000/mes' },
            { value: '50k-150k', label: 'R$ 50.000 - R$ 150.000/mes' },
            { value: '150k-500k', label: 'R$ 150.000 - R$ 500.000/mes' },
            { value: 'acima-500k', label: 'Acima de R$ 500.000/mes' }
        ],
        microcopy: 'Isso nos ajuda a entender seu momento e sugerir o plano adequado.',
        required: true
    },
    {
        name: 'volumeLeads',
        label: 'Quantos leads novos sua empresa recebe por mes?',
        type: 'radio',
        options: [
            { value: 'menos-50', label: 'Menos de 50' },
            { value: '50-200', label: '50 - 200' },
            { value: '200-500', label: '200 - 500' },
            { value: 'mais-500', label: 'Mais de 500' }
        ],
        microcopy: 'Para dimensionar as ferramentas necessarias.',
        required: true
    },
    // Step 2
    {
        name: 'crmAtual',
        label: 'Voce ja usa algum CRM hoje?',
        type: 'radio',
        options: [
            { value: 'nao-usamos', label: 'Nao usamos CRM' },
            { value: 'basico', label: 'Usamos, mas de forma muito basica' },
            { value: 'estruturado', label: 'Usamos CRM estruturado (HubSpot, Pipedrive, etc)' },
            { value: 'customizado', label: 'Usamos CRM customizado/desenvolvido internamente' }
        ],
        required: true
    },
    {
        name: 'investimentoTrafego',
        label: 'Sua empresa investe em trafego pago?',
        type: 'radio',
        options: [
            { value: 'nao-investimos', label: 'Nao investimos' },
            { value: 'menos-5k', label: 'Investimos menos de R$ 5.000/mes' },
            { value: '5k-20k', label: 'Investimos entre R$ 5.000 - R$ 20.000/mes' },
            { value: 'mais-20k', label: 'Investimos mais de R$ 20.000/mes' }
        ],
        required: true
    },
    {
        name: 'timeComercial',
        label: 'Quantas pessoas atuam na area comercial?',
        type: 'radio',
        options: [
            { value: 'so-eu', label: 'So eu (founder/dono)' },
            { value: '2-3', label: '2-3 pessoas' },
            { value: '4-10', label: '4-10 pessoas' },
            { value: 'mais-10', label: 'Mais de 10 pessoas' }
        ],
        required: true
    },
    // Step 3
    {
        name: 'dorPrincipal',
        label: 'Qual e a sua principal dor comercial hoje?',
        type: 'select',
        options: [
            { value: 'geracao', label: 'Geracao de demanda - "Preciso de mais leads"' },
            { value: 'rastreio', label: 'Falta de rastreio - "Nao sei de onde vem minhas vendas"' },
            { value: 'conversao', label: 'Conversao baixa - "Muitos leads, poucas vendas"' },
            { value: 'controle', label: 'Falta de controle - "Operacao caotica, sem padrao"' },
            { value: 'auditoria', label: 'Falta de auditoria - "Nao sei onde vendas esta falhando"' }
        ],
        microcopy: 'Essa resposta define qual ferramenta vamos mostrar na demo.',
        required: true
    },
    {
        name: 'objetivoPrincipal',
        label: 'O que voce mais quer resolver agora?',
        type: 'select',
        options: [
            { value: 'organizar', label: 'Organizar - "Preciso colocar ordem no caos"' },
            { value: 'escalar', label: 'Escalar - "Quero vender mais sem depender so de mim"' },
            { value: 'aumentar-conversao', label: 'Aumentar conversao - "Quero transformar mais leads em clientes"' },
            { value: 'automatizar', label: 'Automatizar - "Quero tirar tarefas repetitivas do meu time"' }
        ],
        required: true
    },
    {
        name: 'nome',
        label: 'Nome completo',
        type: 'text',
        placeholder: 'Seu nome completo',
        required: true
    },
    {
        name: 'email',
        label: 'Email corporativo',
        type: 'email',
        placeholder: 'seu@email.com',
        required: true
    },
    {
        name: 'whatsapp',
        label: 'WhatsApp',
        type: 'tel',
        placeholder: '(00) 00000-0000',
        microcopy: 'So para agendamento. Nada de spam, prometemos.',
        required: true
    },
    {
        name: 'cargo',
        label: 'Cargo',
        type: 'text',
        placeholder: 'Seu cargo',
        required: false
    },
    {
        name: 'empresa',
        label: 'Nome da empresa',
        type: 'text',
        placeholder: 'Nome da sua empresa',
        required: false
    }
];

export const getInitialFormData = (): Record<string, string> => ({
    faturamento: '',
    volumeLeads: '',
    crmAtual: '',
    investimentoTrafego: '',
    timeComercial: '',
    dorPrincipal: '',
    objetivoPrincipal: '',
    nome: '',
    email: '',
    whatsapp: '',
    cargo: '',
    empresa: ''
});
