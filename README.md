# Skill UP - LedgerMaster

A gamified accounting learning platform that teaches Australian accounting and bookkeeping through AI-powered conversational tutoring.

## Overview

LedgerMaster transforms accounting education into an engaging skill tree experience. Instead of passive video watching or reading, learners have conversations with an AI tutor that adapts to their real business context and recognizes when they've demonstrated understanding.

### Key Features

- **Skill Tree Progression** - Visual skill tree with tiers, unlockable skills, and boss challenges
- **AI Tutor with Personality** - Socratic teaching method using Claude API, tailored to Australian accounting standards
- **Contextual Learning** - AI uses your actual business details to make examples relevant
- **Natural Mastery Detection** - No boring quizzes; the AI recognizes understanding through conversation
- **Text-to-Speech** - Listen to explanations with selectable voices
- **Progress Persistence** - XP, levels, and completed objectives saved locally
- **Gamification** - XP rewards, level progression, skill points, and celebration animations

## Tech Stack

- **Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand with localStorage persistence
- **Animations**: Framer Motion
- **AI**: Anthropic Claude API (claude-sonnet-4-20250514)
- **Speech**: Web Speech API

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Anthropic API key

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/skill-up.git
cd skill-up/ledgermaster

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
```

Add your Anthropic API key to `.env.local`:

```
ANTHROPIC_API_KEY=your_api_key_here
```

### Running the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
ledgermaster/
├── app/
│   ├── api/chat/          # Claude API endpoint
│   ├── dashboard/         # Main learning interface
│   ├── onboarding/        # User context setup
│   └── page.tsx           # Landing page
├── src/
│   ├── components/
│   │   ├── chat/          # TutorChat modal
│   │   ├── layout/        # Header, Sidebar
│   │   ├── onboarding/    # Step components
│   │   └── skill-tree/    # SkillNode, SkillTree
│   ├── hooks/
│   │   └── useChat.ts     # Chat state management
│   ├── lib/
│   │   ├── constants/     # Skills, levels data
│   │   ├── prompts/       # AI system prompts
│   │   └── utils/         # XP calculations
│   ├── stores/
│   │   ├── progressStore  # XP, objectives, skills
│   │   ├── uiStore        # UI state
│   │   └── userStore      # Onboarding context
│   └── types/             # TypeScript definitions
```

## Learning Content

### Tier 1: Foundations (Levels 1-10)
- Accounting Basics
- The Accounting Equation
- Business Types
- Double Entry
- Journals & Ledgers
- Trial Balance
- Boss: Foundation Test

Content is based on:
- FNS40222 Certificate IV in Accounting and Bookkeeping
- CPA Australia Foundation Exam
- ATO compliance requirements
- Australian Accounting Standards

## How It Works

1. **Onboarding** - User provides their name, role, and optionally business details
2. **Skill Selection** - Click a skill node to start learning
3. **AI Conversation** - The tutor explains concepts using your business context
4. **Demonstrate Understanding** - Apply concepts to your real situation
5. **Mastery Recognition** - AI detects understanding and marks objectives complete
6. **Progress** - Earn XP, level up, unlock new skills

## Configuration

### Voice Selection
Click the "Voice" button in the chat to select your preferred text-to-speech voice. Your selection is saved for future sessions.

### Auto-Speak
Toggle "Auto" to have responses read aloud automatically.

## Future Roadmap

- [ ] Xero integration for real accounting data practice
- [ ] Tier 2-5 content (BAS, Payroll, Financial Statements, etc.)
- [ ] Practice scenarios with simulated transactions
- [ ] Achievement system
- [ ] Leaderboards
- [ ] Mobile app

## License

MIT

## Acknowledgments

- Accounting curriculum based on Australian national standards
- Built with Claude by Anthropic
