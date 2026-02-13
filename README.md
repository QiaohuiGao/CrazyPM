# CrazyPM

**AI Product Manager for Technical Founders**

CrazyPM is an AI-powered product management toolkit that helps technical founders make better product decisions. Generate PRDs, analyze user feedback, conduct research planning, and build product roadmaps — all powered by AI with region-aware intelligence for both Chinese and North American markets.

## Features

- **PRD Generator** — Describe your product idea and get a complete Product Requirements Document with user personas, feature prioritization, success criteria, and strategic narrative
- **Feedback Analyzer** — Paste raw user feedback from any source (interviews, surveys, app stores, social media) and get structured analysis with sentiment breakdown, key themes, and prioritized action items
- **User Research Planner** — Generate comprehensive user research plans with interview guides, survey frameworks, and analysis methodologies
- **Roadmap Generator** — Create product roadmaps with phased planning, milestone definitions, and dependency mapping
- **Region/Language Support** — Full bilingual support (Chinese / English) with market-aware AI outputs tailored to China or North America

## Tech Stack

### Backend
- **FastAPI** — async Python web framework
- **Anthropic Claude API** — AI-powered content generation
- **SQLAlchemy + aiosqlite** — async database with SQLite
- **JWT Authentication** — secure user auth with jose

### Frontend
- **Next.js 16** — React framework with App Router
- **React 19** — UI library
- **Tailwind CSS 4** — utility-first styling
- **Zustand** — lightweight state management
- **Axios** — HTTP client with interceptors

## Project Structure

```
crazypm/
├── backend/
│   ├── app/
│   │   ├── ai/               # AI generation modules
│   │   │   ├── llm.py                # LLM client setup
│   │   │   ├── prd_generator.py      # PRD generation
│   │   │   ├── feedback_analyzer.py  # Feedback analysis
│   │   │   ├── user_research.py      # Research planning
│   │   │   ├── roadmap_generator.py  # Roadmap generation
│   │   │   └── region_config.py      # Region-aware prompts
│   │   ├── api/               # API route handlers
│   │   ├── core/              # Config, database, security
│   │   ├── models/            # SQLAlchemy models
│   │   ├── schemas/           # Pydantic schemas
│   │   ├── services/          # Business logic
│   │   └── main.py            # FastAPI app entry
│   └── pyproject.toml
├── frontend/
│   ├── src/
│   │   ├── app/               # Next.js pages (App Router)
│   │   ├── components/        # Shared UI components
│   │   ├── hooks/             # Custom React hooks
│   │   ├── lib/               # API client, i18n dictionaries
│   │   └── store/             # Zustand stores
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- Anthropic API key

### Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -e .

# Configure environment
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# Run the server
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:3000`.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and get JWT token |
| GET | `/api/auth/me` | Get current user info |
| POST | `/api/prd/generate` | Generate a PRD |
| POST | `/api/feedback/analyze` | Analyze user feedback |
| POST | `/api/research/generate` | Generate research plan |
| POST | `/api/roadmap/generate` | Generate product roadmap |

All AI endpoints accept an `X-Region` header (`cn` or `na`) for localized output.

## Region Support

CrazyPM supports two regions with a single toggle in the UI:

| Region | Language | Market Context |
|--------|----------|----------------|
| `cn` | Chinese (Simplified) | China — WeChat, Alipay, Xiaohongshu, Douyin, Taobao ecosystem |
| `na` | English | North America — US & Canada market dynamics |

The region setting affects both the UI language and AI-generated content (language + market-specific insights).

## License

MIT
