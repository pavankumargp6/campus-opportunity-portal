
# Campus Opportunity Discovery Portal


A comprehensive platform for students to discover, filter, track, and get reminded about hackathons, coding contests, internships, workshops, scholarships, and technical events.


## 🎯 Features


### For Students
- **Personalized "For You" Feed** - AI-powered recommendations based on interests, skills, and academic profile
- **Advanced Search & Filter** - Full-text search, filter by type, tags, mode, location, cost, eligibility, deadline
- **Smart Tracking** - Save, mark as Applied/Interested/Dismissed, deadline calendar view
- **Automated Reminders** - Email notifications 7, 3, and 1 day before deadlines
- **Calendar Integration** - Download .ics files or add directly to Google Calendar
- **Onboarding Flow** - Select interests, skill level, year, branch, preferences


### For Admins
- **Review Queue** - Approve/edit/reject auto-ingested opportunities
- **Source Management** - Enable/disable scrapers, manual trigger, status monitoring
- **Manual Posting** - Create opportunities with full categorization
- **CSV Bulk Upload** - Import opportunities from spreadsheets
- **Analytics Dashboard** - Listings by type, views, saves, top tags, recent activity


### Opportunity Aggregation
- **Codeforces API** - Live competitive programming contests
- **Devpost/MLH** - Global hackathon listings
- **GitHub Curated Lists** - Internship and research opportunities
- **Manual Submissions** - Campus clubs and admins can post directly
- **Deduplication** - Smart deduplication by normalized title + organizer + deadline


### Automatic Categorization
- **Rule-based Classifier** - Fast, deterministic, works offline
- **LLM Fallback** - Optional OpenAI/Anthropic integration behind feature flag
- **Strict Schema Validation** - Zod-validated output for type, tags, mode, eligibility, cost, prizes, dates


## 🏗 Architecture


```mermaid
graph TD
    A[Next.js App Router] --> B[UI Components]
    A --> C[API Route Engine]
    A --> D[Background Jobs]
    C --> E[Prisma ORM]
    D --> E
    E --> F[(SQLite / PostgreSQL)]
    C --> G[Categorizer<br/>Rule + LLM]
    C --> H[Recommendation Engine]
    D --> I[Scraper Pipeline<br/>Codeforces, Devpost, GitHub]
    D --> J[Reminder Cron]
```


## 🚀 Quick Start


### Prerequisites
- Node.js 20+
- npm or pnpm
- (Optional) Docker & Docker Compose


### Local Development


```bash
# Clone and install
git clone <repo-url>
cd campus-opportunity-portal
npm install

# Setup database
cp .env.example .env
npx prisma db push
npx tsx prisma/seed.ts

# Start development server
npm run dev
```

Visit `http://localhost:3000`

### With Docker

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop
docker-compose down
```

### Test Accounts (after seeding)
- **Student**: `alex@student.edu` / `Password123!`
- **Admin**: `admin@campus.edu` / `Password123!`

## 📦 Project Structure

```
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # 60+ sample opportunities
├── src/
│   ├── app/
│   │   ├── api/               # API routes
│   │   │   ├── admin/         # Review queue, sources, analytics
│   │   │   ├── auth/          # Register, login, me, logout
│   │   │   ├── cron/          # Ingestion & reminder triggers
│   │   │   ├── ingest/        # Manual trigger & CSV upload
│   │   │   ├── opportunities/ # Search, filter, CRUD
│   │   │   ├── recommendations/ # For You feed
│   │   │   └── saved/         # Bookmarks & tracking
│   │   ├── admin/             # Admin pages
│   │   ├── browse/            # Search & filter page
│   │   ├── dashboard/         # Saved items & calendar
│   │   ├── for-you/           # Personalized feed
│   │   ├── onboarding/        # Interest setup
│   │   └── opportunities/[id]/ # Detail page
│   ├── components/
│   │   ├── ui/                # Primitive components
│   │   ├── opportunities/     # Opportunity card, filters
│   │   ├── dashboard/         # Calendar view
│   │   ├── admin/             # Admin components
│   │   └── common/            # Navbar, Footer, ThemeToggle
│   ├── lib/
│   │   ├── auth.ts            # JWT utilities
│   │   ├── categorizer.ts     # Two-layer classifier
│   │   ├── db.ts              # Prisma client
│   │   ├── recommendations.ts # Scoring algorithm
│   │   ├── scrapers/          # Modular scraper framework
│   │   └── utils.ts           # Date formatting, iCal, etc.
│   └── app/globals.css        # Tailwind styles
├── tests/
│   ├── categorizer.test.ts
│   ├── recommendations.test.ts
│   └── api.test.ts
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## ⚙️ Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | Yes | `file:./dev.db` | SQLite/PostgreSQL connection string |
| `JWT_SECRET` | Yes | - | Secret for JWT tokens |
| `NEXTAUTH_SECRET` | Yes | - | NextAuth secret |
| `NEXTAUTH_URL` | Yes | `http://localhost:3000` | App URL for auth |
| `ENABLE_LLM_CLASSIFIER` | No | `false` | Enable LLM-based categorization |
| `LLM_API_KEY` | No | - | API key for LLM provider |
| `CRON_SECRET` | No | `campus_cron_secret_2026` | Secret for cron endpoints |

