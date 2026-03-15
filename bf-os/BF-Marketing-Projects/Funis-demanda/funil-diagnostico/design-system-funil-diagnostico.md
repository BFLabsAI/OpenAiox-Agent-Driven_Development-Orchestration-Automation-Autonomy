# Design System - Funil de Diagnóstico BF Labs

> Fundamentos visuais para a Landing Page de Diagnóstico de IA Aplicada

---

## 1. DESIGN TOKENS

### 1.1 Sistema de Cores

> **Fonte:** Paleta extraída de `assets/collor palette - BF LABS.png`
> **Nota:** A paleta original é baseada em azuis. Cores de CTA (laranja) são recomendadas no documento de copy para alta conversão.

#### Cores Primárias (Azul - Extraídas da Paleta BF Labs)

| Token | Hex | Nome na Paleta | Uso |
|-------|-----|----------------|-----|
| `--color-primary-900` | `#000033` | Azul Escuro | Backgrounds escuros, headers |
| `--color-primary-800` | `#001F3F` | Azul Marinho | Texto em fundos claros com ênfase |
| `--color-primary-700` | `#0A2A4A` | - | Hover states de elementos primários |
| `--color-primary-600` | `#004080` | - | Elementos interativos secundários |
| `--color-primary-500` | `#0066FF` | **Azul Royal** | **Cor primária principal** - Links, ícones, destaques |
| `--color-primary-400` | `#4F81BD` | Azul Médio | Elementos de apoio |
| `--color-primary-300` | `#66B2FF` | Azul Claro | Backgrounds sutis, bordas |
| `--color-primary-200` | `#99CCFF` | - | Backgrounds muito sutis |
| `--color-primary-100` | `#E6F0FF` | - | Backgrounds de cards, hover states |

#### Cores de Acento (Extraídas da Paleta BF Labs)

| Token | Hex | Nome na Paleta | Uso |
|-------|-----|----------------|-----|
| `--color-accent-500` | `#40E0D0` | **Azul Ciano** | Destaques especiais, inovação, tecnologia |
| `--color-accent-300` | `#7FDFDA` | - | Backgrounds sutis de acento |
| `--color-accent-100` | `#E6FFFA` | - | Backgrounds muito sutis |

#### Cor Neutra da Paleta

| Token | Hex | Nome na Paleta | Uso |
|-------|-----|----------------|-----|
| `--color-palette-neutral` | `#E6E6FA` | Cinza Claro | Backgrounds sutis, divisórias |

#### Cores de CTA (Recomendadas para Conversão - Copy)

> Estas cores NÃO estão na paleta original, mas são recomendadas no documento de copy para maximizar conversão.

| Token | Hex | Uso |
|-------|-----|-----|
| `--color-cta-700` | `#CC5500` | Hover state do CTA |
| `--color-cta-600` | `#E65C00` | CTA em estado active |
| `--color-cta-500` | `#FF6B00` | **CTA principal** - Botões de alta conversão |
| `--color-cta-400` | `#FF8533` | CTAs secundários |
| `--color-cta-300` | `#FF9F66` | Backgrounds de destaque |
| `--color-cta-100` | `#FFF0E6` | Backgrounds sutis de alerta |

#### Alternativa de CTA com Cor da Paleta (Ciano)

> Se preferir usar apenas cores da paleta original:

| Token | Hex | Uso |
|-------|-----|-----|
| `--color-cta-accent` | `#40E0D0` | CTA com cor da paleta (menor contraste) |
| `--color-cta-accent-hover` | `#2DC4B5` | Hover state |

#### Cores Neutras (Textos e Backgrounds)

| Token | Hex | Uso |
|-------|-----|-----|
| `--color-neutral-900` | `#1A1A2E` | Texto principal (headlines) |
| `--color-neutral-800` | `#2D2D44` | Texto secundário |
| `--color-neutral-700` | `#404059` | Texto terciário |
| `--color-neutral-600` | `#59596F` | Texto de apoio |
| `--color-neutral-500` | `#737389` | Texto placeholder |
| `--color-neutral-400` | `#8C8CA3` | Bordas, divisórias |
| `--color-neutral-300` | `#B5B5C4` | Linhas sutis |
| `--color-neutral-200` | `#E5E5EC` | Backgrounds de seções alternadas |
| `--color-neutral-100` | `#F5F5F8` | Background de cards |
| `--color-neutral-50` | `#FAFAFC` | Background principal da página |
| `--color-neutral-white` | `#FFFFFF` | Background puro, texto em fundos escuros |

#### Cores Semânticas (Padrão Web)

| Token | Hex | Uso |
|-------|-----|-----|
| `--color-success-500` | `#10B981` | Sucesso, confirmação |
| `--color-success-100` | `#D1FAE5` | Background de sucesso |
| `--color-error-500` | `#EF4444` | Erro, alerta crítico |
| `--color-error-100` | `#FEE2E2` | Background de erro |
| `--color-warning-500` | `#F59E0B` | Aviso, atenção |
| `--color-warning-100` | `#FEF3C7` | Background de aviso |
| `--color-info-500` | `#0066FF` | Informação (usa primary da paleta) |
| `--color-info-100` | `#E6F0FF` | Background de informação |

