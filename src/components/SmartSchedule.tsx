import React, { useState } from "react";
import { Task, CalendarEvent, ScheduleBlock } from "../types";
import { Calendar, Clock, AlertCircle, RefreshCw, Moon, Sparkles, CheckSquare, Coffee, Eye } from "lucide-react";
import { motion } from "motion/react";

interface SmartScheduleProps {
  tasks: Task[];
  calendarEvents: CalendarEvent[];
  scheduleBlocks: ScheduleBlock[];
  onScheduleBlocksChange: (blocks: ScheduleBlock[]) => void;
  onGenerateSchedule: (workingHours: { start: string; end: string }) => Promise<void>;
  isGenerating: boolean;
  googleUser: any;
  onGoogleSignIn: () => Promise<void>;
}

export default function SmartSchedule({
  tasks,
  calendarEvents,
  scheduleBlocks,
  onScheduleBlocksChange,
  onGenerateSchedule,
  isGenerating,
  googleUser,
  onGoogleSignIn,
}: SmartScheduleProps) {
  const [startHour, setStartHour] = useState("09:00");
  const [endHour, setEndHour] = useState("18:00");

  const handleGenerate = () => {
    onGenerateSchedule({ start: startHour, end: endHour });
  };

  const getBlockStyles = (type: ScheduleBlock["type"]) => {
    switch (type) {
      case "focus":
        return {
          bg: "bg-bronze-light border-editorial-border text-ink",
          accent: "bg-bronze",
          icon: <CheckSquare className="w-4 h-4 text-bronze" />,
        };
      case "break":
        return {
          bg: "bg-emerald-50/50 border-emerald-100 text-emerald-900",
          accent: "bg-emerald-600",
          icon: <Coffee className="w-4 h-4 text-emerald-600" />,
        };
      case "calendar_event":
        return {
          bg: "bg-red-50/50 border-red-100 text-red-900",
          accent: "bg-red-600",
          icon: <Calendar className="w-4 h-4 text-red-600" />,
        };
      default:
        return {
          bg: "bg-paper border-editorial-border text-ink/70",
          accent: "bg-ink/50",
          icon: <Clock className="w-4 h-4 text-ink/50" />,
        };
    }
  };

  return (
    <div className="space-y-8" id="smart-schedule-view">
      {/* Configuration & Google Calendar Sync State */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scheduler Config */}
        <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm space-y-4 lg:col-span-2">
          <h2 className="text-base font-serif font-semibold text-ink flex items-center gap-2">
            <Clock className="w-5 h-5 text-bronze" /> Plan Your Focus Boundaries
          </h2>
          <p className="text-xs text-ink/60 font-medium">
            Set your ideal daily working windows, and the <strong>Smart Scheduler Agent</strong> will draft a timetable of focus sprints, rest blocks, and buffers around your live events.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink/60 uppercase tracking-wider">Working Start Hour</label>
              <input
                type="time"
                value={startHour}
                onChange={(e) => setStartHour(e.target.value)}
                className="w-full px-4 py-2 text-sm bg-paper border border-editorial-border rounded-lg focus:outline-none focus:ring-1 focus:ring-bronze focus:bg-white text-ink"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink/60 uppercase tracking-wider">Working End Hour</label>
              <input
                type="time"
                value={endHour}
                onChange={(e) => setEndHour(e.target.value)}
                className="w-full px-4 py-2 text-sm bg-paper border border-editorial-border rounded-lg focus:outline-none focus:ring-1 focus:ring-bronze focus:bg-white text-ink"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              onClick={handleGenerate}
              disabled={isGenerating || tasks.filter((t) => !t.completed).length === 0}
              className={`px-5 py-2.5 bg-ink text-cream text-xs font-sans uppercase tracking-wider font-bold rounded-lg hover:bg-bronze hover:shadow-md transition-all flex items-center gap-2 cursor-pointer ${
                tasks.filter((t) => !t.completed).length === 0 ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Generating Timetable...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> Generate AI Timetable
                </>
              )}
            </button>
          </div>
        </div>

        {/* Google Calendar Status */}
        <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-sm font-serif font-semibold text-ink flex items-center gap-2">
              <Calendar className="w-5 h-5 text-bronze" /> Google Calendar Integration
            </h3>
            {googleUser ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2 bg-emerald-50/50 border border-emerald-100 rounded-lg p-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse"></span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-emerald-800">Connected</p>
                    <p className="text-[10px] text-emerald-600 truncate font-mono">{googleUser.email}</p>
                  </div>
                </div>
                <p className="text-[11px] text-ink/60 leading-relaxed">
                  Importing your live meetings from <strong>primary</strong> calendar to avoid any double-booking.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-2 bg-amber-50/50 border border-amber-100 rounded-lg p-2.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  <div>
                    <p className="text-xs font-bold text-amber-800">Offline / Standalone</p>
                    <p className="text-[10px] text-amber-600">Using local simulation events</p>
                  </div>
                </div>
                <p className="text-[11px] text-ink/60 leading-relaxed">
                  Sign in with Google to read your actual calendar meetings.
                </p>
              </div>
            )}
          </div>

          {!googleUser && (
            <button
              onClick={onGoogleSignIn}
              className="mt-4 w-full py-2 bg-paper hover:bg-white text-ink text-xs font-sans uppercase tracking-wider font-bold rounded-lg border border-editorial-border transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-bronze" />
              Connect Live Google Calendar
            </button>
          )}
        </div>
      </div>

      {/* Sync meetings list */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Meetings */}
        <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm space-y-3 h-fit">
          <h3 className="font-serif font-semibold text-sm text-ink border-b border-editorial-border pb-2">
            Imported Meetings ({calendarEvents.length})
          </h3>
          <div className="space-y-2 max-h-[250px] overflow-y-auto pr-1">
            {calendarEvents.length === 0 ? (
              <p className="text-xs text-ink/40 italic py-4">No calendar events found</p>
            ) : (
              calendarEvents.map((event) => (
                <div
                  key={event.id}
                  className="p-2.5 border border-editorial-border hover:border-bronze bg-paper/50 rounded-lg flex items-start gap-2 text-xs"
                >
                  <Calendar className="w-4 h-4 text-bronze shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="font-serif font-semibold text-ink truncate">{event.title}</p>
                    <p className="text-[10px] text-ink/40 mt-0.5 font-mono">
                      {new Date(event.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} -{" "}
                      {new Date(event.endTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Focus Timeline */}
        <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm space-y-4 lg:col-span-2">
          <h3 className="font-serif font-semibold text-sm text-ink border-b border-editorial-border pb-2 flex items-center justify-between">
            <span>Optimized Daily Focus Timeline</span>
            <span className="text-[10px] uppercase tracking-wider font-bold text-ink/40">
              {scheduleBlocks.length > 0 ? "Re-planned seconds ago" : "No active timetable"}
            </span>
          </h3>

          {scheduleBlocks.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <AlertCircle className="w-8 h-8 text-ink/20 mx-auto" />
              <p className="text-sm font-serif text-ink/50 max-w-md mx-auto italic">
                No active timetable has been computed yet. Add active tasks in the <strong>Task Matrix</strong> and click <strong>"Generate AI Timetable"</strong> above!
              </p>
            </div>
          ) : (
            <div className="relative border-l border-editorial-border ml-4 pl-6 space-y-6">
              {scheduleBlocks.map((block, index) => {
                const styles = getBlockStyles(block.type);
                return (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    key={index}
                    className="relative group"
                  >
                    {/* Bullet marker */}
                    <span className={`absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full border-2 border-white ring-2 ring-paper ${styles.accent}`}></span>

                    <div className={`p-4 border rounded-lg shadow-sm ${styles.bg} transition-all hover:shadow-md hover:border-bronze`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {styles.icon}
                          <h4 className="font-serif font-semibold text-sm">{block.title}</h4>
                        </div>
                        <span className="text-[9px] bg-white border border-editorial-border px-2 py-0.5 rounded font-bold uppercase tracking-wider text-ink/70">
                          {block.durationMinutes} mins
                        </span>
                      </div>

                      <p className="text-xs mt-1.5 opacity-90 leading-relaxed">{block.description}</p>

                      <div className="flex items-center gap-1.5 text-[10px] text-ink/50 font-mono mt-2.5 pt-2 border-t border-editorial-border/30">
                        <Clock className="w-3 h-3 text-ink/30" />
                        <span>
                          {new Date(block.startTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} -{" "}
                          {new Date(block.endTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
