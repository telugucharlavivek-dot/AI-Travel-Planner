import React from "react";

export const QUICK_QUESTIONS = [
  "Plan a 2-day trip to Hyderabad",
  "Suggest tourist places in Vizag",
  "What is the best time to visit Goa?",
  "Recommend budget hotels in Ooty",
  "Plan a family trip under ₹10,000",
  "What are the famous foods in Chennai?",
];

export default function QuickQuestions({ onPick }) {
  return (
    <div className="px-6 pb-2 flex flex-wrap gap-2">
      {QUICK_QUESTIONS.map((q) => (
        <button
          key={q}
          onClick={() => onPick(q)}
          className="text-xs px-3 py-1.5 rounded-full font-body bg-[#EFE7D2] dark:bg-[#1D3B35] text-teal dark:text-[#3E8E8E] border border-[#DCD3BC] dark:border-[#28433D] hover:-translate-y-0.5 transition-transform"
        >
          {q}
        </button>
      ))}
    </div>
  );
}
