# Architecture Documentation: EPIC-LP-SMB-001

## Epic Overview

**Epic ID:** EPIC-LP-SMB-001
**Title:** Landing Page SMB Transformation
**Location:** `BF-OS/BF-Marketing-Projects/Funis-demanda/funil-diagnostico/LP2-FUNIL-DIAGNOSTICO-v2-SMB/`

### Purpose
Document the architectural decisions, component structure, design system, and implementation patterns for the SMB Transformation landing page.

## Component Hierarchy

```
LandingPage.tsx (Main Orchestrator)
│
├── Navbar.tsx (Sticky Navigation)
│   ├── Logo/Branding
│   ├── Navigation Links
│   └── Primary CTA
│
├── HeroSection.tsx
│   ├── Headlines (H1, H2)
│   ├── Tagline Pill
│   ├── Dashboard Component
│   │   ├── Revenue Chart
│   │   ├── Lead Conversion Graph
│   │   └── Efficiency Metrics
│   ├── Social Proof Section
│   │   ├── Trust Badges
│   │   └── Partnerships
│   └── Primary CTA Buttons
│
├── RealitySection.tsx
│   ├── Pain Point Cards
│   │   ├── Operational Bottlenecks
│   │   ├── Linear Growth Limitation
│   │   └── Tech Barrier
│   └── Problem Statement
│
├── TensionSection.tsx
│   ├── Linear Growth Visual
│   ├── Exponential Growth Visual
│   └── Comparison Analysis
│
├── SolutionSection.tsx
│   ├── ROI Stats
│   │   ├── Revenue Growth
│   │   ├── Lead Conversion
│   │   └── Time Savings
│   └── Business Metrics Grid
│       └── Metric Cards (3-4 per row)
│
├── AuthoritySection.tsx
│   ├── Founder Story
│   ├── Credibility Badges
│   ├── Transparent Results
│   └── "What I DON'T do" Section
│
├── FAQSection.tsx
│   ├── FAQ Accordion (3-5 items)
│   │   ├── Implementation
│   │   ├── Results
│   │   ├── Pricing
│   │   └── Technical Requirements
│   └── Question/Answer Pairs
│
├── DiagnosticCTASection.tsx
│   ├── Lead Capture Form
│   │   ├── Name Field
│   │   ├── Email Field
│   │   └── Primary CTA Button
│   └── Success Message
│
├── Footer.tsx
│   ├── Branding
│   ├── Navigation Links
│   ├── Social Links
│   └── Copyright

└── StickyCTA.tsx (Floating Conversion Element)
    ├── Primary CTA Button
    └── Visibility State
```

## Section Flow

### Page Navigation Structure

```
1. Navbar (Sticky) → Always visible
   ↓
2. Hero Section
   - Value Proposition
   - Dashboard Visualization
   - Social Proof
   - Primary CTAs
   ↓
3. Reality Section
   - Pain Points
   - Problem Statement
   ↓
4. Tension Section
   - Linear vs Exponential Growth
   - Problem Escalation
   ↓
5. Solution Section
   - ROI Metrics
   - Business Outcomes
   ↓
6. Authority Section
   - Founder Story
   - Credibility
   - Transparency
   ↓
7. FAQ Section
   - Objection Handling
   - Common Questions
   ↓
8. Diagnostic CTA Section
   - Lead Capture Form
   - Final Conversion Point
   ↓
9. Footer
   - Branding & Links
   - Copyright
   ↓
10. StickyCTA (Floating)
    - Always Visible on Scroll
    - Quick Access to Form
```

## Design System

### Color Palette

#### Primary Colors (Trust Blue)
```javascript
primary-50: '#f0f7ff'    // Lightest
primary-100: '#e0effe'
primary-200: '#b9dffc'
primary-300: '#7cc8f8'
primary-400: '#36b0f2'
primary-500: '#1e3a5f'    // Main primary
primary-600: '#1a3252'
primary-700: '#152a45'
primary-800: '#112238'
primary-900: '#0c1a2b'    // Deepest (main background)
```