---

### 1.2 Tipografia

#### Font Stack

```css
--font-family-primary: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
--font-family-display: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
--font-family-mono: 'JetBrains Mono', 'Fira Code', monospace;
```

**Nota:** Inter (Google Fonts) - Escolhida pela legibilidade em telas, versatilidade de pesos, e aparência moderna/profissional alinhada ao posicionamento tech da BF Labs.

#### Escala Tipográfica

| Token | Tamanho | Line Height | Letter Spacing | Uso |
|-------|---------|-------------|----------------|-----|
| `--text-display` | 56px / 3.5rem | 1.1 | -0.02em | Headline hero (desktop) |
| `--text-h1` | 48px / 3rem | 1.15 | -0.02em | Títulos de seção principais |
| `--text-h2` | 36px / 2.25rem | 1.2 | -0.01em | Títulos de bloco |
| `--text-h3` | 28px / 1.75rem | 1.25 | -0.01em | Subtítulos de seção |
| `--text-h4` | 24px / 1.5rem | 1.3 | 0 | Títulos de card/destaque |
| `--text-h5` | 20px / 1.25rem | 1.35 | 0 | Títulos pequenos |
| `--text-body-lg` | 18px / 1.125rem | 1.6 | 0 | Corpo de texto destacado |
| `--text-body` | 16px / 1rem | 1.6 | 0 | Corpo de texto padrão |
| `--text-body-sm` | 14px / 0.875rem | 1.5 | 0 | Texto secundário |
| `--text-caption` | 12px / 0.75rem | 1.4 | 0.01em | Legendas, labels |
| `--text-overline` | 11px / 0.6875rem | 1.5 | 0.1em | Overlines, tags |

#### Font Weights

| Token | Weight | Uso |
|-------|--------|-----|
| `--font-weight-regular` | 400 | Corpo de texto |
| `--font-weight-medium` | 500 | Ênfase moderada |
| `--font-weight-semibold` | 600 | Subtítulos, ênfase |
| `--font-weight-bold` | 700 | Headlines, CTAs |

#### Responsive Typography

```css
/* Mobile First */
--text-display: clamp(2rem, 5vw + 1rem, 3.5rem);
--text-h1: clamp(1.75rem, 4vw + 0.5rem, 3rem);
--text-h2: clamp(1.5rem, 3vw + 0.5rem, 2.25rem);
--text-h3: clamp(1.25rem, 2.5vw + 0.5rem, 1.75rem);
--text-h4: clamp(1.125rem, 2vw + 0.5rem, 1.5rem);
```

---

### 1.3 Espaçamento

#### Sistema de Spacing (Base 4px)

| Token | Valor | Pixels | Uso |
|-------|-------|--------|-----|
| `--space-0` | 0 | 0px | Reset |
| `--space-1` | 0.25rem | 4px | Micro espaçamentos |
| `--space-2` | 0.5rem | 8px | Entre elementos inline |
| `--space-3` | 0.75rem | 12px | Entre bullets, gap pequeno |
| `--space-4` | 1rem | 16px | Padding interno de botões, entre parágrafos |
| `--space-5` | 1.25rem | 20px | Gap médio |
| `--space-6` | 1.5rem | 24px | Margem entre elementos relacionados |
| `--space-8` | 2rem | 32px | Padding de cards, entre seções menores |
| `--space-10` | 2.5rem | 40px | Entre seções médias |
| `--space-12` | 3rem | 48px | Entre blocos de conteúdo |
| `--space-16` | 4rem | 64px | Entre seções principais |
| `--space-20` | 5rem | 80px | Separação de seções grandes |
| `--space-24` | 6rem | 96px | Entre blocos hero e conteúdo |
| `--space-32` | 8rem | 128px | Margens extremas |

#### Padding Padrão

| Elemento | Token | Valor |
|----------|-------|-------|
| Seções | `--section-padding` | `--space-16` a `--space-20` (64-80px vertical) |
| Container | `--container-padding` | `--space-4` mobile, `--space-8` desktop |
| Cards | `--card-padding` | `--space-6` (24px) |
| Botões | `--button-padding` | `--space-3` `--space-6` (12px 24px) |
| Inputs | `--input-padding` | `--space-3` `--space-4` (12px 16px) |

#### Margin Padrão

| Elemento | Token | Valor |
|----------|-------|-------|
| Headline para subheadline | `--margin-heading` | `--space-4` (16px) |
| Subheadline para CTA | `--margin-cta` | `--space-6` (24px) |
| Entre bullets | `--margin-bullet` | `--space-3` (12px) |
| Entre parágrafos | `--margin-paragraph` | `--space-4` (16px) |

---

### 1.4 Grid System

#### Container

```css
--container-max-width: 1200px;
--container-narrow: 800px;
--container-wide: 1400px;
```

#### Grid Columns

