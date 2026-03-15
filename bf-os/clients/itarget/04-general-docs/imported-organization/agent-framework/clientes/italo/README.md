# iTarget

Plataforma de gestão de eventos e cursos para entidades associativas.

---

## 📋 Sobre

**Cliente:** iTarget
**Segmento:** Educação / Eventos / Associações
**Desde:** 2024
**Status:** 🟢 Ativo

---

## 🎯 Agentes

| Agente | Função | Versão | Status |
|--------|--------|--------|--------|
| **Ítalo** | Concierge de Eventos - Busca, inscrição e gestão de eventos via WhatsApp | v1.3.8 | 🟢 |

### O que o Ítalo faz:
- Busca eventos disponíveis na API iTarget
- Apresenta eventos em carrossel ou lista (dinâmico)
- Realiza inscrições com múltiplas formas de pagamento
- Gerencia anuidade de associados
- Lista inscrições do usuário

---

## 📚 Documentação

| Documento | Descrição |
|-----------|-----------|
| [Contexto](docs/contexto.md) | Sobre o negócio, público-alvo, produtos |
| [Integrações](docs/integracoes.md) | APIs, bancos de dados, sistemas |
| [Diretrizes](docs/diretrizes.md) | Regras específicas do cliente |

---

## 🔌 Integrações

- **iTarget API:** Gestão de eventos, inscrições e pagamentos
- **Supabase:** Banco de dados e autenticação
- **WhatsApp Cloud API:** Envio de mensagens e carrosséis

---

## 📈 Mudanças Recentes

Veja [CHANGELOG do Agente](agentes/italo/CHANGELOG.md) para histórico completo.

| Versão | Mudança Principal |
|--------|-------------------|
| 1.3.8 | Correção de recibos e formatação de carrossel |
| 1.3.0 | Fluxo de cancelamento |
| 1.2.0 | Lista de inscrições do usuário |
| 1.1.0 | Suporte a anuidade |
| 1.0.0 | Versão inicial |

---

## 🔍 Destaques Técnicos

### Lógica Dinâmica de Formatação

O agente decide entre **Carrossel** ou **Lista Suspensa** baseado na quantidade de eventos com imagem:

| Eventos com imagem | Formato |
|-------------------|---------|
| 0 ou 1 | 📋 Lista Suspensa |
| 2 ou mais | 🎠 Carrossel (com imagem fixa para quem não tem) |

### Regra de Contexto Bloqueante

```markdown
🔴 FLUXO DE INSCRIÇÃO ESTÁ ATIVO QUANDO:
- Você já apresentou valores
- Usuário confirmou interesse
- Você acabou de perguntar sobre pagamento

⛔ ERRO CRÍTICO:
Quando usuário diz "pix"/"boleto"/"cartão" DURANTE fluxo:

ORDEM OBRIGATÓRIA:
1. get_id_evento
2. inscrever_evento

⛔ NUNCA chame busca_eventos ou minhas_inscricoes
```

---

## 👥 Time

- **Tech Lead:** [Nome]
- **Developer:** [Nome]
- **PO:** [Nome]

---

## 📂 Estrutura do Agente

```
agentes/italo/
├── versions/
│   └── v1.3.8-agente.md
└── CHANGELOG.md
```

O Ítalo segue a estrutura padrão do framework:
1. **MÓDULO DE PERSONA** - Quem é o Ítalo
2. **MÓDULO DE CONTEXTO** - Informações do sistema iTarget
3. **MÓDULO DE REGRAS** - Regras críticas de comportamento
4. **MÓDULO DE TOOLS** - Tools disponíveis e ordem de execução
5. **MÓDULO DE FLUXOS** - Workflows completos

---

**Última atualização:** 05/02/2025
