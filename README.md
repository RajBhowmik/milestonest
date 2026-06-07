# MilestoNest

**Milestone-aware photo book platform for NICU and medically complex families.**

MilestoNest replaces broken generic milestone prompts with corrected-age, condition-specific timelines — so parents finally finish the book they've been meaning to make.

## Features

- **Corrected-Age Milestone Template Engine** — Automatically adjusts milestone timelines based on birth date, due date, and medical conditions
- **Sub-60-Second AI Photo Curation Pipeline** — AI-powered photo selection using Anthropic Claude
- **Pre-Structured Three-Chapter Medical Journey Layout** — NICU Journey → Growth & Milestones → Looking Forward
- **Private Share Link for Care Team and Family** — Secure, expiring share links with role-based access
- **One-Click Annual Update and Reorder Flow** — Create new yearly editions with one click

## Tech Stack

- **Backend:** Node.js, Express, Prisma ORM, PostgreSQL
- **Frontend:** React, Vite, Tailwind CSS
- **AI:** Anthropic Claude (claude-sonnet-4-6)
- **Infrastructure:** Docker, Docker Compose

## Quick Start — One Command

1. Copy the environment file and set your secrets:

    cp .env.example .env

2. Start everything:

    docker compose up --build

3. Open http://localhost:3001 in your browser.

## Environment Variables

| Variable | Description | Required |
|---|---|---|
| POSTGRES_USER | PostgreSQL username | Yes |
| POSTGRES_PASSWORD | PostgreSQL password | Yes |
| POSTGRES_DB | PostgreSQL database name | Yes |
| JWT_SECRET | JWT signing secret (32+ chars) | Yes |
| ANTHROPIC_API_KEY | Anthropic API key for AI features | No (graceful fallback) |
| NODE_ENV | Environment (production/development) | Yes |

## Architecture

### Data Model

- **User** — Account with email/password auth
- **Child** — Child profile with birth date, due date, NICU days, medical conditions
- **Milestone** — Corrected-age milestones organized in 3 chapters
- **Photo** — Photos with AI scoring and tagging
- **Book** — Photo books with versioning for annual updates
- **BookPage** — Individual pages with layout templates
- **ShareLink** — Expiring, revocable share links

### Three-Chapter Structure

1. **NICU Journey** — First breath, kangaroo care, homecoming
2. **Growth & Milestones** — Corrected-age developmental milestones
3. **Looking Forward** — Celebrations, adventures, family connections

## License