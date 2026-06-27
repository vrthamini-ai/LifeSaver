import React, { useState, useEffect } from "react";
import { Task, Habit, ScheduleBlock, CalendarEvent, Message } from "./types";
import { initAuth, googleSignIn, logout } from "./utils/auth";
import { fetchGoogleCalendarEvents } from "./utils/calendar";
import TaskBoard from "./components/TaskBoard";
import SmartSchedule from "./components/SmartSchedule";
import RescueMode from "./components/RescueMode";
import HabitTracker from "./components/HabitTracker";
import LifeSaverCoach from "./components/LifeSaverCoach";
import { User } from "firebase/auth";
import {
  Sparkles,
  CheckSquare,
  Clock,
  Calendar,
  AlertOctagon,
  Award,
  HeartHandshake,
  LogOut,
  Menu,
  X,
  RefreshCw,
  Trophy,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<"dashboard" | "tasks" | "schedule" | "rescue" | "habits" | "coach">("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core Data States
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [scheduleBlocks, setScheduleBlocks] = useState<ScheduleBlock[]>([]);
  const [coachMessages, setCoachMessages] = useState<Message[]>([]);

  // Calendar & Auth States
  const [googleUser, setGoogleUser] = useState<any | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // UI state
  const [isPrioritizing, setIsPrioritizing] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Helper date function for streaks
  function getOffsetDateStr(offset: number) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
  }

  // Live clock synchronization
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Handle User Data Synchronization from custom key partitions
  useEffect(() => {
    if (isAuthLoading) return;
    
    setIsDataLoaded(false);

    if (googleUser) {
      const suffix = googleUser.uid === "judge_demo_user" ? "judge" : "real_" + googleUser.uid;
      
      // Tasks
      const savedTasks = localStorage.getItem(`lifesaver_tasks_${suffix}`);
      if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
      } else {
        setTasks(googleUser.uid === "judge_demo_user" ? getDemoTasks() : []);
      }

      // Habits
      const savedHabits = localStorage.getItem(`lifesaver_habits_${suffix}`);
      if (savedHabits) {
        setHabits(JSON.parse(savedHabits));
      } else {
        setHabits(googleUser.uid === "judge_demo_user" ? getDemoHabits() : []);
      }

      // Schedule
      const savedSchedule = localStorage.getItem(`lifesaver_schedule_${suffix}`);
      if (savedSchedule) {
        setScheduleBlocks(JSON.parse(savedSchedule));
      } else {
        setScheduleBlocks(googleUser.uid === "judge_demo_user" ? getDemoScheduleBlocks() : []);
      }

      // Chat
      const savedChat = localStorage.getItem(`lifesaver_chat_${suffix}`);
      if (savedChat) {
        setCoachMessages(JSON.parse(savedChat));
      } else {
        setCoachMessages(googleUser.uid === "judge_demo_user" ? getDemoCoachMessages() : [
          {
            id: "welcome",
            role: "coach",
            content: "Hi there! I am **LifeSaver AI**, your autonomous productivity companion. My mission is to help you planning, prioritizing, and beating procrastination before any of your deadlines slip. Add your tasks in the **Priorities** panel, and I'll analyze their true urgency and schedule them around your meetings!",
            timestamp: new Date().toISOString(),
          }
        ]);
      }

      // Calendar events
      if (googleUser.uid === "judge_demo_user") {
        setCalendarEvents(getDemoCalendarEvents());
      } else {
        fetchGoogleCalendarEvents(accessToken).then(setCalendarEvents);
      }
    } else {
      setTasks([]);
      setHabits([]);
      setScheduleBlocks([]);
      setCoachMessages([]);
      setCalendarEvents([]);
    }

    setIsDataLoaded(true);
  }, [googleUser, accessToken, isAuthLoading]);

  // Save changes to custom partitions on any edits
  useEffect(() => {
    if (!isDataLoaded || !googleUser) return;
    const suffix = googleUser.uid === "judge_demo_user" ? "judge" : "real_" + googleUser.uid;
    localStorage.setItem(`lifesaver_tasks_${suffix}`, JSON.stringify(tasks));
  }, [tasks, googleUser, isDataLoaded]);

  useEffect(() => {
    if (!isDataLoaded || !googleUser) return;
    const suffix = googleUser.uid === "judge_demo_user" ? "judge" : "real_" + googleUser.uid;
    localStorage.setItem(`lifesaver_habits_${suffix}`, JSON.stringify(habits));
  }, [habits, googleUser, isDataLoaded]);

  useEffect(() => {
    if (!isDataLoaded || !googleUser) return;
    const suffix = googleUser.uid === "judge_demo_user" ? "judge" : "real_" + googleUser.uid;
    localStorage.setItem(`lifesaver_schedule_${suffix}`, JSON.stringify(scheduleBlocks));
  }, [scheduleBlocks, googleUser, isDataLoaded]);

  useEffect(() => {
    if (!isDataLoaded || !googleUser) return;
    const suffix = googleUser.uid === "judge_demo_user" ? "judge" : "real_" + googleUser.uid;
    localStorage.setItem(`lifesaver_chat_${suffix}`, JSON.stringify(coachMessages));
  }, [coachMessages, googleUser, isDataLoaded]);

  // Handle Google Auth and persistent Judge Session state changes
  useEffect(() => {
    const isJudgeSession = localStorage.getItem("lifesaver_session_judge") === "true";
    if (isJudgeSession) {
      const demoUser = {
        displayName: "Hackathon Judge",
        email: "judge@hackathon.org",
        photoURL: "",
        uid: "judge_demo_user",
      };
      setGoogleUser(demoUser);
      setAccessToken("judge_mock_token");
      setIsAuthLoading(false);
      return;
    }

    const unsubscribe = initAuth(
      async (user, token) => {
        setGoogleUser(user);
        setAccessToken(token || null);
        setIsAuthLoading(false);
      },
      () => {
        setGoogleUser(null);
        setAccessToken(null);
        setIsAuthLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  // Manual Trigger to handle google Sign In
  const handleGoogleSignIn = async () => {
    try {
      const result = await googleSignIn();
      if (result) {
        localStorage.removeItem("lifesaver_session_judge");
        setGoogleUser(result.user);
        setAccessToken(result.accessToken);
      }
    } catch (err) {
      console.error("Sign-in failed:", err);
    }
  };

  // Manual Trigger to handle Hackathon Judge Demo Sign In
  const handleJudgeSignIn = () => {
    const demoUser = {
      displayName: "Hackathon Judge",
      email: "judge@hackathon.org",
      photoURL: "",
      uid: "judge_demo_user",
    };
    localStorage.setItem("lifesaver_session_judge", "true");
    setGoogleUser(demoUser);
    setAccessToken("judge_mock_token");
  };

  const handleLogout = async () => {
    localStorage.removeItem("lifesaver_session_judge");
    try {
      await logout();
    } catch (err) {
      console.error("Sign-out error:", err);
    }
    setGoogleUser(null);
    setAccessToken(null);
    setCalendarEvents([]);
  };

  // 1. Run AI Priority Agent
  const handlePrioritizeTasks = async () => {
    const activeTasks = tasks.filter((t) => !t.completed);
    if (activeTasks.length === 0) return;

    setIsPrioritizing(true);
    try {
      const response = await fetch("/api/ai/prioritize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tasks: activeTasks }),
      });

      if (!response.ok) {
        throw new Error("Prioritization request failed");
      }

      const data = await response.json();
      if (data.success && Array.isArray(data.tasks)) {
        // Map priority outputs back to our master tasks state
        const updated = tasks.map((orig) => {
          const matched = data.tasks.find((t: any) => t.id === orig.id);
          if (matched) {
            return {
              ...orig,
              urgency: matched.urgency,
              importance: matched.importance,
              quadrant: matched.quadrant,
              rationale: matched.rationale,
            };
          }
          return orig;
        });
        setTasks(updated);

        // Add a friendly notification in the coach chat
        const notifyMsg: Message = {
          id: "sys_priority_" + Date.now(),
          role: "coach",
          content: "🎯 I have analyzed your task list! I categorized them into the **Eisenhower quadrants** and wrote tailored recommendations on how to handle them. Check out the **Priorities** board!",
          timestamp: new Date().toISOString(),
        };
        setCoachMessages((prev) => [...prev, notifyMsg]);
      }
    } catch (error) {
      console.error(error);
      alert("AI Task analysis failed. Please verify your GEMINI_API_KEY.");
    } finally {
      setIsPrioritizing(false);
    }
  };

  // 2. Run Smart Scheduler Agent
  const handleGenerateSchedule = async (workingHours: { start: string; end: string }) => {
    const activeTasks = tasks.filter((t) => !t.completed);
    if (activeTasks.length === 0) return;

    setIsScheduling(true);
    try {
      const response = await fetch("/api/ai/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: activeTasks,
          calendarEvents,
          workingHours,
          currentTime: currentTime.toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error("Scheduling request failed");
      }

      const data = await response.json();
      if (data.success && Array.isArray(data.schedule)) {
        setScheduleBlocks(data.schedule);

        // Notify chat
        const notifyMsg: Message = {
          id: "sys_schedule_" + Date.now(),
          role: "coach",
          content: `📅 **Timetable Generated!** I built an optimized daily agenda. ${
            data.coachingTip ? '"' + data.coachingTip + '"' : ""
          } Take a look at the **AI Timetable** tab!`,
          timestamp: new Date().toISOString(),
        };
        setCoachMessages((prev) => [...prev, notifyMsg]);
      }
    } catch (e) {
      console.error(e);
      alert("Failed to compile optimized schedule.");
    } finally {
      setIsScheduling(false);
    }
  };

  // Navigation Links definition
  const navigationTabs: Array<{
    id: "dashboard" | "tasks" | "schedule" | "rescue" | "habits" | "coach";
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }> = [
    { id: "dashboard", label: "Dashboard", icon: <Trophy className="w-5 h-5" /> },
    { id: "tasks", label: "Priorities", icon: <CheckSquare className="w-5 h-5" /> },
    { id: "schedule", label: "AI Timetable", icon: <Calendar className="w-5 h-5" /> },
    { id: "rescue", label: "Rescue Mode", icon: <AlertOctagon className="w-5 h-5" />, badge: "Fire" },
    { id: "habits", label: "Streaks", icon: <Award className="w-5 h-5" /> },
    { id: "coach", label: "AI Coach", icon: <HeartHandshake className="w-5 h-5" /> },
  ];

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center font-sans text-ink">
        <div className="text-center space-y-4">
          <RefreshCw className="w-8 h-8 text-bronze animate-spin mx-auto" />
          <p className="text-xs font-bold tracking-wider uppercase text-ink/60">Initializing LifeSaver AI...</p>
        </div>
      </div>
    );
  }

  if (!googleUser) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-6 font-sans text-ink">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="max-w-md w-full bg-white border border-editorial-border rounded-lg p-8 md:p-10 shadow-sm text-center space-y-8"
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-full bg-bronze-light border border-editorial-border flex items-center justify-center mx-auto text-bronze">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <h1 className="text-3xl font-serif font-bold italic tracking-tight text-ink">LifeSaver AI</h1>
            <p className="text-[10px] font-bold text-bronze uppercase tracking-widest">Intelligent Deadline Safeguard</p>
          </div>

          <div className="space-y-4 font-serif text-xs md:text-sm text-ink/70 leading-relaxed italic border-y border-editorial-border py-4">
            <p>
              "Connect your Google Account to automatically coordinate high-focus work sessions around your actual live meeting calendar events, habit streaks, and atomic tasks."
            </p>
          </div>

          <div className="pt-2 space-y-3">
            <button
              onClick={handleGoogleSignIn}
              className="w-full py-3.5 bg-ink hover:bg-bronze text-cream text-[10px] md:text-xs font-sans uppercase tracking-wider font-bold rounded-lg shadow-sm transition-all flex items-center justify-center gap-3 cursor-pointer"
            >
              <svg className="w-4 h-4 fill-current text-cream shrink-0" viewBox="0 0 24 24">
                <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.866-3.577-7.866-8s3.536-8 7.866-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C18.155 2.502 15.427 1.5 12.24 1.5c-5.79 0-10.5 4.71-10.5 10.5s4.71 10.5 10.5 10.5c6.05 0 10.07-4.243 10.07-10.25 0-.69-.074-1.21-.164-1.728l-9.906-.002z" />
              </svg>
              Sign In with Google
            </button>

            <button
              onClick={handleJudgeSignIn}
              className="w-full py-3.5 bg-paper hover:bg-bronze-light border border-editorial-border hover:border-bronze text-ink text-[10px] md:text-xs font-sans uppercase tracking-wider font-bold rounded-lg shadow-sm transition-all flex items-center justify-center gap-3 cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-bronze shrink-0 animate-bounce" />
              Hackathon Judge Demo Login
            </button>
          </div>

          <div className="text-[9px] text-ink/40 font-mono uppercase tracking-wider">
            Secure Authentication via Google OAuth or Sandbox Demo
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream flex flex-col font-sans text-ink">
      {/* Universal Desktop Sidebar & Mobile Sticky Header layout */}

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-editorial-border px-4 py-3 md:hidden flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-bronze animate-pulse" />
          <h1 className="text-base font-serif font-bold italic tracking-tight text-ink">LifeSaver AI</h1>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Dynamic Sync state indicator */}
          <div className="flex items-center gap-1.5 bg-paper border border-editorial-border px-2 py-1 rounded-md text-[10px] font-semibold text-ink/70">
            <span className={`w-1.5 h-1.5 rounded-full ${googleUser ? "bg-emerald-600 animate-ping" : "bg-amber-500"}`}></span>
            <span>{googleUser ? "Synced" : "Offline"}</span>
          </div>

          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-1.5 hover:bg-paper rounded-lg border border-editorial-border text-ink/80"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Layout wrapper */}
      <div className="flex-1 flex relative">
        {/* Desktop Sidebar Navigation */}
        <aside className="hidden md:flex flex-col w-64 bg-white border-r border-editorial-border p-5 shrink-0 justify-between">
          <div className="space-y-6">
            <div className="flex items-center gap-2 px-2">
              <Sparkles className="w-5 h-5 text-bronze animate-pulse" />
              <h1 className="text-xl font-serif font-bold italic tracking-tight text-ink">LifeSaver AI</h1>
            </div>

            {/* Live Clock Margin Display */}
            <div className="bg-paper border border-editorial-border rounded-lg p-3 flex items-center gap-3 text-ink/80">
              <Clock className="w-5 h-5 text-bronze shrink-0" />
              <div className="min-w-0">
                <p className="text-[9px] uppercase tracking-wider text-ink/50 font-bold">Local Time</p>
                <p className="text-sm font-mono font-bold tracking-tight">
                  {currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                </p>
              </div>
            </div>

            {/* Sync Badge */}
            <div className="px-1">
              <div className="flex items-center gap-2 bg-paper border border-editorial-border rounded-lg p-2 text-[11px]">
                <span className={`w-2 h-2 rounded-full ${googleUser ? "bg-emerald-600" : "bg-amber-500"}`}></span>
                <span className="font-semibold text-ink/70 leading-tight">
                  {googleUser ? "Google Calendar Active" : "Standalone Buffer Mode"}
                </span>
              </div>
            </div>

            {/* Navigation Options */}
            <nav className="space-y-1 pt-1">
              {navigationTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                      isActive
                        ? "bg-paper text-ink border border-editorial-border font-bold shadow-sm"
                        : "text-ink/60 hover:bg-paper hover:text-ink"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={isActive ? "text-bronze" : "text-ink/30"}>{tab.icon}</span>
                      <span className="font-sans uppercase tracking-wider text-[10px]">{tab.label}</span>
                    </div>
                    {tab.badge && (
                      <span className="px-1.5 py-0.5 bg-red-50 border border-red-200 text-red-600 text-[9px] font-bold rounded">
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Secure Google Authentication Status / Controls */}
          <div className="border-t border-editorial-border pt-4 space-y-3">
            {isAuthLoading ? (
              <div className="text-center py-2">
                <span className="w-4 h-4 border-2 border-ink/30 border-t-transparent rounded-full animate-spin inline-block"></span>
              </div>
            ) : googleUser ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2.5 px-1 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-bronze-light border border-editorial-border text-bronze font-serif font-bold text-xs flex items-center justify-center shrink-0 uppercase">
                    {googleUser.displayName?.slice(0, 2) || "U"}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink truncate">{googleUser.displayName || "Google User"}</p>
                    <p className="text-[10px] text-ink/40 truncate">{googleUser.email}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full py-2 bg-paper hover:bg-red-50 hover:text-red-700 hover:border-red-200 border border-editorial-border text-[11px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer text-ink/60"
                >
                  <LogOut className="w-3.5 h-3.5" /> Disconnect Calendar
                </button>
              </div>
            ) : (
              <button
                onClick={handleGoogleSignIn}
                className="w-full py-2.5 bg-ink hover:bg-bronze text-cream text-[11px] font-sans uppercase tracking-wider font-bold rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5 text-cream shrink-0" /> Sync Google Calendar
              </button>
            )}
          </div>
        </aside>

        {/* Mobile Navigation Drawer Backdrop & Drawer Panel */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.4 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-black z-40 md:hidden"
              />

              {/* Drawer */}
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed inset-y-0 left-0 w-72 bg-white border-r border-editorial-border z-50 p-6 flex flex-col justify-between md:hidden"
              >
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-bronze animate-pulse" />
                      <h2 className="text-base font-serif font-bold italic tracking-tight text-ink">LifeSaver AI Navigation</h2>
                    </div>
                    <button
                      onClick={() => setMobileMenuOpen(false)}
                      className="p-1 text-ink/40 hover:text-ink/80"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Mobile Clock */}
                  <div className="bg-paper border border-editorial-border rounded-lg p-3 flex items-center gap-3 text-ink/80">
                    <Clock className="w-5 h-5 text-bronze" />
                    <div className="min-w-0">
                      <p className="text-[9px] uppercase tracking-wider text-ink/50 font-bold">Local Time</p>
                      <p className="text-sm font-mono font-bold">
                        {currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                      </p>
                    </div>
                  </div>

                  {/* Navigation Tabs List */}
                  <nav className="space-y-1">
                    {navigationTabs.map((tab) => {
                      const isActive = activeTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => {
                            setActiveTab(tab.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                            isActive
                              ? "bg-paper text-ink border border-editorial-border font-bold shadow-sm"
                              : "text-ink/60 hover:bg-paper hover:text-ink"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className={isActive ? "text-bronze" : "text-ink/30"}>{tab.icon}</span>
                            <span className="font-sans uppercase tracking-wider text-[10px]">{tab.label}</span>
                          </div>
                          {tab.badge && (
                            <span className="px-1.5 py-0.5 bg-red-50 border border-red-200 text-red-600 text-[9px] font-bold rounded">
                              {tab.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </nav>
                </div>

                {/* Google Auth Status for Drawer */}
                <div className="border-t border-editorial-border pt-4 space-y-3">
                  {googleUser ? (
                    <div className="space-y-2">
                      <p className="text-[10px] text-ink/40 font-bold uppercase tracking-wider">Connected Account:</p>
                      <p className="text-xs font-semibold text-ink truncate">{googleUser.email}</p>
                      <button
                        onClick={() => {
                          handleLogout();
                          setMobileMenuOpen(false);
                        }}
                        className="w-full py-2 bg-paper text-ink/60 hover:text-red-600 text-xs font-semibold rounded-lg border border-editorial-border transition-colors cursor-pointer"
                      >
                        Disconnect Calendar
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        handleGoogleSignIn();
                        setMobileMenuOpen(false);
                      }}
                      className="w-full py-2.5 bg-ink text-cream text-xs font-sans uppercase tracking-wider font-bold rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      Connect Google Calendar
                    </button>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Primary Main Content Stage */}
        <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 md:py-8 space-y-8 pb-24 md:pb-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
            >
              {/* Dashboard Tab */}
              {activeTab === "dashboard" && (
                <div className="space-y-8" id="dashboard-view">
                  {/* Hero Intro */}
                  <div className="bg-white border border-editorial-border rounded-lg p-6 md:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="space-y-2">
                      <h2 className="text-2xl font-serif font-semibold tracking-tight text-ink md:text-3xl">
                        Intelligent Deadline Safeguard
                      </h2>
                      <p className="text-sm text-ink/70 max-w-xl font-medium leading-relaxed">
                        Welcome to your AI planning environment. We combine your actual calendar schedules, atomic routines, and custom tasks to proactively organize focus hours and protect your schedule.
                      </p>
                    </div>
                    {/* Synchronize indicator */}
                    <div className="bg-paper border border-editorial-border rounded-lg p-4 flex items-center gap-3 shrink-0">
                      <Clock className="w-5 h-5 text-bronze shrink-0" />
                      <div>
                        <p className="text-[9px] text-ink/40 font-bold uppercase tracking-wider">Status Sync</p>
                        <p className="text-xs font-bold text-ink">
                          {googleUser ? "Live Google Calendar" : "Standalone Storage"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Summary Metric Counters */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm space-y-2">
                      <p className="text-[10px] text-ink/40 font-bold uppercase tracking-wider">Active Tasks</p>
                      <p className="text-3xl font-serif font-bold text-bronze">
                        {tasks.filter((t) => !t.completed).length}
                      </p>
                      <p className="text-xs text-ink/50">Tasks left to complete</p>
                    </div>

                    <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm space-y-2">
                      <p className="text-[10px] text-ink/40 font-bold uppercase tracking-wider">Streaks</p>
                      <p className="text-3xl font-serif font-bold text-bronze">
                        {habits.reduce((acc, curr) => acc + curr.streak, 0)} Days
                      </p>
                      <p className="text-xs text-ink/50">Total continuous days</p>
                    </div>

                    <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm space-y-2">
                      <p className="text-[10px] text-ink/40 font-bold uppercase tracking-wider">AI Timetable Blocks</p>
                      <p className="text-3xl font-serif font-bold text-bronze">{scheduleBlocks.length}</p>
                      <p className="text-xs text-ink/50">Active timetable blocks</p>
                    </div>

                    <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm space-y-2">
                      <p className="text-[10px] text-ink/40 font-bold uppercase tracking-wider">Google Meetings</p>
                      <p className="text-3xl font-serif font-bold text-bronze">{calendarEvents.length}</p>
                      <p className="text-xs text-ink/50">Conflict sources protected</p>
                    </div>
                  </div>

                  {/* Next Deadline alert banner */}
                  {tasks.filter((t) => !t.completed).length > 0 && (
                    <div className="bg-[#FFFDF9] border border-editorial-border rounded-lg p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div className="flex gap-3 items-start">
                        <AlertOctagon className="w-5 h-5 text-bronze shrink-0 mt-0.5" />
                        <div>
                          <p className="text-[10px] font-bold text-bronze uppercase tracking-wider">Proactive Context Alert</p>
                          <p className="text-sm text-ink/80 leading-relaxed font-serif italic font-medium">
                            "You have '{tasks.filter((t) => !t.completed)[0].title}' approaching soon! Use Rescue Mode if you are running out of time."
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setActiveTab("rescue")}
                        className="px-4 py-2 bg-ink hover:bg-bronze text-cream text-xs font-sans uppercase tracking-wider font-bold rounded-lg transition-colors cursor-pointer shrink-0"
                      >
                        Enter Rescue Mode
                      </button>
                    </div>
                  )}

                  {/* Mini Timetable snapshot */}
                  <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between border-b border-editorial-border pb-3">
                      <h3 className="font-serif font-semibold text-ink text-sm">Timetable Snapshot</h3>
                      <button
                        onClick={() => setActiveTab("schedule")}
                        className="text-bronze text-xs font-bold hover:underline"
                      >
                        View Full Schedule
                      </button>
                    </div>

                    {scheduleBlocks.length === 0 ? (
                      <p className="text-xs text-ink/40 italic py-4 text-center">
                        No active schedule compiled. Go to the "AI Timetable" tab to build one!
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {scheduleBlocks.slice(0, 3).map((block, idx) => (
                          <div key={idx} className="flex justify-between items-center bg-paper border border-editorial-border p-3 rounded-lg text-xs">
                            <div className="flex items-center gap-2">
                              <span className={`w-2 h-2 rounded-full ${block.type === 'focus' ? 'bg-bronze' : 'bg-emerald-600'}`}></span>
                              <span className="font-semibold text-ink">{block.title}</span>
                            </div>
                            <span className="font-mono text-ink/40">
                              {new Date(block.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Taskboard view */}
              {activeTab === "tasks" && (
                <TaskBoard
                  tasks={tasks}
                  onTasksChange={setTasks}
                  onPrioritize={handlePrioritizeTasks}
                  isPrioritizing={isPrioritizing}
                />
              )}

              {/* Smart Scheduler view */}
              {activeTab === "schedule" && (
                <SmartSchedule
                  tasks={tasks}
                  calendarEvents={calendarEvents}
                  scheduleBlocks={scheduleBlocks}
                  onScheduleBlocksChange={setScheduleBlocks}
                  onGenerateSchedule={handleGenerateSchedule}
                  isGenerating={isScheduling}
                  googleUser={googleUser}
                  onGoogleSignIn={handleGoogleSignIn}
                />
              )}

              {/* Rescue Mode view */}
              {activeTab === "rescue" && <RescueMode tasks={tasks} onTasksChange={setTasks} />}

              {/* Habits view */}
              {activeTab === "habits" && <HabitTracker habits={habits} onHabitsChange={setHabits} />}

              {/* Coach view */}
              {activeTab === "coach" && (
                <LifeSaverCoach
                  messages={coachMessages}
                  onMessagesChange={setCoachMessages}
                  tasks={tasks}
                  habits={habits}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Floating Bottom Navigation Tab Bar for Mobile viewports */}
      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-editorial-border py-1.5 md:hidden flex items-center justify-around z-30 shadow-lg px-2">
        {navigationTabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="relative flex flex-col items-center justify-center py-1.5 min-h-[44px] flex-1 text-ink/60 cursor-pointer"
            >
              {/* Animated active background bubble slider effect */}
              {isActive && (
                <motion.span
                  layoutId="bottom_bubble_active"
                  className="absolute inset-0 bg-bronze-light border-t-2 border-bronze rounded-lg -z-10"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <span className={`transition-colors duration-150 ${isActive ? "text-bronze" : "text-ink/30"}`}>
                {tab.icon}
              </span>
              <span className={`text-[9px] font-semibold mt-1 transition-colors uppercase tracking-wider ${isActive ? "text-ink font-bold" : "text-ink/40"}`}>
                {tab.label}
              </span>
              {tab.badge && !isActive && (
                <span className="absolute top-1 right-2 w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

// ==========================================
// HACKATHON EVALUATOR DEMO DATA GENERATORS
// ==========================================

function getDemoTasks(): Task[] {
  return [
    {
      id: "demo-1",
      title: "Review LifeSaver AI Core MVP Demo",
      description: "Verify Eisenhower Task Matrix, AI Timetable, and emergency Rescue Mode functions with the AI companion.",
      deadline: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString().slice(0, 16),
      estimatedMinutes: 45,
      difficulty: "Medium",
      urgency: "High",
      importance: "High",
      quadrant: "Q1",
      rationale: "This is your primary hackathon evaluation target. Due within hours of entering the app. Highly critical!",
      completed: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: "demo-2",
      title: "Sync with Hackathon Organizers",
      description: "Submit repository links, deploy files, and check final checklist rules.",
      deadline: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString().slice(0, 16),
      estimatedMinutes: 15,
      difficulty: "Easy",
      urgency: "High",
      importance: "Medium",
      quadrant: "Q3",
      rationale: "Urgent check-in. It takes less than 10 minutes. Complete this early to maintain confidence.",
      completed: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: "demo-3",
      title: "Draft Pitch Deck & Product Spec",
      description: "Outline the core problems (cognitive load, multitasking friction) and LifeSaver's AI solution.",
      deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
      estimatedMinutes: 120,
      difficulty: "Hard",
      urgency: "Low",
      importance: "High",
      quadrant: "Q2",
      rationale: "High strategic value. Best completed during dedicated focus intervals when meetings are clear.",
      completed: false,
      createdAt: new Date().toISOString(),
    }
  ];
}

function getDemoHabits(): Habit[] {
  const yesterdayStr = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const dayBeforeStr = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const threeDaysAgoStr = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  return [
    { 
      id: "dh-1", 
      name: "One Focus Sprint First Thing", 
      frequency: "Daily", 
      streak: 3, 
      history: [yesterdayStr, dayBeforeStr, threeDaysAgoStr], 
      lastCompleted: yesterdayStr 
    },
    { 
      id: "dh-2", 
      name: "Clear Procrastination Blocks", 
      frequency: "Daily", 
      streak: 1, 
      history: [yesterdayStr], 
      lastCompleted: yesterdayStr 
    },
    { 
      id: "dh-3", 
      name: "Hourly 10m Micro-Rest Stretch", 
      frequency: "Daily", 
      streak: 0, 
      history: [], 
      lastCompleted: null 
    }
  ];
}

function getDemoScheduleBlocks(): ScheduleBlock[] {
  return [
    {
      title: "⚡ Tactical Deep Work Sprint",
      description: "Review LifeSaver AI Core MVP Demo. Keep mobile in drawer. No email checks. Direct visual review.",
      durationMinutes: 45,
      startTime: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
      endTime: new Date(Date.now() + 55 * 60 * 1000).toISOString(),
      type: "focus",
      taskId: "demo-1",
    },
    {
      title: "☕ Buffer Rest Interval",
      description: "Take a real mental break. Stand up, stretch, look away from monitors.",
      durationMinutes: 15,
      startTime: new Date(Date.now() + 55 * 60 * 1000).toISOString(),
      endTime: new Date(Date.now() + 70 * 60 * 1000).toISOString(),
      type: "buffer",
      taskId: null,
    },
    {
      title: "🔥 Demo Q&A Session with Judges",
      description: "External live event synced from Google Calendar.",
      durationMinutes: 30,
      startTime: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
      endTime: new Date(Date.now() + 120 * 60 * 1000).toISOString(),
      type: "calendar_event",
      taskId: null,
    }
  ];
}

function getDemoCoachMessages(): Message[] {
  return [
    {
      id: "welcome",
      role: "coach",
      content: "Hi there! I am **LifeSaver AI**, your autonomous productivity companion. My mission is to help you planning, prioritizing, and beating procrastination before any of your deadlines slip. Add your tasks in the **Priorities** panel, and I'll analyze their true urgency and schedule them around your meetings!",
      timestamp: new Date().toISOString(),
    },
    {
      id: "demo-coach-1",
      role: "coach",
      content: "👋 Welcome, **Hackathon Judge!** I have loaded a fully coordinated workspace featuring simulated high-urgency hackathon deadlines, habit streaks, and active schedule blocks.\n\nHere is how you can test my core autonomous capabilities:\n\n1. **Task Priorities**: Toggle or complete tasks, or add new items on the *Priorities* tab, then click **Generate AI Priorities** to run the Gemini analysis.\n2. **AI Timetable**: Click **Generate AI Timetable** on the *AI Timetable* tab to run our dual-agent scheduling engine that slots work blocks around live calendar events.\n3. **Rescue Mode**: If you are in a pinch, go to *Rescue Mode*, select your critical target, and let our agent design a fast-track course to completion with custom milestones!",
      timestamp: new Date().toISOString(),
    }
  ];
}

function getDemoCalendarEvents(): CalendarEvent[] {
  return [
    {
      id: "cal-demo-1",
      title: "🔥 Demo Q&A Session with Judges",
      startTime: new Date(Date.now() + 1.5 * 60 * 60 * 1000).toISOString(),
      endTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "cal-demo-2",
      title: "💻 Hackathon Submission Window Closes",
      startTime: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
      endTime: new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString(),
    }
  ];
}
