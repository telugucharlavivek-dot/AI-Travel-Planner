import React, { useEffect, useRef, useState } from "react";
import { Send, Sparkles, Plane, MapPin, Clock, Hotel, Wallet, Utensils, Compass, MessageCircle } from "lucide-react";
import Sidebar from "./components/Sidebar.jsx";
import ChatBubble, { TypingBubble } from "./components/ChatBubble.jsx";
import QuickQuestions from "./components/QuickQuestions.jsx";
import { sendChatMessage } from "./api/travelApi.js";

const inputClasses =
  "bg-paper dark:bg-[#0F1F1D] text-ink dark:text-[#EDE6D6] border border-[#DCD3BC] dark:border-[#28433D] rounded-lg px-2.5 py-2 text-sm outline-none";

export default function App() {
  const [theme, setTheme] = useState("light");
  const [page, setPage] = useState("home");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Namaste! I'm TravelMate AI ✈️ Tell me where you're starting from and where you'd like to go, or just ask me anything travel-related.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [days, setDays] = useState("2");
  const [budgetTier, setBudgetTier] = useState("Medium");
  const scrollRef = useRef(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

  async function handleSend(text) {
    const trimmed = (text ?? input).trim();
    if (!trimmed || loading) return;
    const newMessages = [...messages, { role: "user", content: trimmed }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    try {
      const { reply, session_id } = await sendChatMessage(trimmed, sessionId, messages);
      setSessionId(session_id);
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, something went wrong reaching the server. Is the Flask backend running?" },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleGenerate() {
    const parts = [];
    if (from) parts.push(`starting from ${from}`);
    if (to) parts.push(`to ${to}`);
    const prompt = `Plan a ${days}-day trip ${parts.join(" ")}. My hotel budget preference is ${budgetTier}. Include attractions, a day-by-day itinerary, hotel suggestions, an estimated total budget, local food to try, best time to visit, and travel tips.`;
    setPage("planner");
    handleSend(prompt);
  }

  return (
    <div className="flex w-screen h-screen bg-paper dark:bg-[#0F1F1D] text-ink dark:text-[#EDE6D6]">
      <Sidebar page={page} setPage={setPage} theme={theme} toggleTheme={() => setTheme(theme === "light" ? "dark" : "light")} />

      <main className="flex-1 flex flex-col min-w-0">
        {page === "home" && <HomePage setPage={setPage} />}
        {page === "about" && <AboutPage />}
        {page === "contact" && <ContactPage />}

        {page === "planner" && (
          <div className="flex flex-col h-full min-h-0">
            <div className="px-6 py-4 flex items-center justify-between border-b border-[#DCD3BC] dark:border-[#28433D]">
              <div>
                <div className="font-display text-xl">Trip Planner</div>
                <div className="text-xs text-[#5B6B63] dark:text-[#A9B8B0] font-body">
                  Ask anything, or fill in the quick form below
                </div>
              </div>
              <Plane size={20} className="text-marigold" />
            </div>

            <div className="mx-6 mt-4 p-3 rounded-xl flex flex-wrap gap-2 items-end font-body bg-white dark:bg-[#16302C] border border-[#DCD3BC] dark:border-[#28433D]">
              <LabeledInput label="From">
                <input className={inputClasses} value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Visakhapatnam" />
              </LabeledInput>
              <LabeledInput label="To">
                <input className={inputClasses} value={to} onChange={(e) => setTo(e.target.value)} placeholder="Goa" />
              </LabeledInput>
              <LabeledInput label="Days">
                <select className={inputClasses} value={days} onChange={(e) => setDays(e.target.value)}>
                  <option value="1">1 Day</option>
                  <option value="2">2 Days</option>
                  <option value="3">3 Days</option>
                </select>
              </LabeledInput>
              <LabeledInput label="Hotel Budget">
                <select className={inputClasses} value={budgetTier} onChange={(e) => setBudgetTier(e.target.value)}>
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </LabeledInput>
              <button
                onClick={handleGenerate}
                className="px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-1.5 bg-marigold text-[#241a05]"
              >
                <Sparkles size={15} /> Generate
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-4 space-y-4 min-h-0">
              {messages.map((m, i) => (
                <ChatBubble key={i} role={m.role} content={m.content} />
              ))}
              {loading && <TypingBubble />}
            </div>

            <QuickQuestions onPick={handleSend} />

            <div className="px-6 py-4 flex items-center gap-2 border-t border-[#DCD3BC] dark:border-[#28433D]">
              <input
                className={`${inputClasses} flex-1`}
                style={{ padding: "12px 14px", borderRadius: 12 }}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Ask TravelMate AI about your next trip..."
              />
              <button
                onClick={() => handleSend()}
                disabled={loading}
                className="p-3 rounded-xl bg-teal dark:bg-[#3E8E8E] text-[#FBF6E9] dark:text-[#0F1F1D] disabled:opacity-60"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function LabeledInput({ label, children }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] uppercase tracking-wide text-[#5B6B63] dark:text-[#A9B8B0] font-body">{label}</span>
      {children}
    </div>
  );
}

function HomePage({ setPage }) {
  const features = [
    { icon: MapPin, title: "Attractions", desc: "Famous tourist spots for any destination" },
    { icon: Clock, title: "Itineraries", desc: "1, 2 or 3-day plans, built around your pace" },
    { icon: Hotel, title: "Hotels", desc: "Low, Medium & High budget picks" },
    { icon: Wallet, title: "Budget", desc: "Realistic total trip cost estimates" },
    { icon: Utensils, title: "Local Food", desc: "Dishes you shouldn't leave without trying" },
    { icon: Compass, title: "Travel Tips", desc: "Practical, on-the-ground advice" },
  ];
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="px-10 py-14 max-w-3xl font-body">
        <div className="text-xs uppercase tracking-[0.2em] mb-3 text-marigold">✈ Your next trip, mapped out</div>
        <h1 className="font-display text-4xl md:text-5xl mb-4 leading-tight">
          Plan trips the way a well-traveled friend would.
        </h1>
        <p className="text-base mb-8 text-[#5B6B63] dark:text-[#A9B8B0] max-w-lg">
          Tell TravelMate AI where you're headed — it'll sketch the itinerary, shortlist hotels
          for your budget, estimate costs, and tell you what to eat.
        </p>
        <button
          onClick={() => setPage("planner")}
          className="px-5 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 bg-teal dark:bg-[#3E8E8E] text-[#FBF6E9] dark:text-[#0F1F1D]"
        >
          <MessageCircle size={16} /> Start planning
        </button>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-12">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="p-4 rounded-xl bg-white dark:bg-[#16302C] border border-[#DCD3BC] dark:border-[#28433D]">
                <Icon size={18} className="mb-2 text-teal dark:text-[#3E8E8E]" />
                <div className="text-sm font-semibold mb-0.5">{f.title}</div>
                <div className="text-xs text-[#5B6B63] dark:text-[#A9B8B0]">{f.desc}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function AboutPage() {
  return (
    <div className="flex-1 overflow-y-auto px-10 py-14 max-w-2xl font-body">
      <h1 className="font-display text-3xl mb-4">About TravelMate AI</h1>
      <p className="text-sm mb-4 text-[#5B6B63] dark:text-[#A9B8B0] leading-relaxed">
        TravelMate AI is a chatbot built to make trip planning less overwhelming. Instead of
        juggling ten browser tabs, you get attractions, itineraries, hotel picks by budget,
        cost estimates, local food recommendations, and practical tips — all in one conversation.
      </p>
      <div className="mt-6 p-4 rounded-xl bg-white dark:bg-[#16302C] border border-[#DCD3BC] dark:border-[#28433D]">
        <div className="text-xs uppercase tracking-wide mb-2 text-marigold">Stack</div>
        <div className="text-sm">React.js · Tailwind CSS · Flask · MySQL (optional) · Gemini API</div>
      </div>
    </div>
  );
}

function ContactPage() {
  return (
    <div className="flex-1 overflow-y-auto px-10 py-14 max-w-2xl font-body">
      <h1 className="font-display text-3xl mb-4">Contact</h1>
      <p className="text-sm mb-6 text-[#5B6B63] dark:text-[#A9B8B0] leading-relaxed">
        Have feedback, found a bug, or want a feature added? Reach out below.
      </p>
      <div className="flex flex-col gap-3 max-w-sm">
        <input className={inputClasses} placeholder="Your name" />
        <input className={inputClasses} placeholder="Your email" />
        <textarea className={inputClasses} rows={4} placeholder="Message" />
        <button className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-marigold text-[#241a05]">Send message</button>
      </div>
    </div>
  );
}
