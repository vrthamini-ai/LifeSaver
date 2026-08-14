# 🛟 LifeSaver AI

> An AI-powered productivity assistant that helps users prioritize tasks, create smart schedules, manage habits, and recover from approaching deadlines.

## ✨ Features

- 🧠 AI-powered task prioritization
- 🗓️ Smart schedule generation
- 🚨 Rescue Mode for urgent deadlines
- 🤖 AI productivity coach
- 🎯 Daily goals
- 🔥 Habit tracking
- 📅 Google Calendar integration
- 🔐 Google/Firebase authentication
- 💾 User-specific local storage
- 🔄 AI fallback when the Gemini API is unavailable
- 📱 Responsive modern UI

## 🧠 AI Task Prioritization

LifeSaver AI analyzes tasks and organizes them using the Eisenhower Matrix:

- **Q1:** Urgent & Important
- **Q2:** Important & Not Urgent
- **Q3:** Urgent & Not Important
- **Q4:** Not Urgent & Not Important

The system considers factors such as deadline, estimated duration, difficulty, and task status.

## 🗓️ Smart Schedule

The scheduler creates practical focus sessions around existing calendar events.

It considers:

- Task priority
- Estimated duration
- Deadlines
- Current time
- Existing Google Calendar events
- Focus sessions
- Break periods

## 🚨 Rescue Mode

Rescue Mode helps when a deadline is getting close.

It generates:

- Short milestones
- Work sessions
- Estimated durations
- Priority actions
- Work that can be skipped or reduced
- A fast completion strategy

The goal is to help the user finish the most important work instead of becoming overwhelmed.

## 🤖 AI Productivity Coach

The LifeSaver Coach provides assistance with:

- Procrastination
- Productivity
- Focus
- Planning
- Time management
- Deadline pressure
- Daily routines

If the Gemini API is unavailable, the application can use local fallback logic for important productivity features.

## 🛠️ Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide React
- Motion

### Backend

- Node.js
- Express
- TypeScript
- TSX
- esbuild

### AI

- Google Gemini API
- `@google/genai`
- Local fallback logic

### Authentication

- Firebase Authentication
- Google Sign-In

### Integrations

- Google Calendar API

### Storage

- Browser LocalStorage

## 📁 Project Structure

```text
LifeSaverAI-main/
├── assets/
├── src/
│   ├── components/
│   │   ├── Dashboard.tsx
│   │   ├── GoogleAuthButton.tsx
│   │   ├── HabitTracker.tsx
│   │   ├── LifeSaverCoach.tsx
│   │   ├── RescueMode.tsx
│   │   ├── SmartSchedule.tsx
│   │   └── TaskBoard.tsx
│   ├── utils/
│   │   ├── auth.ts
│   │   └── dateUtils.ts
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── types.ts
├── .env.example
├── .gitignore
├── firebase-applet-config.json
├── index.html
├── metadata.json
├── package.json
├── server.ts
├── tsconfig.json
└── vite.config.ts
```

## ⚙️ Requirements

- Node.js 18+
- npm
- Google Gemini API key
- Firebase project
- Google OAuth configuration for Calendar integration

## 🚀 Installation

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd LifeSaverAI-main
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` or `.env.local` file:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_API_KEY_2=your_backup_gemini_api_key
APP_URL=http://localhost:3000
```

Only add `GEMINI_API_KEY_2` if you want a secondary Gemini key.

### 4. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## 📜 Available Commands

### Development

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

### Start Production Server

```bash
npm start
```

### Type Check

```bash
npm run lint
```

### Clean Build

```bash
npm run clean
```

## 🔌 API

The Express backend provides AI-related endpoints such as:

```text
GET  /api/health
POST /api/prioritize
POST /api/schedule
POST /api/rescue
POST /api/chat
```

### Health Check

```http
GET /api/health
```

Checks the availability of the application and AI configuration.

### Task Prioritization

```http
POST /api/prioritize
```

Analyzes tasks and returns priority recommendations.

### Smart Scheduling

```http
POST /api/schedule
```

Generates a schedule using tasks and calendar events.

### Rescue Mode

```http
POST /api/rescue
```

Creates an emergency plan for an approaching deadline.

### AI Coach

```http
POST /api/chat
```

Provides conversational productivity assistance.

## 🔄 AI Fallback

LifeSaver AI is designed to continue providing core functionality even when the Gemini API is unavailable.

Fallback behavior can be used when:

- The API key is missing
- The API is temporarily unavailable
- The API quota is exceeded
- A request is rate limited

The fallback system uses local task and deadline analysis to provide useful recommendations.

## 💾 Data Storage

Productivity data is stored locally in the browser.

Typical data includes:

- Tasks
- Daily goals
- Habits
- Schedules
- Rescue plans

User-specific storage keys help keep data separated between authenticated users.

## 🔐 Security

Never commit API keys or other secrets to GitHub.

Keep files such as these out of version control:

```text
.env
.env.local
```

Use environment variables for sensitive configuration.

## 🎯 Problem Statement

People often struggle with procrastination, poor prioritization, unrealistic schedules, missed deadlines, and inconsistent habits.

Traditional to-do applications mainly store tasks. LifeSaver AI focuses on helping users decide:

- What should I do first?
- When should I do it?
- How can I fit it around my existing commitments?
- What should I do if I am running out of time?

## 💡 Solution

LifeSaver AI acts as an intelligent productivity companion.

Instead of simply telling the user what tasks exist, it helps transform tasks into actionable plans.

```text
Tasks
  ↓
AI Analysis
  ↓
Priority
  ↓
Smart Schedule
  ↓
Focus Sessions
  ↓
Progress Tracking
```

When a deadline becomes critical:

```text
Approaching Deadline
        ↓
   Rescue Mode
        ↓
   Task Breakdown
        ↓
  Priority Actions
        ↓
 Fast Completion Plan
```

## 🔮 Future Improvements

- Cloud database synchronization
- Mobile application
- Push notifications
- Automatic deadline reminders
- Advanced AI agents
- Productivity analytics
- Weekly and monthly reports
- Voice-based AI coaching
- Calendar event creation
- Gmail integration
- Long-term AI memory
- Personalized productivity recommendations

## 🤝 Contributing

1. Fork the repository.
2. Create a feature branch:

```bash
git checkout -b feature/new-feature
```

3. Make your changes.
4. Commit:

```bash
git commit -m "Add new feature"
```

5. Push:

```bash
git push origin feature/new-feature
```

6. Open a Pull Request.

## 📄 License

This project is intended for educational, experimental, and hackathon purposes.

## 👨‍💻 Author

**Vishnu Kumar**

Built with ❤️ using React, TypeScript, Express, Firebase, Google Gemini, and modern AI technologies.

---

### 🛟 LifeSaver AI

**Don't just manage your tasks. Let AI help you save your time.**
