import React, { useState, useEffect, useRef } from "react";
import { Message, Task, Habit } from "../types";
import { Send, Sparkles, Mic, MicOff, Volume2, VolumeX, AlertCircle, RefreshCw, User, HelpCircle, ArrowRight } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { motion } from "motion/react";

interface LifeSaverCoachProps {
  messages: Message[];
  onMessagesChange: (messages: Message[]) => void;
  tasks: Task[];
  habits: Habit[];
}

export default function LifeSaverCoach({ messages, onMessagesChange, tasks, habits }: LifeSaverCoachProps) {
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  
  // Voice Synthesis/Voice Input states
  const [speechSupported, setSpeechSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceFeedbackEnabled, setVoiceFeedbackEnabled] = useState(false);
  const recognitionRef = useRef<any>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check speech recognition support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInput((prev) => (prev ? prev + " " + transcript : transcript));
        }
      };

      rec.onerror = (e: any) => {
        console.error("Speech Recognition Error:", e);
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const toggleListening = () => {
    if (!speechSupported || !recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const speakText = (text: string) => {
    if (!voiceFeedbackEnabled) return;
    try {
      window.speechSynthesis.cancel(); // Stop any ongoing speech
      const utterance = new SpeechSynthesisUtterance(text.replace(/[*#`_-]/g, "")); // strip markdown chars
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn("Speech synthesis error or blocked by browser:", e);
    }
  };

  const handleSendMessage = async (textToSend = input) => {
    if (!textToSend.trim() || isSending) return;

    const userMsg: Message = {
      id: "msg_" + Date.now(),
      role: "user",
      content: textToSend,
      timestamp: new Date().toISOString(),
    };

    const updatedMessages = [...messages, userMsg];
    onMessagesChange(updatedMessages);
    setInput("");
    setIsSending(true);

    try {
      const response = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({ role: m.role, content: m.content })),
          tasks,
          habits,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to reach Productivity Coach");
      }

      const data = await response.json();
      if (data.success) {
        const coachMsg: Message = {
          id: "msg_" + Date.now() + "_reply",
          role: "coach",
          content: data.reply,
          timestamp: new Date().toISOString(),
        };
        onMessagesChange([...updatedMessages, coachMsg]);
        speakText(data.reply);
      }
    } catch (e) {
      console.error(e);
      const errMsg: Message = {
        id: "msg_" + Date.now() + "_err",
        role: "coach",
        content: "Sorry, I had trouble synchronizing our coaching telemetry. Let's try again in a few seconds!",
        timestamp: new Date().toISOString(),
      };
      onMessagesChange([...updatedMessages, errMsg]);
    } finally {
      setIsSending(false);
    }
  };

  // Quick prompt triggers
  const promptSuggestions = [
    {
      title: "Am I burning out?",
      prompt: "Review my tasks and streaks. Am I scheduling too much or showing signs of overworking/burnout?",
    },
    {
      title: "Help me stop procrastinating",
      prompt: "I am having trouble getting started on my primary task today. Give me a 3-step practical action sequence to defeat procrastination.",
    },
    {
      title: "Tomorrow's schedule draft",
      prompt: "Let's perform a reflection. How can I build a better schedule for tomorrow based on my pending tasks?",
    }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="coaching-chat-view">
      {/* Sidebar Coaching Helpers */}
      <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm space-y-4 h-fit lg:order-2">
        <h3 className="font-serif font-semibold text-sm text-ink flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-bronze" /> Consult Your Productivity Coach
        </h3>
        <p className="text-xs text-ink/60 leading-relaxed font-medium">
          Ask our coach about time-blocking, tackling hard tasks first, spacing breaks, or managing mental fatigue. Tap any suggestion to launch:
        </p>

        <div className="space-y-2.5">
          {promptSuggestions.map((s, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(s.prompt)}
              disabled={isSending}
              className="w-full text-left p-3 border border-editorial-border hover:border-bronze hover:bg-paper rounded-lg text-xs transition-all flex items-center justify-between group cursor-pointer"
            >
              <span className="font-serif font-semibold text-ink group-hover:text-bronze transition-colors">{s.title}</span>
              <ArrowRight className="w-3.5 h-3.5 text-ink/30 group-hover:text-bronze transition-colors" />
            </button>
          ))}
        </div>

        {/* Audio / Voice Options Panel */}
        <div className="border-t border-editorial-border/60 pt-4 space-y-3">
          <h4 className="text-[10px] font-bold text-ink/40 tracking-wider uppercase">Voice Companion Panels</h4>
          
          <div className="flex flex-col gap-2.5">
            {speechSupported ? (
              <p className="text-[9px] text-bronze bg-bronze-light border border-bronze/20 px-2.5 py-1 rounded font-bold uppercase tracking-wider">
                ✓ Hands-Free Microphone Input Enabled
              </p>
            ) : (
              <p className="text-[9px] text-ink/40 bg-paper border border-editorial-border px-2.5 py-1 rounded font-bold uppercase tracking-wider">
                ⚠ Speech synthesis browser permissions offline
              </p>
            )}

            <label className="flex items-center gap-2 text-xs font-semibold text-ink/75 cursor-pointer">
              <input
                type="checkbox"
                checked={voiceFeedbackEnabled}
                onChange={(e) => setVoiceFeedbackEnabled(e.target.checked)}
                className="rounded border-editorial-border accent-ink text-ink focus:ring-0"
              />
              <span className="flex items-center gap-1.5">
                {voiceFeedbackEnabled ? (
                  <>
                    <Volume2 className="w-4 h-4 text-bronze animate-pulse" /> Voice Speak Responses
                  </>
                ) : (
                  <>
                    <VolumeX className="w-4 h-4 text-ink/40" /> Read-only bubble mode
                  </>
                )}
              </span>
            </label>
          </div>
        </div>
      </div>

      {/* Primary Chat Window */}
      <div className="bg-white border border-editorial-border rounded-lg p-5 shadow-sm flex flex-col h-[520px] lg:col-span-2 lg:order-1">
        <h3 className="font-serif font-semibold text-sm text-ink pb-3 border-b border-editorial-border mb-3 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-bronze animate-pulse"></span>
            LifeSaver AI Coach
          </span>
          <span className="text-xs font-normal text-ink/40 font-mono">Autonomous planning consultant</span>
        </h3>

        {/* Messaging Area */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 px-6">
              <Sparkles className="w-8 h-8 text-bronze animate-pulse" />
              <p className="text-sm font-serif font-semibold text-ink">Hello, I am LifeSaver AI!</p>
              <p className="text-xs text-ink/50 max-w-sm leading-relaxed">
                I monitor your tasks, habit streaks, and meeting times in real-time to proactively defend your deadlines. Ask me anything or dictate tasks using voice!
              </p>
            </div>
          ) : (
            messages.map((m) => {
              const isCoach = m.role === "coach";
              return (
                <div
                  key={m.id}
                  className={`flex gap-3 max-w-[85%] ${isCoach ? "mr-auto" : "ml-auto flex-row-reverse"}`}
                >
                  {/* Avatar */}
                  <div className={`w-8 h-8 rounded flex items-center justify-center shrink-0 shadow-sm ${
                    isCoach ? "bg-ink text-cream" : "bg-paper border border-editorial-border text-ink"
                  }`}>
                    {isCoach ? <Sparkles className="w-4 h-4 text-bronze" /> : <User className="w-4 h-4 text-ink/60" />}
                  </div>

                  <div className="space-y-1">
                    <div className={`p-3.5 rounded-lg text-xs leading-relaxed shadow-sm ${
                      isCoach
                        ? "bg-paper border border-editorial-border text-ink"
                        : "bg-ink text-cream"
                    }`}>
                      {isCoach ? (
                        <div className="markdown-body space-y-2">
                          <ReactMarkdown>{m.content}</ReactMarkdown>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap font-medium">{m.content}</p>
                      )}
                    </div>
                    <span className="text-[9px] text-ink/40 font-mono block px-1">
                      {new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          {isSending && (
            <div className="flex gap-3 max-w-[85%] mr-auto items-center">
              <div className="w-8 h-8 rounded bg-ink text-cream flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-bronze animate-pulse" />
              </div>
              <div className="bg-paper border border-editorial-border rounded-lg p-3 text-xs text-ink/40 flex items-center gap-1.5 shadow-sm">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-bronze" />
                <span className="font-medium italic font-serif">Coach is typing...</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Controls */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="border-t border-editorial-border/60 pt-3 flex items-center gap-2.5"
        >
          {speechSupported && (
            <button
              type="button"
              onClick={toggleListening}
              className={`p-3 rounded-lg border transition-all cursor-pointer ${
                isListening
                  ? "bg-red-600 text-cream animate-pulse shadow border-red-700"
                  : "bg-paper border-editorial-border hover:bg-white text-ink"
              }`}
              title="Dictate text"
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          )}

          <input
            type="text"
            placeholder={isListening ? "Listening to dictation..." : "Type custom request to productivity coach..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isSending}
            className="flex-1 px-4 py-2.5 bg-paper border border-editorial-border rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-bronze focus:bg-white text-ink"
          />

          <button
            type="submit"
            disabled={!input.trim() || isSending}
            className={`p-3 bg-ink text-cream rounded-lg hover:bg-bronze transition-colors shadow-sm flex items-center justify-center shrink-0 cursor-pointer ${
              !input.trim() || isSending ? "opacity-40 cursor-not-allowed" : ""
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