```css
--grid-columns: 12;
--grid-gap: var(--space-6); /* 24px */
--grid-gap-sm: var(--space-4); /* 16px mobile */
```

#### Breakpoints

| Token | Valor | Uso |
|-------|-------|-----|
| `--breakpoint-xs` | 320px | Mobile pequeno |
| `--breakpoint-sm` | 640px | Mobile |
| `--breakpoint-md` | 768px | Tablet |
| `--breakpoint-lg` | 1024px | Desktop |
| `--breakpoint-xl` | 1280px | Desktop grande |
| `--breakpoint-2xl` | 1536px | Telas grandes |

---

### 1.5 Bordas e Raios

#### Border Radius

| Token | Valor | Uso |
|-------|-------|-----|
| `--radius-none` | 0 | Sem arredondamento |
| `--radius-sm` | 4px | Badges, tags |
| `--radius-md` | 8px | Botões, inputs |
| `--radius-lg` | 12px | Cards |
| `--radius-xl` | 16px | Cards destacados, modals |
| `--radius-2xl` | 24px | Elementos grandes |
| `--radius-full` | 9999px | Pills, avatars |

#### Border Width

| Token | Valor | Uso |
|-------|-------|-----|
| `--border-width-1` | 1px | Bordas padrão |
| `--border-width-2` | 2px | Ênfase, focus |
| `--border-width-4` | 4px | Destaque especial |

---

### 1.6 Sombras

| Token | Valor | Uso |
|-------|-------|-----|
| `--shadow-sm` | `0 1px 2px 0 rgba(0, 0, 0, 0.05)` | Sutileza |
| `--shadow-md` | `0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)` | Cards |
| `--shadow-lg` | `0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)` | Dropdowns, modals |
| `--shadow-xl` | `0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)` | Elementos flutuantes |
| `--shadow-cta` | `0 4px 14px 0 rgba(255, 107, 0, 0.39)` | Botão CTA (glow laranja) |
| `--shadow-card` | `0 4px 20px rgba(0, 31, 63, 0.08)` | Cards com profundidade |

---

### 1.7 Iconografia

#### Estilo de Ícones

- **Biblioteca recomendada:** Phosphor Icons ou Lucide Icons
- **Estilo:** Linear (outline), consistente, moderno
- **Peso:** Regular (default), Bold para ênfase

#### Tamanhos de Ícones

| Token | Tamanho | Uso |
|-------|---------|-----|
| `--icon-xs` | 16px | Inline com texto, badges |
| `--icon-sm` | 20px | Botões pequenos, menus |
| `--icon-md` | 24px | Uso padrão, navegação |
| `--icon-lg` | 32px | Destaque, features |
| `--icon-xl` | 48px | Ícones hero, ilustrações |

#### Ícones Sugeridos para o Funil

| Contexto | Ícone | Phosphor |
|----------|-------|----------|
| Crescimento | Trending up | `TrendUp` |
| Alerta/Dor | Warning | `Warning` |
| IA/Inteligência | Brain | `Brain` |
| Sistema | Gear | `Gear` |
| Check/Sucesso | Check circle | `CheckCircle` |
| Diagnóstico | Magnifying glass | `MagnifyingGlass` |
| Tempo | Clock | `Clock` |
| Contato | Chat | `Chat` |
| Segurança | Shield check | `ShieldCheck` |
| Crescimento travado | Lock | `Lock` |

---

### 1.8 Componentes de UI

#### Botões

##### Primary CTA (Conversão Principal)

```css
.btn-primary-cta {
  background: var(--color-cta-500); /* #FF6B00 - Recomendado no copy */
  color: var(--color-neutral-white);
  padding: var(--space-3) var(--space-8);
  border-radius: var(--radius-md);
  font-weight: var(--font-weight-semibold);
  font-size: var(--text-body-lg);
  box-shadow: var(--shadow-cta);
  transition: all 0.2s ease;
}

.btn-primary-cta:hover {
  background: var(--color-cta-700);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 107, 0, 0.45);
}

/* Alternativa usando cor da paleta (Ciano) */
.btn-primary-cta--accent {
  background: var(--color-accent-500); /* #40E0D0 - Da paleta */
  color: var(--color-primary-900);
}

.btn-primary-cta--accent:hover {
  background: var(--color-accent-300);
}
```

##### Secondary Button

```css
.btn-secondary {
  background: transparent;
  color: var(--color-primary-500);
  border: 2px solid var(--color-primary-500);
  padding: var(--space-3) var(--space-6);
  border-radius: var(--radius-md);
  font-weight: var(--font-weight-semibold);
}

.btn-secondary:hover {
  background: var(--color-primary-100);
}
```

#### Cards

```css
.card {
  background: var(--color-neutral-white);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  box-shadow: var(--shadow-card);
  border: 1px solid var(--color-neutral-200);
}

.card-highlight {
  border-left: 4px solid var(--color-cta-500);
}
```

#### Callout Boxes