#### Accent Colors (Action Blue)
```javascript
accent-50: '#f8fbff'
accent-100: '#eef6ff'
accent-200: '#dbeeff'
accent-300: '#bddfff'
accent-400: '#93c9ff'
accent-500: '#68b2ff'    // Main accent (CTAs)
accent-600: '#4a98e6'
accent-700: '#3579b8'
accent-800: '#2a5f8f'
accent-900: '#20496d'
```

#### Surface Colors (Neutral)
```javascript
surface-50: '#fafafa'    // Main background
surface-100: '#f5f5f5'
surface-200: '#e5e5e5'
surface-300: '#d4d4d4'
surface-400: '#a3a3a3'
surface-500: '#737373'
surface-600: '#525252'
surface-700: '#404040'
surface-800: '#262626'
surface-900: '#171717'
```

### Typography

#### Font Families
```javascript
font-sans: ['Inter', 'sans-serif']           // Body text
font-display: ['Outfit', 'Inter', 'sans-serif']  // Headings
```

#### Font Weights
```javascript
Inter: 300 (light), 400 (regular), 500 (medium), 600 (semibold)
Outfit: 500 (medium), 600 (semibold), 700 (bold), 800 (extra bold)
```

#### Text Colors
```css
Primary Text: surface-900 (#0c1a2b)
Secondary Text: surface-700 (#404040)
Muted Text: surface-500 (#737373)
Body Text: surface-800 (#262626)
```

#### Headings
```css
h1, h2, h3, h4, h5, h6:
  font-family: Outfit
  font-weight: 500, 600, or 700
  letter-spacing: tight
  color: surface-900
```

### Spacing System

```css
/* Standard spacing */
space-xs: 0.5rem (0.5x)
space-sm: 1rem (1x)
space-md: 1.5rem (1.5x)
space-lg: 2rem (2x)
space-xl: 3rem (3x)
space-2xl: 4rem (4x)
space-3xl: 6rem (6x)
```

### Border Radius

```css
radius-sm: 0.375rem (6px)
radius-md: 0.5rem (8px)
radius-lg: 1rem (16px)
radius-xl: 1.5rem (24px)
radius-2xl: 2rem (32px)
radius-full: 9999px
```

### Shadows

```css
/* Soft shadows for depth */
shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05)
shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1)
shadow-lg: 0 10px 15px -3px rgb(0 0 0 / 0.1)
shadow-xl: 0 20px 25px -5px rgb(0 0 0 / 0.1)
shadow-2xl: 0 25px 50px -12px rgb(0 0 0 / 0.25)

/* Accent shadow for CTAs */
shadow-accent: 0 4px 20px rgba(104, 178, 255, 0.3)
shadow-accent-hover: 0 6px 30px rgba(104, 178, 255, 0.4)
```

## Custom CSS Classes

### Glass Effects
```css
.glass-panel
  background: white/80
  backdrop-filter: blur(12px)
  border: 1px solid surface-200
  border-radius: 1.5rem
  box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1)

.glass-card
  background: white/60
  backdrop-filter: blur(8px)
  border: 1px solid surface-200
  border-radius: 1rem
  transition: all 0.3s
  hover: background white/80
  hover: border surface-300
```

### Typography Effects
```css
.text-glow
  text-shadow: 0 0 20px rgba(147, 201, 255, 0.35)
```

### Button Styles
```css
.btn-primary
  padding: 1rem 2rem
  border-radius: 9999px
  background: accent-500
  hover: accent-400
  color: white
  font-weight: bold
  letter-spacing: wide
  transition: all 0.3s
  shadow: accent shadow
  active: scale-0.95

.btn-secondary
  padding: 1rem 2rem
  border-radius: 9999px
  background: white
  border: 1px solid surface-300
  hover: surface-50
  color: surface-700
  font-weight: 600
  transition: all 0.3s
  active: scale-0.95
```

## Animation Patterns

### Framer Motion Animation System

#### Animation Types
1. **Fade-In**: Sections fade in from opacity 0 to 1
2. **Slide-Up**: Elements slide up from translateY 20px to 0
3. **Scale-Up**: Elements scale from 0.95 to 1
4. **Staggered**: Multiple elements animate with delays

