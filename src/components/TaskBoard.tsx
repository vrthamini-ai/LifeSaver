import React, { useState } from "react";
import { Task } from "../types";
import { Plus, CheckCircle2, Circle, AlertCircle, Sparkles, Trash2, Calendar, Clock, Zap } from "lucide-react";
import { motion } from "motion/react";

interface TaskBoardProps {
  tasks: Task[];
  onTasksChange: (tasks: Task[]) => void;
  onPrioritize: () => Promise<void>;
  isPrioritizing: boolean;
}

export default function TaskBoard({ tasks, onTasksChange, onPrioritize, isPrioritizing }: TaskBoardProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium" | "Hard">("Medium");
  const [estimatedMinutes, setEstimatedMinutes] = useState(60);

  const activeTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newTask: Task = {
      id: "task_" + Date.now(),
      title,
      description,
      deadline: deadline || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
      difficulty,
      estimatedMinutes,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    onTasksChange([newTask, ...tasks]);
    setTitle("");
    setDescription("");
    setDeadline("");
    setDifficulty("Medium");
    setEstimatedMinutes(60);
  };

  const toggleTask = (id: string) => {
    const updated = tasks.map((t) => {
      if (t.id === id) {
        return {
          ...t,
          completed: !t.completed,
          completedAt: !t.completed ? new Date().toISOString() : null,
        };
      }
      return t;
    });
    onTasksChange(updated);
  };

  const deleteTask = (id: string) => {
    onTasksChange(tasks.filter((t) => t.id !== id));
  };

  // Get tasks for a specific quadrant
  const getQuadrantTasks = (quad: "Q1" | "Q2" | "Q3" | "Q4") => {
    return activeTasks.filter((t) => t.quadrant === quad);
  };

  // Quadrant configurations
  const quadrantConfig = {
    Q1: {
      title: "Urgent & Important (Q1)",
      subtitle: "Do Immediately",
      bg: "bg-[#FFF9F9] border-red-200/60",
      headerText: "text-red-800",
      accent: "bg-red-600",
    },
    Q2: {
      title: "Important, Not Urgent (Q2)",
      subtitle: "Plan & Schedule",
      bg: "bg-[#FAFCF9] border-emerald-200/60",
      headerText: "text-emerald-800",
      accent: "bg-emerald-600",
    },
    Q3: {
      title: "Urgent, Low Impact (Q3)",
      subtitle: "Delegate or Speed-Run",
      bg: "bg-[#FFFBF5] border-amber-200/60",
      headerText: "text-amber-800",
      accent: "bg-amber-600",
    },
    Q4: {
      title: "Low Priority (Q4)",
      subtitle: "Eliminate or Postpone",
      bg: "bg-paper border-editorial-border",
      headerText: "text-ink/80",
      accent: "bg-ink/50",
    },
  };

  return (
    <div className="space-y-8" id="task-board-view">
      {/* Quick Add Task */}
      <div className="bg-white border border-editorial-border rounded-lg p-6 shadow-sm">
        <h2 className="text-base font-serif font-semibold text-ink flex items-center gap-2 mb-4">
          <Plus className="w-5 h-5 text-bronze" /> Quick Add Task
        </h2>
        <form onSubmit={addTask} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink/60 uppercase tracking-wider">Task Title</label>
              <input
                type="text"
                placeholder="e.g. Design Pitch Slides"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-4 py-2 text-sm bg-paper border border-editorial-border rounded-lg focus:outline-none focus:ring-1 focus:ring-bronze focus:bg-white text-ink"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink/60 uppercase tracking-wider">Deadline Target</label>
              <input
                type="datetime-local"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-4 py-2 text-sm bg-paper border border-editorial-border rounded-lg focus:outline-none focus:ring-1 focus:ring-bronze focus:bg-white text-ink"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-ink/60 uppercase tracking-wider">Description / Sub-milestones</label>
            <input
              type="text"
              placeholder="e.g. Draft index, outline slides 1-5, keep design minimal"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2 text-sm bg-paper border border-editorial-border rounded-lg focus:outline-none focus:ring-1 focus:ring-bronze focus:bg-white text-ink"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-ink/60 uppercase tracking-wider">Difficulty</label>
              <div className="flex gap-2">
                {(["Easy", "Medium", "Hard"] as const).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-lg border transition-all ${
                      difficulty === diff
                        ? "bg-bronze-light border-bronze text-bronze font-bold"
                        : "bg-white border-editorial-border text-ink/70 hover:bg-paper"
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-semibold text-ink/60 uppercase tracking-wider">Estimated Effort: {estimatedMinutes} mins ({Math.round(estimatedMinutes / 60 * 10) / 10}h)</label>
              <input
                type="range"
                min="10"
                max="240"
                step="10"
                value={estimatedMinutes}
                onChange={(e) => setEstimatedMinutes(parseInt(e.target.value))}
                className="w-full accent-bronze h-2 bg-paper rounded-lg cursor-pointer"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 bg-ink text-cream text-xs font-sans uppercase tracking-wider font-bold rounded-lg hover:bg-bronze hover:shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add to Inbox
            </button>
          </div>
        </form>
      </div>

      {/* AI Prioritization Trigger */}
      <div className="bg-[#FFFDF9] border border-editorial-border rounded-lg p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1">
          <h3 className="text-base font-serif font-semibold text-ink flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-bronze animate-pulse" /> Need Intelligent Urgency Detection?
          </h3>
          <p className="text-xs text-ink/70 max-w-xl">
            Let the <strong>Task Analyzer & Priority Agents</strong> rank your tasks based on deadlines, estimated times, and coaching principles to build a conflict-free Eisenhower matrix.
          </p>
        </div>
        <button
          onClick={onPrioritize}
          disabled={isPrioritizing || activeTasks.length === 0}
          className={`w-full md:w-auto px-6 py-3 bg-ink text-cream text-xs font-sans uppercase tracking-wider font-bold rounded-lg shadow-sm hover:bg-bronze transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTasks.length === 0 ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {isPrioritizing ? (
            <>
              <div className="w-4 h-4 border-2 border-cream border-t-transparent rounded-full animate-spin"></div>
              Analyzing Urgency...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Run AI Task Prioritizer
            </>
          )}
        </button>
      </div>

      {/* Eisenhower Matrix Grids */}
      <div>
        <h3 className="text-base font-serif font-semibold text-ink mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-bronze animate-pulse" /> Eisenhower Matrix (AI Prioritized Quadrants)
        </h3>
        
        {/* Check if any active task is not categorized yet */}
        {activeTasks.length > 0 && activeTasks.every((t) => !t.quadrant) && (
          <div className="text-center p-8 border border-dashed border-editorial-border rounded-lg bg-paper mb-6">
            <p className="text-sm text-ink/60 mb-2">
              Your tasks are currently listed in the inbox. Click <strong>"Run AI Task Prioritizer"</strong> above to organize them into smart action quadrants!
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {(["Q1", "Q2", "Q3", "Q4"] as const).map((q) => {
            const config = quadrantConfig[q];
            const qTasks = getQuadrantTasks(q);

            return (
              <div
                key={q}
                className={`border rounded-lg p-5 ${config.bg} shadow-sm min-h-[220px] flex flex-col`}
              >
                <div className="flex justify-between items-start border-b border-editorial-border/40 pb-3 mb-3">
                  <div>
                    <h4 className={`font-serif font-semibold text-sm ${config.headerText} flex items-center gap-1.5`}>
                      <span className={`w-2 h-2 rounded-full ${config.accent}`}></span>
                      {config.title}
                    </h4>
                    <p className="text-xs text-ink/60 font-medium">{config.subtitle}</p>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider bg-white px-2 py-0.5 rounded-full border border-editorial-border font-bold text-ink/70">
                    {qTasks.length} tasks
                  </span>
                </div>

                <div className="space-y-3 flex-1">
                  {qTasks.length === 0 ? (
                    <div className="h-full flex items-center justify-center py-8">
                      <p className="text-xs text-ink/40 italic">No tasks in this quadrant</p>
                    </div>
                  ) : (
                    qTasks.map((task) => (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={task.id}
                        className="bg-white border border-editorial-border rounded-lg p-3.5 space-y-2.5 shadow-sm hover:border-bronze transition-all group"
                      >
                        <div className="flex items-start gap-2.5">
                          <button
                            onClick={() => toggleTask(task.id)}
                            className="text-ink/30 hover:text-bronze transition-colors mt-0.5 cursor-pointer"
                          >
                            <Circle className="w-5 h-5" />
                          </button>
                          <div className="flex-1 min-w-0">
                            <h5 className="font-serif font-semibold text-sm text-ink truncate">{task.title}</h5>
                            {task.description && (
                              <p className="text-xs text-ink/60 line-clamp-2 mt-0.5 leading-relaxed">{task.description}</p>
                            )}
                          </div>
                          <button
                            onClick={() => deleteTask(task.id)}
                            className="text-ink/30 hover:text-red-600 transition-colors p-1 opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Metadata badge array */}
                        <div className="flex flex-wrap gap-2 text-[11px] font-medium text-ink/60 border-t border-editorial-border/40 pt-2">
                          <span className="flex items-center gap-1 bg-paper px-1.5 py-0.5 rounded border border-editorial-border/40 text-[10px]">
                            <Clock className="w-3 h-3 text-ink/40" />
                            {task.estimatedMinutes}m
                          </span>
                          <span className="flex items-center gap-1 bg-paper px-1.5 py-0.5 rounded border border-editorial-border/40 text-[10px]">
                            <Calendar className="w-3 h-3 text-ink/40" />
                            {new Date(task.deadline).toLocaleDateString()} {new Date(task.deadline).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </span>
                          <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold uppercase tracking-wider ${
                            task.difficulty === "Hard"
                              ? "bg-red-50 text-red-700 border-red-100"
                              : task.difficulty === "Medium"
                              ? "bg-amber-50 text-amber-700 border-amber-100"
                              : "bg-emerald-50 text-emerald-700 border-emerald-100"
                          }`}>
                            {task.difficulty}
                          </span>
                        </div>

                        {/* Coaching rationale if present */}
                        {task.rationale && (
                          <div className="text-[11px] bg-bronze-light rounded border border-editorial-border/50 p-2.5 text-ink/90 flex items-start gap-1.5 leading-relaxed">
                            <AlertCircle className="w-3.5 h-3.5 text-bronze shrink-0 mt-0.5" />
                            <p className="font-serif italic">"{task.rationale}"</p>
                          </div>
                        )}
                      </motion.div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Inbox & Uncategorized Tasks / Completed list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Task Inbox */}
        <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm">
          <h3 className="font-serif font-semibold text-sm text-ink pb-3 border-b border-editorial-border mb-3 flex items-center gap-1.5">
            Inbox / Unclassified ({activeTasks.filter((t) => !t.quadrant).length})
          </h3>
          <div className="space-y-2.5 max-h-[300px] overflow-y-auto">
            {activeTasks.filter((t) => !t.quadrant).length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-xs text-ink/40 italic">No tasks in your inbox. All are either completed or prioritized!</p>
              </div>
            ) : (
              activeTasks
                .filter((t) => !t.quadrant)
                .map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between p-3 border border-editorial-border/60 rounded-lg hover:border-bronze bg-paper/50 group transition-colors"
                  >
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <button
                        onClick={() => toggleTask(task.id)}
                        className="text-ink/30 hover:text-bronze transition-colors mt-0.5 cursor-pointer"
                      >
                        <Circle className="w-5 h-5" />
                      </button>
                      <div className="min-w-0">
                        <h4 className="font-serif font-semibold text-sm text-ink truncate">{task.title}</h4>
                        <div className="flex gap-2 text-[10px] text-ink/50 mt-1">
                          <span>{task.estimatedMinutes}m</span>
                          <span>•</span>
                          <span>Due {new Date(task.deadline).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-ink/30 hover:text-red-600 opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
            )}
          </div>
        </div>

        {/* Completed Tasks */}
        <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm">
          <h3 className="font-serif font-semibold text-sm text-ink/50 pb-3 border-b border-editorial-border mb-3 flex items-center gap-1.5">
            Completed Tasks ({completedTasks.length})
          </h3>
          <div className="space-y-2.5 max-h-[300px] overflow-y-auto">
            {completedTasks.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-xs text-ink/40 italic">Completed tasks will show up here. Let's finish something!</p>
              </div>
            ) : (
              completedTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-3 border border-editorial-border/40 rounded-lg bg-paper/20 opacity-70 group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      onClick={() => toggleTask(task.id)}
                      className="text-bronze transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </button>
                    <div className="min-w-0">
                      <h4 className="font-serif font-medium text-sm text-ink/50 line-through truncate">{task.title}</h4>
                      <p className="text-[9px] text-ink/40 mt-0.5">
                        Completed at: {task.completedAt ? new Date(task.completedAt).toLocaleTimeString() : ""}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-ink/30 hover:text-red-600 opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