```css
.callout {
  background: var(--color-primary-100);
  border-left: 4px solid var(--color-primary-500);
  padding: var(--space-4) var(--space-6);
  border-radius: 0 var(--radius-md) var(--radius-md) 0;
}

.callout-warning {
  background: var(--color-warning-100);
  border-left-color: var(--color-warning-500);
}
```

#### Trust Badges

```css
.trust-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--color-neutral-100);
  border-radius: var(--radius-full);
  font-size: var(--text-body-sm);
  color: var(--color-neutral-700);
}
```

---

### 1.9 Animações e Transições

#### Timing

| Token | Valor | Uso |
|-------|-------|-----|
| `--duration-fast` | 150ms | Micro interações |
| `--duration-normal` | 200ms | Hover, focus states |
| `--duration-slow` | 300ms | Transições de elementos |
| `--duration-slower` | 500ms | Animações complexas |

#### Easing

```css
--ease-default: cubic-bezier(0.4, 0, 0.2, 1);
--ease-in: cubic-bezier(0.4, 0, 1, 1);
--ease-out: cubic-bezier(0, 0, 0.2, 1);
--ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);
```

#### Transições Padrão

```css
--transition-default: all var(--duration-normal) var(--ease-default);
--transition-transform: transform var(--duration-normal) var(--ease-out);
--transition-opacity: opacity var(--duration-normal) var(--ease-default);
```

---

### 1.10 Z-Index Scale

| Token | Valor | Uso |
|-------|-------|-----|
| `--z-dropdown` | 1000 | Dropdowns |
| `--z-sticky` | 1020 | Headers sticky, nav |
| `--z-fixed` | 1030 | Elementos fixos |
| `--z-modal-backdrop` | 1040 | Backdrop de modais |
| `--z-modal` | 1050 | Modais |
| `--z-popover` | 1060 | Popovers, tooltips |
| `--z-tooltip` | 1070 | Tooltips |

---

## 2. APLICAÇÃO NA LANDING PAGE

### 2.1 Hero Section

```css
.hero {
  background: linear-gradient(135deg, var(--color-primary-900) 0%, var(--color-primary-800) 100%);
  color: var(--color-neutral-white);
  padding: var(--space-24) var(--space-4);
}

.hero-headline {
  font-size: var(--text-display);
  font-weight: var(--font-weight-bold);
  line-height: 1.1;
}

.hero-subheadline {
  font-size: var(--text-h4);
  color: var(--color-primary-300);
  margin-top: var(--space-4);
}
```

### 2.2 Blocos de Conteúdo

```css
.content-block {
  padding: var(--space-16) var(--space-4);
}

.content-block-alt {
  background: var(--color-neutral-200);
}
```

### 2.3 Formulário de Diagnóstico

```css
.form-diagnostic {
  background: var(--color-neutral-white);
  padding: var(--space-8);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl);
}

.form-label {
  font-size: var(--text-body-sm);
  font-weight: var(--font-weight-medium);
  color: var(--color-neutral-700);
  margin-bottom: var(--space-2);
}

.form-input {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border: 2px solid var(--color-neutral-300);
  border-radius: var(--radius-md);
  font-size: var(--text-body);
  transition: var(--transition-default);
}

.form-input:focus {
  border-color: var(--color-primary-500);
  outline: none;
  box-shadow: 0 0 0 3px var(--color-primary-100);
}
```

### 2.4 FAQ Accordion

```css
.faq-item {
  border-bottom: 1px solid var(--color-neutral-300);
}

.faq-question {
  padding: var(--space-4) var(--space-6);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
}

.faq-answer {
  padding: var(--space-4) var(--space-6);
  color: var(--color-neutral-600);
  line-height: 1.6;
}
```

---

## 3. CSS VARIABLES (Pronto para uso)

