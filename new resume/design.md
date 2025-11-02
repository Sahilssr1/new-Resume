# Resume Builder - Design Style Guide

## Design Philosophy

### Visual Language
**Professional SaaS Aesthetic**: Clean, modern interface that conveys trust and efficiency. The design prioritizes functionality while maintaining visual appeal through subtle sophistication.

**Minimalist Foundation**: Following the research insights, the design embraces "less is more" philosophy with generous white space, clear typography, and purposeful use of color.

**User-Centric Design**: Every element serves a functional purpose, with intuitive navigation and clear visual hierarchy that guides users through the resume creation process.

### Color Palette
**Primary Colors** (Professional & Trustworthy):
- **Deep Navy**: #1e3a8a (Primary brand color, trust, stability)
- **Charcoal Gray**: #374151 (Secondary text, professional tone)
- **Pure White**: #ffffff (Background, clean canvas)
- **Light Gray**: #f8fafc (Subtle backgrounds, sections)

**Accent Colors** (Subtle & Sophisticated):
- **Forest Green**: #059669 (Success states, positive actions)
- **Warm Blue**: #3b82f6 (Links, interactive elements)
- **Soft Orange**: #ea580c (CTA buttons, highlights)
- **Muted Purple**: #7c3aed (Premium features, AI tools)

**Professional Resume Colors** (Based on research):
- **Classic Blue**: #0d8fcd (Template options)
- **Dark Gray**: #212529 (Text, headers)
- **Sage Green**: #9ca3af (Subtle accents)
- **Maroon**: #7f1d1d (Executive templates)

### Typography
**Primary Font**: Inter (Clean, modern sans-serif)
- Headers: Inter Bold (600-700 weight)
- Body text: Inter Regular (400 weight)
- UI elements: Inter Medium (500 weight)

**Secondary Font**: Crimson Pro (Elegant serif for premium templates)
- Used for: Executive resume templates
- Combinations: Pair with Inter for modern-classic feel

**Font Hierarchy**:
- H1: 2.5rem (40px) - Main titles
- H2: 2rem (32px) - Section headers
- H3: 1.5rem (24px) - Subsections
- Body: 1rem (16px) - Standard text
- Small: 0.875rem (14px) - UI labels, captions

## Visual Effects & Animation

### Core Libraries Integration
**Anime.js**: Smooth micro-interactions and state transitions
- Button hover effects
- Panel slide animations
- Loading states
- Form validation feedback

**ECharts.js**: Data visualization for resume analytics
- Skills proficiency charts
- Experience timeline visualization
- Template usage statistics
- Export format preferences

**Splitting.js**: Advanced text animations
- Typewriter effect for AI-generated content
- Character-by-character reveal animations
- Text emphasis effects for headings

**Typed.js**: Dynamic text effects
- AI summary generation animation
- Template description reveals
- Interactive tutorial text

**Splide.js**: Template carousel and galleries
- Template selection carousel
- Color theme previews
- Feature showcase sliders

### Background Effects
**Subtle Geometric Patterns**: Using CSS and light JavaScript
- Minimal dot grid patterns in background
- Subtle diagonal line overlays
- Soft gradient mesh effects
- Clean geometric shapes as decorative elements

**Interactive Elements**:
- Hover states with gentle scale transforms
- Color transitions on template selection
- Smooth panel resizing animations
- Micro-feedback on user actions

### Header & Navigation Effects
**Clean Navigation Bar**:
- Subtle shadow on scroll
- Smooth color transitions
- Active state indicators
- Responsive hamburger menu with smooth transitions

**Logo Animation**:
- Subtle pulse effect on hover
- Color cycling through brand colors
- Smooth scaling on interaction

### Panel Interactions
**Left Panel (Editor)**:
- Smooth accordion animations for sections
- Gentle highlight effects on focus
- Subtle loading states for AI features
- Form field validation animations

**Center Panel (Preview)**:
- Real-time update animations
- Smooth zoom controls
- Page transition effects
- Template change transitions

**Right Panel (Templates)**:
- Hover preview animations
- Template selection feedback
- Color theme transitions
- Smooth filtering animations

## Layout & Structure

### Three-Panel Design
**Desktop Layout** (1200px+):
- Left Panel: 25% width (Editor)
- Center Panel: 50% width (Preview)
- Right Panel: 25% width (Templates)

**Tablet Layout** (768px-1199px):
- Stacked panels with tab navigation
- Editor/Preview toggle
- Collapsible template panel

**Mobile Layout** (< 768px):
- Single panel view with bottom navigation
- Swipe gestures between panels
- Full-screen preview mode

### Grid System
**12-Column Grid**: Flexible layout system
- Consistent spacing: 1rem (16px) base unit
- Responsive breakpoints: 640px, 768px, 1024px, 1280px
- Container max-width: 1400px
- Gutters: 1.5rem (24px) on desktop, 1rem (16px) on mobile

### Spacing & Rhythm
**Vertical Rhythm**: 1.5rem (24px) base line height
**Component Spacing**:
- Section margins: 2rem (32px)
- Element padding: 1rem (16px)
- Button padding: 0.75rem 1.5rem (12px 24px)
- Card padding: 1.5rem (24px)

## Component Design

### Buttons
**Primary Button**: Deep navy background, white text, subtle shadow
**Secondary Button**: White background, navy border, navy text
**Accent Button**: Forest green background, white text
**Ghost Button**: Transparent background, colored border and text

### Cards
**Template Cards**: Clean white background, subtle shadow, hover lift effect
**Feature Cards**: Light gray background, rounded corners, icon + text
**Section Cards**: White background, border, collapsible header

### Forms
**Input Fields**: Clean borders, focus states with brand color
**Rich Text Editor**: Toolbar with clear iconography, smooth formatting
**File Upload**: Drag-and-drop area with visual feedback

### Icons
**Style**: Outline icons from Heroicons or Lucide
**Size**: 16px, 20px, 24px standard sizes
**Color**: Inherits text color or uses accent colors

## Accessibility & Usability

### Color Contrast
- Minimum 4.5:1 contrast ratio for all text
- Dark text on light backgrounds
- Light text on dark elements
- Clear focus indicators

### Interactive States
- Hover: Subtle scale and color changes
- Focus: Clear outline indicators
- Active: Pressed state feedback
- Loading: Spinner animations

### Responsive Behavior
- Touch-friendly button sizes (44px minimum)
- Readable text sizes on all devices
- Accessible navigation patterns
- Keyboard navigation support

This design system creates a professional, trustworthy, and highly functional resume builder that users will feel confident using for their career advancement.