#### Common Animation Patterns

**Section Reveal:**
```jsx
const sectionVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" }
  }
}
```

**List Item Stagger:**
```jsx
const itemVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: (i) => ({
    opacity: 1,
    x: 0,
    transition: {
      delay: i * 0.1,
      duration: 0.4,
      ease: "easeOut"
    }
  })
}
```

**Card Hover:**
```jsx
const cardVariants = {
  hover: {
    y: -5,
    boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1)",
    transition: { duration: 0.3 }
  }
}
```

**Dashboard Animation:**
```jsx
// Animated metrics updating
const metricVariants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: (i) => ({
    opacity: 1,
    scale: 1,
    transition: {
      delay: i * 0.2,
      duration: 0.6,
      type: "spring",
      stiffness: 100
    }
  })
}
```

### Scroll Animations

#### Reveal on Scroll
```jsx
const [isVisible, setIsVisible] = useState(false)

useEffect(() => {
  const observer = new IntersectionObserver(
    ([entry]) => setIsVisible(entry.isIntersecting),
    { threshold: 0.1 }
  )
  if (ref.current) observer.observe(ref.current)
  return () => observer.disconnect()
}, [ref])

return (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    animate={isVisible ? { opacity: 1, y: 0 } : {}}
    transition={{ duration: 0.6 }}
  >
    {children}
  </motion.div>
)
```

## State Management

### Component State

#### Sticky Navbar
```jsx
const [isScrolled, setIsScrolled] = useState(false)

useEffect(() => {
  const handleScroll = () => {
    setIsScrolled(window.scrollY > 50)
  }
  window.addEventListener('scroll', handleScroll)
  return () => window.removeEventListener('scroll', handleScroll)
}, [])

return (
  <nav className={isScrolled ? 'scrolled' : ''}>
    {/* Navbar content */}
  </nav>
)
```

#### Sticky CTA
```jsx
const [isVisible, setIsVisible] = useState(false)

useEffect(() => {
  const observer = new IntersectionObserver(
    ([entry]) => setIsVisible(!entry.isIntersecting),
    { threshold: 0.5 }
  )
  const ctaRef = ref.current
  if (ctaRef) observer.observe(ctaRef)
  return () => {
    if (ctaRef) observer.unobserve(ctaRef)
  }
}, [])

return (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={isVisible ? { opacity: 1, y: 0 } : {}}
    transition={{ duration: 0.4 }}
  >
    <StickyCTA />
  </motion.div>
)
```

#### FAQ Accordion
```jsx
const [openIndex, setOpenIndex] = useState<number | null>(null)

const toggleAccordion = (index: number) => {
  setOpenIndex(openIndex === index ? null : index)
}
```

#### Form State
```jsx
const [formData, setFormData] = useState({
  name: '',
  email: '',
  phone: ''
})

const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const { name, value } = e.target
  setFormData(prev => ({ ...prev, [name]: value }))
}

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  // Form submission logic
}
```

## Component Architecture

### Reusable Components

#### GlassCard.tsx
```tsx
interface GlassCardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
}

const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  hover = true
}) => {
  return (
    <div
      className={cn(
        'glass-card',
        hover && 'hover:shadow-lg hover:scale-105',
        className
      )}
    >
      {children}
    </div>
  )
}
```

**Props:**
- `children`: Card content
- `className`: Additional Tailwind classes
- `hover`: Enable hover effects (default: true)

#### Button.tsx
```tsx
type ButtonVariant = 'primary' | 'secondary'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: 'sm' | 'md' | 'lg'
  icon?: React.ReactNode
  loading?: boolean
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  children,
  className = '',
  ...props
}) => {
  return (
    <button
      className={cn(
        'btn-base',
        `btn-${variant}`,
        `btn-${size}`,
        loading && 'btn-loading',
        className
      )}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && <Spinner />}
      {icon && <span className="mr-2">{icon}</span>}
      {children}
    </button>
  )
}
```

**Props:**
- `variant`: 'primary' or 'secondary'
- `size`: 'sm', 'md', or 'lg'
- `icon`: Icon element (optional)
- `loading`: Loading state (optional)
- Standard button attributes

