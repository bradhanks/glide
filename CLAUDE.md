# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 15 marketing site template called "Salient" (Tailwind Plus). It uses React 19, Tailwind CSS 4, and TypeScript.

## Commands

```bash
pnpm install      # Install dependencies
pnpm run dev      # Start development server (localhost:3000)
pnpm run build    # Production build
pnpm run start    # Start production server
pnpm run lint     # Run ESLint
```

## Architecture

**App Router Structure** (`src/app/`):
- `layout.tsx` - Root layout with Inter/Lexend fonts, global styles
- `page.tsx` - Landing page composing section components
- `(auth)/` - Route group for login/register pages

**Components** (`src/components/`):
Marketing section components (Hero, PrimaryFeatures, SecondaryFeatures, Pricing, Testimonials, Faqs, CallToAction) plus shared UI (Button, Header, Footer, Container, Fields, Logo, NavLink, SlimLayout).

**Styling** (`src/styles/tailwind.css`):
Tailwind CSS 4 config using `@theme` directive for custom typography scale and design tokens. Uses `--font-inter` (sans) and `--font-lexend` (display) CSS variables.

**Path Alias**: `@/*` maps to `./src/*`
