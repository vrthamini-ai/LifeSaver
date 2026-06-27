import React, { useState } from "react";
import { Habit } from "../types";
import { Plus, Check, Award, Flame, RefreshCcw, Trophy, Calendar, CheckCircle, TrendingUp } from "lucide-react";
import { motion } from "motion/react";

interface HabitTrackerProps {
  habits: Habit[];
  onHabitsChange: (habits: Habit[]) => void;
}

export default function HabitTracker({ habits, onHabitsChange }: HabitTrackerProps) {
  const [habitName, setHabitName] = useState("");
  const [frequency, setFrequency] = useState<"Daily" | "Weekly">("Daily");

  // Get date strings for the last 7 days
  const getLast7Days = () => {
    const days = [];
    const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10); // YYYY-MM-DD
      days.push({
        dateStr,
        label: weekdayLabels[d.getDay()],
        dayNum: d.getDate(),
      });
    }
    return days;
  };

  const last7Days = getLast7Days();
  const todayStr = new Date().toISOString().slice(0, 10);

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitName.trim()) return;

    const newHabit: Habit = {
      id: "habit_" + Date.now(),
      name: habitName.trim(),
      frequency,
      streak: 0,
      history: [],
      lastCompleted: null,
    };

    onHabitsChange([...habits, newHabit]);
    setHabitName("");
  };

  const toggleHabitDate = (habitId: string, dateStr: string) => {
    const updated = habits.map((h) => {
      if (h.id === habitId) {
        let newHistory = [...h.history];
        const isCompleted = newHistory.includes(dateStr);

        if (isCompleted) {
          // Un-complete
          newHistory = newHistory.filter((d) => d !== dateStr);
        } else {
          // Complete
          newHistory.push(dateStr);
        }

        // Recalculate streak
        let currentStreak = 0;
        const sortedHistory = [...newHistory].sort(
          (a, b) => new Date(b).getTime() - new Date(a).getTime()
        );

        if (sortedHistory.includes(todayStr) || sortedHistory.includes(getRelativeDateStr(-1))) {
          currentStreak = calculateContinuousStreak(newHistory);
        }

        return {
          ...h,
          history: newHistory,
          streak: currentStreak,
          lastCompleted: newHistory.includes(todayStr) ? todayStr : h.lastCompleted,
        };
      }
      return h;
    });
    onHabitsChange(updated);
  };

  // Helper to calculate continuous streak
  const calculateContinuousStreak = (history: string[]): number => {
    if (history.length === 0) return 0;
    const dates = history.map((d) => new Date(d).setHours(0, 0, 0, 0)).sort((a, b) => b - a);
    
    let streak = 0;
    let expectedDate = new Date();
    expectedDate.setHours(0, 0, 0, 0);

    // If today is not in history, check if yesterday is in history to keep streak alive
    const todayMs = expectedDate.getTime();
    if (!dates.includes(todayMs)) {
      expectedDate.setDate(expectedDate.getDate() - 1);
    }

    while (true) {
      const currentMs = expectedDate.getTime();
      if (dates.includes(currentMs)) {
        streak++;
        expectedDate.setDate(expectedDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  };

  const getRelativeDateStr = (offset: number) => {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
  };

  const deleteHabit = (id: string) => {
    onHabitsChange(habits.filter((h) => h.id !== id));
  };

  // Calculate generic completions percentage for today
  const getTodayPercentage = () => {
    if (habits.length === 0) return 0;
    const completedToday = habits.filter((h) => h.history.includes(todayStr)).length;
    return Math.round((completedToday / habits.length) * 100);
  };

  return (
    <div className="space-y-8" id="habit-tracker-view">
      {/* Overview Stat Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-bronze-light rounded-lg text-bronze">
            <Flame className="w-5 h-5 text-bronze animate-pulse" />
          </div>
          <div>
            <p className="text-[10px] text-ink/40 font-bold uppercase tracking-wider">Total Habit Streaks</p>
            <p className="text-lg font-serif font-semibold text-ink">
              {habits.reduce((acc, curr) => acc + curr.streak, 0)} Combined Days
            </p>
          </div>
        </div>

        <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-[#EBF7EE] rounded-lg text-emerald-800">
            <TrendingUp className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-[10px] text-ink/40 font-bold uppercase tracking-wider">Today's Goal Progress</p>
            <p className="text-lg font-serif font-semibold text-ink">{getTodayPercentage()}% Completion</p>
          </div>
        </div>

        <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-[#FFFBF5] rounded-lg text-amber-800 border border-amber-100">
            <Trophy className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="text-[10px] text-ink/40 font-bold uppercase tracking-wider">Primary Objective</p>
            <p className="text-xs font-serif font-medium text-ink/80">Maintain 3+ Days Streaks</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Habit Creation form */}
        <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm space-y-4 h-fit">
          <h3 className="font-serif font-semibold text-sm text-ink border-b border-editorial-border pb-2">
            Add Atomic Habit
          </h3>
          <p className="text-xs text-ink/60 leading-relaxed font-medium">
            Atomic habits (e.g. "Draft Plan First Thing", "Zero Distraction Block") prevent multitasking and lower cognitive friction during crucial hours.
          </p>

          <form onSubmit={addHabit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink/60 uppercase tracking-wider">Habit Title</label>
              <input
                type="text"
                placeholder="e.g. Inbox Zero block"
                value={habitName}
                onChange={(e) => setHabitName(e.target.value)}
                required
                className="w-full px-3 py-2 text-sm bg-paper border border-editorial-border rounded-lg focus:outline-none focus:ring-1 focus:ring-bronze focus:bg-white text-ink"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink/60 uppercase tracking-wider">Tracking Cycle</label>
              <div className="flex gap-2">
                {(["Daily", "Weekly"] as const).map((freq) => (
                  <button
                    key={freq}
                    type="button"
                    onClick={() => setFrequency(freq)}
                    className={`flex-1 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg border transition-all ${
                      frequency === freq
                        ? "bg-bronze-light border-bronze text-bronze font-bold"
                        : "bg-white border-editorial-border text-ink/60 hover:bg-paper"
                    }`}
                  >
                    {freq}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-ink text-cream text-xs font-sans uppercase tracking-wider font-bold rounded-lg hover:bg-bronze transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Save Habit Streak
            </button>
          </form>
        </div>

        {/* Habits Checklist Grid */}
        <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm space-y-4 lg:col-span-2">
          <h3 className="font-serif font-semibold text-sm text-ink border-b border-editorial-border pb-2 flex items-center justify-between">
            <span>Weekly Habits Compliance Board</span>
            <span className="text-xs font-normal text-ink/40">Check off boxes daily</span>
          </h3>

          <div className="space-y-4 divide-y divide-editorial-border/40">
            {habits.length === 0 ? (
              <div className="text-center py-12 text-ink/40 italic text-xs">
                No custom habits registered. Set some key habits on the left card to fuel your daily streaks!
              </div>
            ) : (
              habits.map((habit, hIdx) => (
                <div key={habit.id} className={`pt-4 ${hIdx === 0 ? "pt-0" : ""} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-serif font-semibold text-ink">{habit.name}</span>
                      <span className="text-[9px] text-bronze bg-bronze-light border border-bronze/20 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                        {habit.frequency}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-ink/50">
                      <Flame className="w-3.5 h-3.5 text-bronze shrink-0" />
                      <span>Continuous Streak: <strong className="text-ink font-bold">{habit.streak} days</strong></span>
                    </div>
                  </div>

                  {/* 7 day compliance squares */}
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1">
                      {last7Days.map((day) => {
                        const isCompleted = habit.history.includes(day.dateStr);
                        const isToday = day.dateStr === todayStr;

                        return (
                          <div key={day.dateStr} className="text-center">
                            <button
                              onClick={() => toggleHabitDate(habit.id, day.dateStr)}
                              className={`w-8 h-8 rounded-lg border text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                                isCompleted
                                  ? "bg-ink border-ink text-cream shadow-sm"
                                  : isToday
                                  ? "bg-white border-bronze text-bronze hover:bg-bronze-light"
                                  : "bg-paper border-editorial-border text-ink/40 hover:bg-white"
                              }`}
                            >
                              {isCompleted ? <Check className="w-4 h-4" /> : day.dayNum}
                            </button>
                            <span className="text-[9px] text-ink/40 font-bold block mt-1 uppercase tracking-wider font-sans">{day.label}</span>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => deleteHabit(habit.id)}
                      className="text-ink/30 hover:text-red-600 text-xs font-sans uppercase tracking-wider font-bold p-1.5 transition-colors shrink-0 cursor-pointer self-start sm:self-center"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