## Responsive Design

### Breakpoints

```css
/* Tailwind breakpoints */
sm: 640px   /* Mobile landscape */
md: 768px   /* Tablet portrait */
lg: 1024px  /* Tablet landscape */
xl: 1280px  /* Desktop */
2xl: 1536px /* Large desktop */
```

### Mobile-First Approach

**Stack on Mobile (< md):**
- Section content stacks vertically
- Reduced padding
- Larger touch targets (44px minimum)

**Two-Column on Tablet (md - lg):**
- Side-by-side layouts
- Balanced spacing
- Medium touch targets

**Multi-Column on Desktop (xl+):**
- Grid layouts
- Wider sections
- Dense information

### Responsive Patterns

#### Dashboard Responsive
```jsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {metrics.map((metric, i) => (
    <MetricCard key={i} metric={metric} />
  ))}
</div>
```

#### FAQ Responsive
```jsx
<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
  <FAQItem question={faq[0]} answer={answer[0]} />
  <FAQItem question={faq[1]} answer={answer[1]} />
</div>
```

## Accessibility

### Contrast Requirements
- Primary text on background: minimum 4.5:1 ratio
- Large text on background: minimum 3:1 ratio
- Accent colors used for CTAs, not decorative

### Semantic HTML
```jsx
<header> → Navigation
<nav> → Navigation links
<section> → Page sections
<h1> → Main heading
<h2> → Section headings
<footer> → Footer content
<form> → Form elements
<button> → Interactive elements
```

### Focus Management
- Visible focus indicators
- Keyboard navigation support
- ARIA labels where needed

### Screen Reader Support
- Proper heading hierarchy
- Alt text for images
- ARIA labels for interactive elements
- Skip navigation link

## Performance Optimization

### Code Splitting
```jsx
// Lazy load heavy components
const StickyCTA = lazy(() => import('./StickyCTA'))
const FAQSection = lazy(() => import('./FAQSection'))
```

### Image Optimization
- Use WebP format
- Responsive image sizes
- Lazy loading for below-fold images

### Animation Performance
- Use transforms and opacity (GPU accelerated)
- Avoid layout changes in animations
- Limit concurrent animations
- Use `will-change` sparingly

### Bundle Size
- Tree-shaking unused code
- Tree-shake icons
- Use `import { X } from 'lucide-react'` instead of entire library

## Browser Support

### Minimum Versions
- Chrome/Edge: Last 2 versions
- Firefox: Last 2 versions
- Safari: Last 2 versions
- Mobile browsers: iOS Safari, Chrome Mobile

### Features Used
- CSS Grid
- CSS Variables
- Backdrop Filter
- Flexbox
- ES6+ JavaScript

## Testing Strategy

### Component Testing
- Unit tests for individual components
- Props validation
- Edge case handling

### Integration Testing
- Section composition
- State interactions
- Form handling

### Visual Testing
- Responsive design verification
- Color contrast checks
- Animation smoothness

### Manual Testing Checklist
- [ ] Mobile (iPhone, Android)
- [ ] Tablet (iPad, Android)
- [ ] Desktop (Chrome, Firefox, Safari)
- [ ] All animations work smoothly
- [ ] Forms validate correctly
- [ ] CTA buttons are clickable
- [ ] Navigation works as expected
- [ ] Sticky elements position correctly
- [ ] Contrast ratios are accessible

## Documentation Reference

- **Implementation Details:** `IMPLEMENTATION.md` - Story-by-story implementation notes
- **Project Overview:** `README.md` - Quick start and project structure
- **Story Files:**
  - `STORY-LP-SMB-001.1.story.md` - Content Strategy
  - `STORY-LP-SMB-001.2.story.md` - Visual Design
  - `STORY-LP-SMB-001.3.story.md` - Component Redesign
  - `STORY-LP-SMB-001.4.story.md` - Implementation

---

**Document Version:** 1.0
**Last Updated:** 2026-02-22
**Author:** Architecture Documentation for Epic-LP-SMB-001