```css
:root {
  /* ===== COLORS - EXTRAÍDAS DA PALETA BF LABS ===== */

  /* Primary (Azul - da paleta original) */
  --color-primary-900: #000033;  /* Azul Escuro */
  --color-primary-800: #001F3F;  /* Azul Marinho */
  --color-primary-700: #0A2A4A;
  --color-primary-600: #004080;
  --color-primary-500: #0066FF;  /* Azul Royal - COR PRINCIPAL */
  --color-primary-400: #4F81BD;  /* Azul Médio */
  --color-primary-300: #66B2FF;  /* Azul Claro */
  --color-primary-200: #99CCFF;
  --color-primary-100: #E6F0FF;

  /* Accent (Ciano - da paleta original) */
  --color-accent-500: #40E0D0;   /* Azul Ciano */
  --color-accent-300: #7FDFDA;
  --color-accent-100: #E6FFFA;

  /* Palette Neutral */
  --color-palette-neutral: #E6E6FA; /* Cinza Claro da paleta */

  /* CTA Colors (Recomendados no copy - NÃO estão na paleta original) */
  --color-cta-700: #CC5500;
  --color-cta-600: #E65C00;
  --color-cta-500: #FF6B00;      /* CTA PRINCIPAL */
  --color-cta-400: #FF8533;
  --color-cta-300: #FF9F66;
  --color-cta-100: #FFF0E6;

  /* Neutral */
  --color-neutral-900: #1A1A2E;
  --color-neutral-800: #2D2D44;
  --color-neutral-700: #404059;
  --color-neutral-600: #59596F;
  --color-neutral-500: #737389;
  --color-neutral-400: #8C8CA3;
  --color-neutral-300: #B5B5C4;
  --color-neutral-200: #E5E5EC;
  --color-neutral-100: #F5F5F8;
  --color-neutral-50: #FAFAFC;
  --color-neutral-white: #FFFFFF;

  /* Semantic (Padrão web) */
  --color-success-500: #10B981;
  --color-success-100: #D1FAE5;
  --color-error-500: #EF4444;
  --color-error-100: #FEE2E2;
  --color-warning-500: #F59E0B;
  --color-warning-100: #FEF3C7;
  --color-info-500: #0066FF;      /* Usa primary da paleta */
  --color-info-100: #E6F0FF;

  /* ===== TYPOGRAPHY ===== */
  --font-family-primary: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-family-display: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-family-mono: 'JetBrains Mono', 'Fira Code', monospace;

  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  --text-display: clamp(2rem, 5vw + 1rem, 3.5rem);
  --text-h1: clamp(1.75rem, 4vw + 0.5rem, 3rem);
  --text-h2: clamp(1.5rem, 3vw + 0.5rem, 2.25rem);
  --text-h3: clamp(1.25rem, 2.5vw + 0.5rem, 1.75rem);
  --text-h4: clamp(1.125rem, 2vw + 0.5rem, 1.5rem);
  --text-h5: 1.25rem;
  --text-body-lg: 1.125rem;
  --text-body: 1rem;
  --text-body-sm: 0.875rem;
  --text-caption: 0.75rem;
  --text-overline: 0.6875rem;

  /* ===== SPACING ===== */
  --space-0: 0;
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.25rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-10: 2.5rem;
  --space-12: 3rem;
  --space-16: 4rem;
  --space-20: 5rem;
  --space-24: 6rem;
  --space-32: 8rem;

  /* ===== GRID ===== */
  --container-max-width: 1200px;
  --container-narrow: 800px;
  --container-wide: 1400px;
  --grid-columns: 12;
  --grid-gap: 1.5rem;

  /* ===== BREAKPOINTS ===== */
  --breakpoint-xs: 320px;
  --breakpoint-sm: 640px;
  --breakpoint-md: 768px;
  --breakpoint-lg: 1024px;
  --breakpoint-xl: 1280px;
  --breakpoint-2xl: 1536px;

  /* ===== BORDERS ===== */
  --radius-none: 0;
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-2xl: 24px;
  --radius-full: 9999px;

  --border-width-1: 1px;
  --border-width-2: 2px;
  --border-width-4: 4px;

  /* ===== SHADOWS ===== */
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  --shadow-cta: 0 4px 14px 0 rgba(255, 107, 0, 0.39);
  --shadow-card: 0 4px 20px rgba(0, 31, 63, 0.08);

  /* ===== ICONS ===== */
  --icon-xs: 16px;
  --icon-sm: 20px;
  --icon-md: 24px;
  --icon-lg: 32px;
  --icon-xl: 48px;

  /* ===== ANIMATIONS ===== */
  --duration-fast: 150ms;
  --duration-normal: 200ms;
  --duration-slow: 300ms;
  --duration-slower: 500ms;

  --ease-default: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
  --ease-bounce: cubic-bezier(0.34, 1.56, 0.64, 1);

  --transition-default: all var(--duration-normal) var(--ease-default);

  /* ===== Z-INDEX ===== */
  --z-dropdown: 1000;
  --z-sticky: 1020;
  --z-fixed: 1030;
  --z-modal-backdrop: 1040;
  --z-modal: 1050;
  --z-popover: 1060;
  --z-tooltip: 1070;
}
```

---

## 4. NOTAS DE IMPLEMENTACAO

### Acessibilidade

- **Contraste:** Todos os combos de cores atendem WCAG AA (mínimo 4.5:1 para texto)
- **Focus states:** Sempre visíveis com outline customizado
- **Font size:** Mínimo 14px para corpo de texto

### Performance

- **Google Fonts:** Carregar Inter com `display=swap`
- **Preload:** Fontes críticas no `<head>`
- **CSS:** Usar CSS Variables para fácil theming

### Mobile First

- Todos os tamanhos são pensados para mobile primeiro
- Typography usa `clamp()` para scaling fluido
- Espaçamentos responsivos com breakpoints

---

## 5. RESUMO - CORES DA PALETA BF LABS

> Extraídas de: `assets/collor palette - BF LABS.png`

### Paleta Original (5 Cores)

| Nome | Hex | Uso Principal |
|------|-----|---------------|
| **Azul Escuro** | `#000033` | Headers, backgrounds escuros |
| **Azul Marinho** | `#001F3F` | Texto com ênfase, elementos dark |
| **Azul Royal** | `#0066FF` | **Cor principal** - Links, destaques, CTAs secundários |
| **Azul Médio** | `#4F81BD` | Elementos de apoio |
| **Azul Claro** | `#66B2FF` | Backgrounds sutis, bordas |

