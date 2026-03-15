# Personal CRM Skill Overview (👥)

## 1. Purpose & Role

The `personal-crm` skill turns the Falcon main agent into a **personal relationship manager**. It exists to:

- keep important relationships warm over time,
- help you remember context and past conversations,
- nudge you gently to reach out (sem vibe de cobrança),
- track birthdays and standing events,
- e registrar toques/contatos (touchpoints) de forma leve.

É deliberadamente **não** um task manager corporativo – é um "aquecedor" de laços pessoais e profissionais.

---

## 2. Storage Architecture (Two-File System)

A skill usa uma arquitetura pensada para performance e clareza, baseada em **dois arquivos principais**:

### 2.1. `NETWORK.md` – Deep Reference

- **Função:** mapa completo dos seus relacionamentos.
- **Conteúdo típico:**
  - um bloco por pessoa/contato
  - histórias, contexto, como se conheceram
  - notas de vida (mudanças de emprego, cidade, família)
  - histórico de interações com mais detalhes
  - flags de ações (coisas importantes a fazer com/para essa pessoa)
- **Tamanho permitido:** pode crescer para 30k+ palavras.
- **Uso pelo agente:**
  - quando precisa planejar uma abordagem
  - quando você pede contexto profundo sobre alguém
  - quando quer lembrar "quem é X mesmo?" com detalhes.

### 2.2. `NETWORK-ACTIVE.md` – Weekly Snapshot

- **Função:** visão leve e rápida da **semana**.
- **Conteúdo típico:**
  - eventos recorrentes (game nights, weekly calls, etc.)
  - quem está "overdue" de contato
  - tiers de contatos (weekly, monthly, quarterly...)
  - ações imediatas dessa semana.
- **Tamanho alvo:** ~5–6k palavras, para carregar rápido.
- **Uso pelo agente:**
  - briefings diários ("quem faz sentido eu falar hoje?")
  - sugestões rápidas de alcance
  - visão semanal de relacionamento.

### 2.3. Por que dois arquivos?

- Um arquivo único gigante seria lento e caro de carregar em toda interação.
- `NETWORK-ACTIVE.md` é o "painel desta semana"; `NETWORK.md` é o "arquivo de histórias".
- O agente:
  - escaneia **ACTIVE** frequentemente,
  - referencia **NETWORK** quando precisa de profundidade.

### 2.4. Arquivo de histórico (opcional)

- Se `NETWORK.md` passar de ~40k palavras, a skill recomenda:
  - mover entradas antigas para `NETWORK-HISTORY-ARCHIVE.md`,
  - mantendo pessoas mais relevantes no principal.

---

## 3. Core Features & Concepts

### 3.1. Contact Tiers

O sistema trabalha com **tiers de frequência**:

- `weekly`   → pessoas muito próximas ou com eventos fixos (game night, ligações semanais).
- `monthly`  → amigos próximos, contatos-chave.
- `quarterly`→ rede mais ampla, ex-colegas, conexões importantes mas não urgentes.
- `biannual` → laços soltos, gente que vale manter no radar.
- `as_needed`→ sem cadência fixa (parceiro romântico, pessoas que você vê naturalmente).

Isso alimenta os nudges do agente: quem pingar, quando, e com que prioridade.

### 3.2. Relationship Types

Cada contato pode ter um `relationship_type`:

- `partner`        → parceiro(a) romântico; loga interações, mas **não** fica te lembrando proativamente.
- `close_friend`   → círculo íntimo; alta prioridade.
- `professional`   → mentores, colegas, leads importantes.
- `family`         → família biológica ou escolhida.
- `acquaintance`   → leads sociais, pessoas que podem se tornar algo mais.

O agente usa isso para calibrar o tom e a frequência dos nudges.

### 3.3. Birthday & Important Dates

- Suporta dois modos de lembrete:
  - **Day-of** → lembrete na manhã do aniversário.
  - **Advance** → 1–2 semanas antes, para presentear/planejar algo.
- Pode importar aniversários de:
  - Google Calendar (via calendário "Birthdays") usando `gog` (se configurado).
  - Facebook (via export JSON + forwarding para o agente).

### 3.4. Standing Events

- Mapeia eventos recorrentes como:
  - game nights semanais,
  - ligações com família,
  - almoços mensais,
  - grupos de hobby.
- O agente te lembra antes **e** pergunta depois como foi, para manter o contexto vivo.

### 3.5. Touchpoints & Email Forwarding

- Se você encaminhar um email com algo como "FYI for network CRM", a skill:
  - registra o touchpoint,
  - extrai email do contato,
  - gera um resumo do que vocês conversaram.
- Também reage a frases tipo:
  - "Just had coffee with Sarah"
  - "Texted with Jake today"
  - "Saw Marcus at the party"