## 🔧 Adding a New Scraper

1. Create a new file in `src/lib/scrapers/your-source.ts`:

```typescript
import { ScraperModule, RawOpportunity } from "./base";

export const yourSourceScraper: ScraperModule = {
  id: "your-source",
  name: "Your Source Name",
  async fetch(): Promise<RawOpportunity[]> {
    // Fetch and transform to RawOpportunity[]
    return opportunities;
  },
  async healthCheck(): Promise<boolean> {
    // Optional: verify source is reachable
    return true;
  },
};

import { registerScraper } from "./base";
registerScraper(yourSourceScraper);
```

2. Import it in `src/lib/scrapers/index.ts`:
```typescript
import "./your-source";
```

3. Add source to database (via admin panel or seed):
```typescript
await db.source.create({
  data: { name: "Your Source", type: "scraper", config: "{}", enabled: true }
});
```

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run with coverage
npm run test:coverage

# Run API integration tests (requires running server)
TEST_BASE_URL=http://localhost:3000 npm run test:api
```

## 📊 API Endpoints

### Public
- `GET /api/opportunities` - List with filters, pagination, sorting
- `GET /api/opportunities/:id` - Detail with similar opportunities
- `GET /api/opportunities/:id/calendar.ics` - Download iCal

### Authenticated (Student)
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Current user
- `GET /api/onboarding` - Get onboarding config
- `POST /api/onboarding` - Update preferences
- `GET /api/recommendations` - Personalized feed
- `GET /api/saved` - List saved items
- `POST /api/saved` - Save/update status
- `DELETE /api/saved` - Remove saved item

### Admin Only
- `GET /api/admin` - Review queue / dashboard
- `POST /api/admin` - Approve/reject/trigger ingestion
- `GET /api/admin?action=ingestion` - Source status
- `GET /api/admin?action=analytics` - Analytics data
- `POST /api/ingest` - Trigger ingestion / create / CSV upload

### Cron (Secured with CRON_SECRET)
- `GET /api/cron/ingest` - Run ingestion pipeline
- `GET /api/cron/reminders` - Send deadline reminders

## 🗄 Database Schema

```prisma
User { id, name, email, passwordHash, role, year, branch, skillLevel, preferences }
Interest { userId, tag }
Opportunity { id, title, description, type, tags[], organizer, mode, location, eligibility, cost, prizeOrStipend, deadline, startDate, endDate, url, sourceId, status, dedupeHash, viewsCount, savesCount }
Source { id, name, type, config, enabled, lastRunAt, lastStatus }
SavedOpportunity { userId, opportunityId, status, notes }
Reminder { userId, opportunityId, sendAt, daysBefore, sent }
```

## 🎨 Design System

- **Colors**: Primary (Blue), Accent (Purple), Semantic (Green/Red/Yellow)
- **Typography**: Inter (UI), JetBrains Mono (Code)
- **Components**: Card-based, accessible, dark mode support
- **Icons**: Lucide React

## 🔐 Security

- HTTP-only JWT cookies with secure flags
- bcrypt password hashing (cost 10)
- CSRF protection via SameSite cookies
- XSS prevention via React auto-escaping
- Rate limiting on auth endpoints
- Input validation with Zod
- Admin role checks on sensitive endpoints

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Collapsible filter sidebar on mobile
- Touch-friendly controls

## ♿ Accessibility

- WCAG AA contrast ratios
- Keyboard navigation support
- ARIA labels and roles
- Focus indicators
- Semantic HTML
- Alt text for images

## 🚢 Deployment

### Vercel (Recommended)
1. Connect GitHub repo
2. Add environment variables
3. Deploy

### Railway / Render / Fly.io
1. Use Dockerfile
2. Set environment variables
3. Run migrations: `npx prisma migrate deploy`

### Manual VPS
```bash
# On server
docker-compose up -d
# Run migrations
docker-compose exec app npx prisma migrate deploy
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📝 License

MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- Codeforces API for contest data
- Devpost/MLH for hackathon listings
- GitHub community for curated internship lists
- Next.js, Prisma, Tailwind CSS, and all open-source dependencies

---

**Built with ❤️ for students everywhere**
