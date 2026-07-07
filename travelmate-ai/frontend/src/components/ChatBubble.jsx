import React from "react";

export default function ChatBubble({ role, content }) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap font-body ${
          isUser
            ? "bg-teal dark:bg-[#3E8E8E] text-[#FBF6E9] dark:text-[#0F1F1D] rounded-br-sm"
            : "bg-white dark:bg-[#182F2A] text-ink dark:text-[#EDE6D6] border border-[#DCD3BC] dark:border-[#28433D] rounded-bl-sm"
        }`}
      >
        {content}
      </div>
    </div>
  );
}

/** Small typing-indicator bubble shown while waiting for the AI reply. */
export function TypingBubble() {
  return (
    <div className="flex justify-start">
      <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-white dark:bg-[#182F2A] border border-[#DCD3BC] dark:border-[#28433D] flex gap-1">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-teal dark:bg-[#3E8E8E] animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  );
}
