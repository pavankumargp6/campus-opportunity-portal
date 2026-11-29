# Campus Opportunity Discovery Portal - Demo Walkthrough

This document provides a step-by-step walkthrough for demonstrating the Campus Opportunity Discovery Portal.

## 🎬 Demo Script (10-15 minutes)

### 1. Landing Page (1 min)
**URL**: `http://localhost:3000`

**Talking Points**:
- "One platform to discover hackathons, coding contests, internships, workshops, scholarships, and technical events"
- "No more scattered WhatsApp groups, LinkedIn posts, or missed deadlines"
- Show hero section with key stats: 50+ sources, 10k+ students, 500+ opportunities/month
- Scroll to feature grid showing 6 opportunity categories
- Show trending opportunities section

**Actions**:
- Click "Get Started Free" → redirects to register
- Click "Browse Opportunities" → goes to browse page

---

### 2. Browse & Search (2 min)
**URL**: `http://localhost:3000/browse`

**Talking Points**:
- "Advanced filtering without leaving the page"
- "Real-time results with pagination"
- "Closing soon filter for urgent deadlines"

**Actions**:
1. **Search**: Type "AI hackathon" → see filtered results
2. **Filter Sidebar** (click Filters button on mobile):
   - Type: Select "Hackathon"
   - Tags: Check "AI/ML" and "Web Dev"
   - Mode: Select "Online"
   - Cost: Select "Free"
   - Closing Soon: Toggle ON
   - Sort: "Deadline (Soonest)"
3. **Clear Filters** button appears when active
4. Click on any opportunity card → opens detail page

---

### 3. Opportunity Detail (2 min)
**URL**: `http://localhost:3000/opportunities/<id>`

**Talking Points**:
- "Complete information in one place"
- "Smart deadline tracking with visual indicators"
- "One-click calendar integration"

**Actions**:
1. View full description, eligibility, prize/stipend
2. See tags, mode, location, organizer
3. **Save Actions** (if logged in):
   - Click "Save" → shows status badge
   - Click status badge → change to "Applied" / "Interested"
   - Click "Remove" → dismiss
4. **Calendar Integration**:
   - Click "Add to Calendar" → shows modal
   - Download .ics file (works with Apple Calendar, Outlook)
   - "Google Calendar" link opens pre-filled event
5. **Share** button copies link
6. **Similar Opportunities** at bottom

---

### 4. Authentication & Onboarding (2 min)
**URL**: `http://localhost:3000/register` → `http://localhost:3000/onboarding`

**Talking Points**:
- "Secure JWT authentication with HTTP-only cookies"
- "Personalized feed starts with simple onboarding"

**Actions**:
1. Register new account: `demo@student.edu` / `DemoPass123!`
2. **Onboarding Flow** (3 steps):
   - **Step 1 - Interests**: Select "AI/ML", "Web Dev", "Competitive Programming"
   - **Step 2 - Profile**: Skill Level "Intermediate", Year "3rd Year", Branch "Computer Science"
   - **Step 3 - Preferences**: Types "Hackathon", "Internship", "Coding Contest"; Modes "Online", "Hybrid"; Locations "Remote", "Bengaluru"
3. Click "Complete Setup" → redirects to For You page

---

### 5. Personalized "For You" Feed (2 min)
**URL**: `http://localhost:3000/for-you`

**Talking Points**:
- "Transparent ranking algorithm: tag overlap + type preference + eligibility + urgency + recency"
- "'Why recommended' explanation on every card"

**Actions**:
1. View ranked feed with "Why recommended" badges
2. Save a few opportunities
3. Click "Load More" for infinite scroll
4. Notice how AI/ML hackathons rank higher
5. Change preferences in Profile → see feed update

---

### 6. Student Dashboard (2 min)
**URL**: `http://localhost:3000/dashboard`

**Talking Points**:
- "Unified tracking across all opportunity statuses"
- "Visual calendar for deadline awareness"

**Actions**:
1. **List View** (default):
   - Tabs: Saved / Applied / Interested / Dismissed
   - Status badges with quick actions
2. **Calendar View** (toggle button):
   - Monthly calendar with deadline indicators
   - Click day → see opportunities due that day
   - Upcoming deadlines list on right