Nesses casos o agente puxa contexto, pergunta o que aconteceu e registra para a próxima interação.

### 3.6. Gamification (opcional)

- Você pode definir metas mensais de alcance (ex.: 12 pessoas/mês).
- O agente acompanha:
  - "Você já falou com 8 pessoas este mês; está no ritmo para bater 12".
- Importante: sempre em tom **incentivador**, nunca de culpa.

---

## 4. Data Model – Contact Record

Modelo de contato sugerido:

```yaml
name: "First Last"
nickname: "Como você chama essa pessoa"
relationship_type: partner | close_friend | professional | family | acquaintance
tier: weekly | monthly | quarterly | biannual | as_needed
how_we_met: "História de conexão"
how_to_reach: "text, coffee, email, etc."
email: "their@email.com"
phone: "+1234567890"
birthday: "March 15"
birthday_reminder_type: day_of | advance
last_contact: 2026-02-03
last_contact_type: coffee | call | text | email | event | gift
next_scheduled: 2026-02-15
notes: |
  - contexto atual de vida
  - tópicos para próxima conversa
standing_events: |
  - "Game night every Thursday"
history:
  - date: 2026-02-03
    type: coffee
    summary: "O que vocês falaram..."
    topics_for_next: "Follow up em..."
```

Esse schema pode viver dentro de `NETWORK.md`, agrupado por contato.

---

## 5. Onboarding Flow (Como começa)

### 5.1. Exercício dos 10 nomes

O onboarding começa com perguntas rápidas para listar ~10 pessoas importantes:

1. Alguém que você gostaria de falar mais.
2. Alguém que não vê faz tempo.
3. Amigo de trabalho antigo.
4. Alguém que sempre te faz rir.
5. Familiar que você deveria ligar mais.
6. Alguém que você admira profissionalmente.
7. Alguém passando por algo grande agora.
8. Contato recente que você quer desenvolver.
9. Amigo antigo que você lembra às vezes.
10. Qualquer outro nome que vier.

Depois disso, o agente volta em cada um pra preencher detalhes (tier, tipo, contexto, etc.).

### 5.2. Eventos, Datas e Feriados

Em seguida, o agente pergunta sobre:

- eventos recorrentes (calls, jantares, clubes);
- datas importantes (aniversários, aniversários de casamento, etc.);
- feriados de presente (opt-in, sem pressupor nada).

---

## 6. Agent Behavior & Tone

A skill define um estilo muito humano para o agente:

- **Nudges gentis**
  - Sugere: "Você poderia mandar uma mensagem pra Sarah".
  - Evita: "Você está 2 semanas atrasado com David".

- **Sugestões com contexto**
  - Se tem histórico: "Última vez vocês falaram sobre o pivot da startup e o cachorro novo; pode perguntar como os dois estão".
  - Se não tem: admite que não sabe e sugere coisas leves (meme, pergunta genérica, desafio).

- **Ajuste por entusiasmo**
  - Se você demonstra empolgação: "Quer mudar a cadência dela de quarterly pra monthly?".

- **Anti-padrões que evita**
  - nagging,
  - guilt trips,
  - listas gigantes de tarefas sociais,
  - tom robótico,
  - assumir feriados/culturas sem perguntar.

---

## 7. Integrations (Opcional)

A skill foi pensada para poder integrar com:

- **Calendar**
  - pré-contexto de reuniões,
  - lembretes de aniversários,
  - follow-ups pós-evento.

- **Email**
  - forward de emails para logar touchpoints,
  - extração automática de emails de contato.

- **Gift Tracker** (outra skill)
  - histórico de presentes dados,
  - ideias de presentes futuras baseadas em preferências.

- **Meeting transcripts** (futuro)
  - extrair automaticamente tópicos de conversas.

Nenhuma integração é obrigatória – o core funciona só com os arquivos locais.

---

## 8. How Falcon Should Use This Skill

Quando você pedir coisas do tipo:

- "Quero organizar meu círculo de contatos importantes",
- "Me lembra de falar com [pessoa] de tempos em tempos",
- "Resgata o que eu conversei com X da última vez",
- "Quem faz sentido eu pingar essa semana?",

o Falcon deve:

1. Garantir que `NETWORK.md` e `NETWORK-ACTIVE.md` existem (criar se não existirem).
2. Usar o fluxo de onboarding para montar a base inicial.
3. Atualizar `NETWORK.md` com contexto profundo sempre que aprender algo relevante.
4. Atualizar `NETWORK-ACTIVE.md` como snapshot semanal (especialmente em segundas-feiras / ciclos definidos).
5. Gerar nudges curtos, humanos e contextuais, respeitando os guardrails de tom definidos pela skill.
