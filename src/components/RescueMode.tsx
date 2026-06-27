import React, { useState, useEffect } from "react";
import { Task } from "../types";
import { AlertOctagon, Flame, ShieldAlert, CheckSquare, Sparkles, Zap, ArrowRight, Play, Pause, RotateCcw, Clock } from "lucide-react";
import { motion } from "motion/react";

interface RescueModeProps {
  tasks: Task[];
  onTasksChange: (tasks: Task[]) => void;
}

interface RescuePlan {
  priority: string;
  estimated_time: string;
  deadline: string;
  recommended_start: string;
  milestones: Array<{ title: string; duration: string; action: string }>;
  skipList: string[];
  fastest_strategy: string;
  motivation: string;
}

export default function RescueMode({ tasks, onTasksChange }: RescueModeProps) {
  const [selectedTaskId, setSelectedTaskId] = useState("");
  const [rescuePlan, setRescuePlan] = useState<RescuePlan | null>(null);
  const [isCompiling, setIsCompiling] = useState(false);

  // Timer states
  const [timerActive, setTimerActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 minutes default
  const [selectedDuration, setSelectedDuration] = useState(15); // mins

  const activeTasks = tasks.filter((t) => !t.completed);

  // Set initial selected task if any
  useEffect(() => {
    if (activeTasks.length > 0 && !selectedTaskId) {
      setSelectedTaskId(activeTasks[0].id);
    }
  }, [activeTasks, selectedTaskId]);

  // Countdown timer logic
  useEffect(() => {
    let interval: any = null;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setTimerActive(false);
      // Play a browser bell/notification if allowed
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(440, audioCtx.currentTime); // A4
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.5);
      } catch (e) {
        console.log("Audio feedback skipped or blocked by permissions");
      }
      alert("Sprint completed! Take a deep breath and start your next task.");
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  const handleTimerReset = (mins = selectedDuration) => {
    setTimerActive(false);
    setTimeLeft(mins * 60);
  };

  const handleDurationChange = (mins: number) => {
    setSelectedDuration(mins);
    handleTimerReset(mins);
  };

  const compileRescueProtocol = async () => {
    if (!selectedTaskId) return;
    setIsCompiling(true);
    setRescuePlan(null);

    try {
      const response = await fetch("/api/ai/rescue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: activeTasks,
          focusTaskId: selectedTaskId,
          currentTime: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to compile Rescue plan");
      }

      const data = await response.json();
      if (data.success) {
        setRescuePlan(data);
        // Automatically pre-set timer to the first milestone's duration if possible
        if (data.milestones && data.milestones.length > 0) {
          const durationStr = data.milestones[0].duration;
          const mins = parseInt(durationStr) || 15;
          setSelectedDuration(mins);
          setTimeLeft(mins * 60);
        }
      }
    } catch (e) {
      console.error(e);
      alert("Could not load rescue plan. Try adding more detail to the task or try again.");
    } finally {
      setIsCompiling(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const handleCompleteTask = () => {
    if (!selectedTaskId) return;
    const updated = tasks.map((t) => {
      if (t.id === selectedTaskId) {
        return { ...t, completed: true, completedAt: new Date().toISOString() };
      }
      return t;
    });
    onTasksChange(updated);
    setRescuePlan(null);
    setTimerActive(false);
    setSelectedTaskId("");
  };

  const focusTask = activeTasks.find((t) => t.id === selectedTaskId);

  return (
    <div className="space-y-8" id="rescue-mode-view">
      {/* Emergency Alert Header */}
      <div className="bg-ink border border-editorial-border rounded-lg p-6 text-cream shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex gap-4 items-start">
          <div className="bg-white/10 p-3 rounded-lg border border-white/20 shrink-0">
            <Flame className="w-5 h-5 text-bronze animate-pulse" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-serif font-semibold tracking-tight text-cream flex items-center gap-2">
              Emergency Rescue Mode Activated
            </h2>
            <p className="text-xs text-cream/70 max-w-xl font-medium leading-relaxed">
              Are you facing a tight deadline? Our <strong>Rescue Agent</strong> strips non-essential elements, details what feature-bloat to skip, and charts a hyper-speed course to completion.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Selector Panel */}
        <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-serif font-semibold text-ink flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red-600" /> Choose Your Urgent Fire
          </h3>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-ink/60 uppercase tracking-wider">Critical Target Task</label>
            <select
              value={selectedTaskId}
              onChange={(e) => {
                setSelectedTaskId(e.target.value);
                setRescuePlan(null);
                setTimerActive(false);
              }}
              className="w-full px-3 py-2 bg-paper border border-editorial-border rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-bronze focus:bg-white text-ink"
            >
              <option value="">-- Select Task --</option>
              {activeTasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} (Due: {new Date(t.deadline).toLocaleDateString()})
                </option>
              ))}
            </select>
          </div>

          {focusTask && (
            <div className="bg-paper border border-editorial-border rounded-lg p-3 text-xs space-y-2">
              <p className="font-semibold text-ink/80">Task Intel:</p>
              <p className="text-ink/60 leading-relaxed font-serif italic">"{focusTask.description || "No description provided."}"</p>
              <div className="flex justify-between font-mono text-ink/40 text-[9px] pt-1">
                <span>Effort: {focusTask.estimatedMinutes} mins</span>
                <span>Diff: {focusTask.difficulty}</span>
              </div>
            </div>
          )}

          <button
            onClick={compileRescueProtocol}
            disabled={isCompiling || !selectedTaskId}
            className={`w-full py-3 bg-ink hover:bg-bronze text-cream font-sans uppercase tracking-wider text-xs font-bold rounded-lg shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer ${
              !selectedTaskId ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            {isCompiling ? (
              <>
                <div className="w-4 h-4 border-2 border-cream border-t-transparent rounded-full animate-spin"></div>
                Compiling Rescue Protocol...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-bronze" /> Assemble Rescue Plan
              </>
            )}
          </button>
        </div>

        {/* Hyper-Focus Timer */}
        <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-1">
            <h3 className="text-sm font-serif font-semibold text-ink flex items-center gap-2">
              <Zap className="w-4 h-4 text-bronze" /> Tactical Sprint Timer
            </h3>
            <p className="text-[11px] text-ink/50 leading-relaxed">Execute your work in focused, uninterrupted intervals.</p>
          </div>

          <div className="text-center py-4 space-y-3">
            <p className="text-4xl font-mono font-bold text-ink tracking-wider">
              {formatTime(timeLeft)}
            </p>
            <div className="flex justify-center gap-1.5">
              {[5, 15, 25, 50].map((mins) => (
                <button
                  key={mins}
                  onClick={() => handleDurationChange(mins)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border transition-all uppercase tracking-wider cursor-pointer ${
                    selectedDuration === mins
                      ? "bg-bronze-light border-bronze text-bronze"
                      : "bg-paper border-editorial-border text-ink/60 hover:bg-white"
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-editorial-border/40">
            <button
              onClick={() => setTimerActive(!timerActive)}
              className={`py-2 text-xs font-bold font-sans uppercase tracking-wider rounded-lg text-cream transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                timerActive ? "bg-amber-600 hover:bg-amber-700" : "bg-ink hover:bg-bronze"
              }`}
            >
              {timerActive ? (
                <>
                  <Pause className="w-3.5 h-3.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" /> Start
                </>
              )}
            </button>
            <button
              onClick={() => handleTimerReset()}
              className="py-2 text-xs font-bold font-sans uppercase tracking-wider text-ink bg-paper hover:bg-white border border-editorial-border rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>

        {/* Action Controls */}
        <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm flex flex-col justify-between h-full">
          <div className="space-y-2">
            <h3 className="text-sm font-serif font-semibold text-ink flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-emerald-600" /> Focus Execution
            </h3>
            <p className="text-xs text-ink/60 leading-relaxed font-medium">
              When you've finished the draft or milestone, check this task off immediately. Marking tasks complete feeds completion stats back to the coaching agent!
            </p>
          </div>

          <button
            onClick={handleCompleteTask}
            disabled={!selectedTaskId}
            className={`w-full py-2.5 mt-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-sans uppercase tracking-wider font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              !selectedTaskId ? "opacity-50 cursor-not-allowed" : ""
            }`}
          >
            Mark Focused Task Done
          </button>
        </div>
      </div>

      {/* AI Compiled Rescue Plan Display */}
      {rescuePlan && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-editorial-border rounded-lg p-6 shadow-sm space-y-6"
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-editorial-border pb-4">
            <div>
              <h3 className="text-base font-serif font-semibold text-ink flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-bronze" /> Custom Emergency Rescue Roadmap
              </h3>
              <p className="text-xs text-ink/50 mt-0.5">Optimized for speed, hyper-focus, and strategic cutting of non-essentials.</p>
            </div>
            <div className="flex gap-2 text-xs font-mono font-semibold">
              <span className="bg-red-50 text-red-700 border border-red-100 px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider">
                Risk Level: {rescuePlan.priority}
              </span>
              <span className="bg-paper text-ink/70 border border-editorial-border px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider">
                Estimated: {rescuePlan.estimated_time}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Achievable Sprints */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-ink/75 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-bronze animate-pulse" /> Achievable Sprints
              </h4>
              <div className="space-y-3">
                {rescuePlan.milestones.map((m, idx) => (
                  <div key={idx} className="p-3 bg-paper border border-editorial-border rounded-lg flex gap-3">
                    <span className="w-6 h-6 rounded bg-ink text-cream font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="font-serif font-semibold text-xs text-ink flex items-center gap-1.5">
                        {m.title}
                        <span className="font-mono text-[9px] text-ink/40 bg-white border border-editorial-border px-1.5 py-0.5 rounded-full shrink-0">
                          {m.duration}
                        </span>
                      </p>
                      <p className="text-[11px] text-ink/60 mt-1 leading-relaxed">{m.action}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* What to Skip & Strategy */}
            <div className="space-y-5">
              {/* Skip checklist */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold font-sans uppercase tracking-wider text-red-800 flex items-center gap-1.5">
                  <AlertOctagon className="w-4 h-4 text-red-600" /> Strategic Non-Essential Skips
                </h4>
                <ul className="space-y-2 text-xs text-ink/80 pl-1">
                  {rescuePlan.skipList.map((skip, idx) => (
                    <li key={idx} className="flex gap-2 items-start bg-[#FFF9F9] border border-red-100/60 p-2.5 rounded-lg">
                      <ArrowRight className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                      <span className="font-medium">{skip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Strategy tip */}
              <div className="space-y-2 bg-[#FCFAF6] border border-editorial-border p-4 rounded-lg">
                <h5 className="text-[10px] font-bold font-sans uppercase tracking-wider text-bronze flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-bronze" /> Golden Execution Rule
                </h5>
                <p className="text-xs text-ink/80 leading-relaxed italic font-serif">"{rescuePlan.fastest_strategy}"</p>
              </div>
            </div>
          </div>

          {/* Coach motivation */}
          <div className="bg-bronze-light border border-editorial-border/60 p-4 rounded-lg flex items-start gap-3">
            <Flame className="w-5 h-5 text-bronze shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-[10px] font-bold font-sans uppercase tracking-wider text-ink/65">Message from your AI Companion:</p>
              <p className="text-xs text-ink/80 italic leading-relaxed font-serif">"{rescuePlan.motivation}"</p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
