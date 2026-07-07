import React from "react";
import { Home, MessageCircle, Info, Mail, Sun, Moon, Compass } from "lucide-react";

const NAV_ITEMS = [
  { id: "home", label: "Home", icon: Home },
  { id: "planner", label: "Trip Planner", icon: MessageCircle },
  { id: "about", label: "About", icon: Info },
  { id: "contact", label: "Contact", icon: Mail },
];

export default function Sidebar({ page, setPage, theme, toggleTheme }) {
  return (
    <aside className="flex flex-col h-full w-60 shrink-0 py-5 px-4 bg-white dark:bg-[#16302C] border-r border-[#DCD3BC] dark:border-[#28433D] font-body">
      <div className="flex items-center gap-2.5 px-1 mb-6">
        <Compass className="text-teal dark:text-[#3E8E8E]" size={26} />
        <div>
          <div className="font-display text-lg leading-tight text-ink dark:text-[#EDE6D6]">TravelMate</div>
          <div className="text-[11px] tracking-widest uppercase text-marigold">AI · Trip Planner</div>
        </div>
      </div>

      <nav className="flex flex-col">
        {NAV_ITEMS.map((item, idx) => {
          const Icon = item.icon;
          const active = page === item.id;
          return (
            <React.Fragment key={item.id}>
              <button
                onClick={() => setPage(item.id)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  active
                    ? "bg-[#EFE7D2] dark:bg-[#1D3B35] text-teal dark:text-[#3E8E8E] font-semibold border border-[#DCD3BC] dark:border-[#28433D]"
                    : "text-[#5B6B63] dark:text-[#A9B8B0] font-medium border border-transparent hover:opacity-80"
                }`}
              >
                <Icon size={17} />
                {item.label}
              </button>
              {idx < NAV_ITEMS.length - 1 && <div className="flight-divider mx-2.5 my-1" />}
            </React.Fragment>
          );
        })}
      </nav>

      <div className="mt-auto pt-4 flight-divider">
        <button
          onClick={toggleTheme}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm w-full border border-[#DCD3BC] dark:border-[#28433D] text-[#5B6B63] dark:text-[#A9B8B0]"
        >
          {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
          {theme === "light" ? "Dark mode" : "Light mode"}
        </button>
      </div>
    </aside>
  );
}