3. Change status from Saved → Applied → see move between tabs
4. Dismiss an item → moves to Dismissed tab

---

### 7. Admin Panel (2 min)
**URL**: `http://localhost:3000/admin` (login as admin)

**Talking Points**:
- "Review queue for auto-ingested content"
- "Source health monitoring"
- "Platform analytics"

**Actions**:
1. **Review Queue** (`/admin`):
   - See pending items from scrapers
   - Click "Approve" / "Reject" with reason
   - Bulk actions available
2. **Sources** (`/admin/sources`):
   - Toggle enabled/disabled
   - See last run status, errors
   - "Run All Sources" button
   - Add new source modal
3. **Analytics** (`/admin/analytics`):
   - Key metrics cards
   - Opportunities by type (bar chart)
   - Top domain tags
   - Recent activity table
   - Export CSV button
4. **Post Opportunity** (`/admin/post`):
   - Full form with live categorization preview
   - Tags as checkboxes
   - Date pickers for deadlines
   - Immediate publication

---

### 8. Ingestion Pipeline Demo (1 min)
**URL**: `http://localhost:3000/admin/sources`

**Actions**:
1. Click "Run All Sources" → triggers ingestion
2. Watch toast notification with results
3. Check Review Queue for new pending items
4. Show deduplication: re-run → no duplicates added

---

### 9. Reminder System (Conceptual)
**Talking Points**:
- "Cron job runs daily at midnight"
- "Sends reminders 7, 3, 1 days before deadlines"
- "Logs to console in dev, integrates with Resend/SMTP in prod"
- "Creates reminders automatically when saving opportunities"

---

## 🧪 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Student | alex@student.edu | Password123! |
| Admin | admin@campus.edu | Password123! |
| Demo Student | demo@student.edu | DemoPass123! |

## 📸 Screenshot Checklist

For documentation, capture these screens:

1. **Landing Page** - Hero + Feature Grid
2. **Browse Page** - Filter sidebar open + results grid
3. **Opportunity Detail** - Full view with calendar modal open
4. **Onboarding Flow** - Step 1 (Interests), Step 2 (Profile), Step 3 (Preferences)
5. **For You Feed** - With "Why recommended" badges visible
6. **Dashboard** - List view tabs + Calendar view
7. **Admin Review Queue** - Pending items with action buttons
8. **Admin Sources** - Source cards with status badges
9. **Admin Analytics** - Charts and metrics
10. **Mobile Views** - Browse, Detail, Dashboard on mobile viewport

## 🎯 Key Demo Talking Points

### For Students
- "One place for everything - no more FOMO"
- "Smart reminders mean zero missed deadlines"
- "Personalized feed saves hours of searching"
- "Calendar integration works with your existing tools"

### For Admins/Clubs
- "Auto-ingestion from 10+ sources reduces manual work"
- "Review queue ensures quality control"
- "Analytics show what students actually engage with"
- "CSV upload for bulk event posting"

### Technical
- "Rule-based categorization works offline, LLM as enhancement"
- "Transparent recommendation algorithm - no black box"
- "Deduplication prevents spam and noise"
- "Modular scraper framework - easy to add new sources"
- "Docker-ready for any cloud provider"

## 🐛 Known Demo Limitations

1. **Email reminders** - Log to console only (configure `RESEND_API_KEY` for real emails)
2. **LLM categorization** - Disabled by default (set `ENABLE_LLM_CLASSIFIER=true` and add API key)
3. **OAuth** - Google/GitHub OAuth not configured (credentials needed)
3. **Real-time scrapers** - Use curated data; live scraping requires Puppeteer/Playwright setup
4. **Production DB** - Uses SQLite; switch to PostgreSQL for production

## 🚀 Next Steps for Production

1. Add PostgreSQL database (Railway, Neon, Supabase)
2. Configure Resend/SendGrid for emails
3. Set up Google/GitHub OAuth credentials
4. Enable LLM categorization with OpenAI/Anthropic key
5. Add rate limiting and WAF
6. Set up monitoring (Sentry, LogRocket)
7. Configure custom domain and SSL
8. Load test with k6 or Artillery

---

*Demo environment: `docker-compose up -d` → `http://localhost:3000`*