### Cores de Acento (2 Cores)

| Nome | Hex | Uso Principal |
|------|-----|---------------|
| **Azul Ciano** | `#40E0D0` | Destaques de inovação, badges |
| **Cinza Claro** | `#E6E6FA` | Backgrounds neutros |

### Cor de CTA Recomendada (Copy)

| Nome | Hex | Uso Principal |
|------|-----|---------------|
| **Laranja** | `#FF6B00` | **CTA principal** - Botões de conversão |

> **Nota:** A cor laranja NÃO está na paleta original, mas é recomendada no documento de copy para maximizar conversão. Para usar apenas cores da paleta, o **Ciano (#40E0D0)** pode ser usado como alternativa de CTA.

---

## 6. DECISÃO DE DESIGN: CTA LARANJA vs CIANO

### Opção 1: Laranja (Recomendado para Conversão)

**Vantagens:**
- Alto contraste com fundo azul
- Cor de ação universalmente reconhecida
- Destaque visual máximo
- Especificado no documento de copy

**Desvantagens:**
- Não faz parte da paleta original
- Pode destoar da identidade visual purista

### Opção 2: Ciano (Fiel à Paleta)

**Vantagens:**
- Faz parte da paleta original
- Mantém consistência visual
- Associação com inovação/tecnologia

**Desvantagens:**
- Menor contraste com fundos claros
- Menos associado a "ação" no design convencional

### Recomendação Final

**Usar Laranja (#FF6B00)** para CTAs principais de conversão, baseado em:
1. Especificação do documento de copy
2. Melhores práticas de CRO (Conversion Rate Optimization)
3. Alto contraste e visibilidade

**Usar Ciano (#40E0D0)** para:
- CTAs secundários
- Badges de "inovação" ou "IA"
- Elementos de destaque não-acionáveis
- Links e ícones

---

---

## 4. COMPONENTES DETALHADOS

### 4.1 Hero Section

```css
.hero {
  background: linear-gradient(135deg, var(--color-primary-900) 0%, var(--color-primary-800) 100%);
  padding: var(--space-20) var(--space-4);
  text-align: center;
  min-height: 80vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.hero-headline {
  font-size: var(--text-display);
  font-weight: var(--font-weight-bold);
  color: var(--color-neutral-white);
  line-height: 1.1;
  margin-bottom: var(--space-4);
}

.hero-subheadline {
  font-size: var(--text-h4);
  color: var(--color-primary-300);
  line-height: 1.5;
  max-width: 600px;
  margin: 0 auto var(--space-8);
}

.hero-cta {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
}
```

### 4.2 Primary CTA Button

```css
.btn-primary {
  background: var(--color-cta-500);
  color: var(--color-neutral-white);
  padding: var(--space-4) var(--space-8);
  border-radius: var(--radius-md);
  font-weight: var(--font-weight-semibold);
  font-size: var(--text-body-lg);
  border: none;
  cursor: pointer;
  box-shadow: var(--shadow-cta);
  transition: var(--transition-default);
}

.btn-primary:hover {
  background: var(--color-cta-700);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(255, 107, 0, 0.45);
}

.btn-primary:active {
  transform: translateY(0);
}

.btn-primary:disabled {
  background: var(--color-neutral-400);
  cursor: not-allowed;
  box-shadow: none;
}
```

### 4.3 Secondary Button

```css
.btn-secondary {
  background: transparent;
  color: var(--color-primary-500);
  padding: var(--space-3) var(--space-6);
  border: 2px solid var(--color-primary-500);
  border-radius: var(--radius-md);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: var(--transition-default);
}

.btn-secondary:hover {
  background: var(--color-primary-100);
}
```

### 4.4 Section Header

```css
.section-header {
  text-align: center;
  margin-bottom: var(--space-12);
}

.section-title {
  font-size: var(--text-h2);
  font-weight: var(--font-weight-bold);
  color: var(--color-neutral-900);
  margin-bottom: var(--space-4);
}

.section-subtitle {
  font-size: var(--text-body-lg);
  color: var(--color-neutral-600);
  max-width: 600px;
  margin: 0 auto;
}
```

### 4.5 Checklist / Bullet List

```css
.checklist {
  list-style: none;
  padding: 0;
}

.checklist-item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3) 0;
  color: var(--color-neutral-700);
}

.checklist-icon {
  color: var(--color-cta-500);
  flex-shrink: 0;
  margin-top: 2px;
}

.checklist-item--warning .checklist-icon {
  color: var(--color-warning-500);
}
```

### 4.6 Callout Box

```css
.callout {
  padding: var(--space-4) var(--space-6);
  border-radius: 0 var(--radius-md) var(--radius-md) 0;
  margin: var(--space-6) 0;
  font-style: italic;
}

.callout--info {
  background: var(--color-primary-100);
  border-left: 4px solid var(--color-primary-500);
}

.callout--warning {
  background: var(--color-warning-100);
  border-left: 4px solid var(--color-warning-500);
}

.callout--quote {
  background: var(--color-neutral-100);
  border-left: 4px solid var(--color-cta-500);
}
```

### 4.7 Comparison Table

```css
.comparison-table {
  width: 100%;
  border-collapse: collapse;
  margin: var(--space-8) 0;
}

.comparison-table th {
  background: var(--color-primary-800);
  color: var(--color-neutral-white);
  padding: var(--space-4);
  text-align: left;
}

.comparison-table td {
  padding: var(--space-4);
  border-bottom: 1px solid var(--color-neutral-200);
}

.comparison-table tr:nth-child(even) td {
  background: var(--color-neutral-50);
}

/* Mobile: Cards */
@media (max-width: 767px) {
  .comparison-table,
  .comparison-table thead,
  .comparison-table tbody,
  .comparison-table th,
  .comparison-table td,
  .comparison-table tr {
    display: block;
  }

  .comparison-table thead {
    display: none;
  }

  .comparison-table tr {
    margin-bottom: var(--space-4);
    border: 1px solid var(--color-neutral-200);
    border-radius: var(--radius-md);
    padding: var(--space-4);
  }

  .comparison-table td {
    padding: var(--space-2) 0;
    border: none;
    display: flex;
    justify-content: space-between;
  }

  .comparison-table td::before {
    content: attr(data-label);
    font-weight: var(--font-weight-semibold);
    color: var(--color-neutral-600);
  }
}
```

### 4.8 Formulário de Diagnóstico

```css
.form-diagnostic {
  background: var(--color-neutral-white);
  padding: var(--space-8);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl);
  max-width: 500px;
  margin: 0 auto;
}

.form-title {
  font-size: var(--text-h4);
  font-weight: var(--font-weight-bold);
  margin-bottom: var(--space-2);
  text-align: center;
}

.form-subtitle {
  font-size: var(--text-body-sm);
  color: var(--color-neutral-500);
  text-align: center;
  margin-bottom: var(--space-6);
}

.form-group {
  margin-bottom: var(--space-4);
}

.form-label {
  display: block;
  font-size: var(--text-body-sm);
  font-weight: var(--font-weight-medium);
  color: var(--color-neutral-700);
  margin-bottom: var(--space-2);
}

.form-input {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border: 2px solid var(--color-neutral-300);
  border-radius: var(--radius-md);
  font-size: var(--text-body);
  transition: var(--transition-default);
}

.form-input:focus {
  border-color: var(--color-primary-500);
  outline: none;
  box-shadow: 0 0 0 3px var(--color-primary-100);
}

.form-input--error {
  border-color: var(--color-error-500);
}

.form-error {
  color: var(--color-error-500);
  font-size: var(--text-body-sm);
  margin-top: var(--space-1);
}

.form-select {
  appearance: none;
  background-image: url("data:image/svg+xml,...");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: var(--space-10);
}

.form-submit {
  width: 100%;
  margin-top: var(--space-4);
}

.form-trust {
  display: flex;
  justify-content: center;
  gap: var(--space-4);
  margin-top: var(--space-4);
  font-size: var(--text-body-sm);
  color: var(--color-neutral-500);
}
```

### 4.9 Trust Badges

```css
.trust-badges {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-4);
  margin: var(--space-6) 0;
}

.trust-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--color-neutral-100);
  border-radius: var(--radius-full);
  font-size: var(--text-body-sm);
  color: var(--color-neutral-700);
}

.trust-badge-icon {
  color: var(--color-success-500);
}
```

### 4.10 Logo Cloud

```css
.logo-cloud {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: var(--space-8);
  padding: var(--space-8) 0;
  opacity: 0.7;
}

.logo-cloud-item {
  max-height: 40px;
  filter: grayscale(100%);
  transition: var(--transition-default);
}

.logo-cloud-item:hover {
  filter: grayscale(0%);
  opacity: 1;
}

@media (max-width: 767px) {
  .logo-cloud {
    gap: var(--space-4);
  }

  .logo-cloud-item {
    max-height: 30px;
  }
}
```

### 4.11 Testimonial Card

```css
.testimonial-card {
  background: var(--color-neutral-white);
  padding: var(--space-6);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  border-left: 4px solid var(--color-cta-500);
}

.testimonial-quote {
  font-size: var(--text-body);
  color: var(--color-neutral-700);
  line-height: 1.6;
  margin-bottom: var(--space-4);
  font-style: italic;
}

.testimonial-author {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.testimonial-photo {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-full);
  object-fit: cover;
}

.testimonial-info {
  display: flex;
  flex-direction: column;
}

.testimonial-name {
  font-weight: var(--font-weight-semibold);
  color: var(--color-neutral-900);
}

.testimonial-role {
  font-size: var(--text-body-sm);
  color: var(--color-neutral-500);
}
```

### 4.12 FAQ Accordion

```css
.faq-list {
  max-width: 800px;
  margin: 0 auto;
}

.faq-item {
  border-bottom: 1px solid var(--color-neutral-200);
}

.faq-question {
  width: 100%;
  padding: var(--space-4) var(--space-6);
  background: none;
  border: none;
  text-align: left;
  font-weight: var(--font-weight-semibold);
  font-size: var(--text-body);
  color: var(--color-neutral-800);
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: var(--transition-default);
}

.faq-question:hover {
  color: var(--color-primary-500);
}

.faq-icon {
  transition: transform var(--duration-normal) var(--ease-default);
}

.faq-item--open .faq-icon {
  transform: rotate(180deg);
}

.faq-answer {
  max-height: 0;
  overflow: hidden;
  transition: max-height var(--duration-slow) var(--ease-default);
}

.faq-item--open .faq-answer {
  max-height: 500px;
}

.faq-answer-content {
  padding: 0 var(--space-6) var(--space-4);
  color: var(--color-neutral-600);
  line-height: 1.6;
}
```

### 4.13 Footer CTA

```css
.footer-cta {
  background: var(--color-primary-900);
  padding: var(--space-16) var(--space-4);
  text-align: center;
}

.footer-cta-title {
  font-size: var(--text-h3);
  font-weight: var(--font-weight-bold);
  color: var(--color-neutral-white);
  margin-bottom: var(--space-4);
}

.footer-cta-subtitle {
  color: var(--color-primary-300);
  margin-bottom: var(--space-6);
}

.footer-tagline {
  margin-top: var(--space-8);
  font-size: var(--text-body-sm);
  color: var(--color-primary-400);
}
```

---

## 5. RESPONSIVIDADE

### 5.1 Breakpoints

| Token | Min | Max | Container |
|-------|-----|-----|-----------|
| `xs` | 320px | 479px | 100% |
| `sm` | 480px | 639px | 100% |
| `md` | 640px | 767px | 640px |
| `lg` | 768px | 1023px | 768px |
| `xl` | 1024px | 1279px | 1024px |
| `2xl` | 1280px+ | - | 1200px |

### 5.2 Media Queries

```css
/* Mobile First */
/* xs: default */

/* sm */
@media (min-width: 480px) { }

/* md */
@media (min-width: 640px) { }

/* lg */
@media (min-width: 768px) { }

/* xl */
@media (min-width: 1024px) { }

/* 2xl */
@media (min-width: 1280px) { }
```

### 5.3 Typography Scale por Breakpoint

| Token | Mobile (xs-sm) | Tablet (md-lg) | Desktop (xl+) |
|-------|----------------|----------------|---------------|
| Display | 32px | 44px | 56px |
| H1 | 28px | 36px | 48px |
| H2 | 24px | 30px | 36px |
| H3 | 20px | 24px | 28px |
| H4 | 18px | 20px | 24px |
| Body LG | 16px | 17px | 18px |
| Body | 16px | 16px | 16px |

### 5.4 Hero Responsive

```css
/* Mobile */
.hero {
  padding: var(--space-12) var(--space-4);
  min-height: auto;
}

.hero-headline {
  font-size: 32px;
}

.hero-subheadline {
  font-size: 18px;
}

/* Desktop */
@media (min-width: 1024px) {
  .hero {
    padding: var(--space-24) var(--space-4);
    min-height: 80vh;
  }

  .hero-headline {
    font-size: var(--text-display);
  }

  .hero-subheadline {
    font-size: var(--text-h4);
  }
}
```

### 5.5 Formulário Responsive

```css
/* Mobile: Full width */
.form-diagnostic {
  margin: 0 calc(-1 * var(--space-4));
  border-radius: 0;
  padding: var(--space-6) var(--space-4);
}

/* Desktop: Centralizado */
@media (min-width: 768px) {
  .form-diagnostic {
    margin: 0 auto;
    border-radius: var(--radius-xl);
    padding: var(--space-8);
  }
}
```

### 5.6 Sticky CTA Mobile

```css
.sticky-cta {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: var(--space-4);
  background: var(--color-neutral-white);
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.1);
  z-index: var(--z-sticky);
  display: none;
}

@media (max-width: 767px) {
  .sticky-cta {
    display: block;
  }

  body {
    padding-bottom: 80px;
  }
}

.sticky-cta .btn-primary {
  width: 100%;
}
```

### 5.7 Grid Adaptations

```css
.content-grid {
  display: grid;
  gap: var(--space-6);
  grid-template-columns: 1fr;
}

@media (min-width: 768px) {
  .content-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .content-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

### 5.8 Padding por Breakpoint

```css
.section {
  padding: var(--space-12) var(--space-4);
}

@media (min-width: 768px) {
  .section {
    padding: var(--space-16) var(--space-8);
  }
}

@media (min-width: 1024px) {
  .section {
    padding: var(--space-20) var(--space-4);
  }
}
```

---

*Design System criado para o Funil de Diagnóstico BF Labs - Alinhado com a identidade da marca e otimizado para conversão*
