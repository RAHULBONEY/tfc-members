import React, { useRef, useEffect } from "react";
import { format, addDays, startOfWeek } from "date-fns";

export default function DateStrip({ selectedDate, onSelectDate }) {
  const scrollRef = useRef(null);

  // Generate next 14 days
  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = addDays(new Date(), i);
    return {
      full: d,
      dayName: format(d, "EEE"), // Mon
      dayNumber: format(d, "d"), // 10
      iso: format(d, "yyyy-MM-dd")
    };
  });

  return (
    <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar" ref={scrollRef}>
      {dates.map((dateObj) => {
        const isSelected = selectedDate === dateObj.iso;
        return (
          <button
            key={dateObj.iso}
            onClick={() => onSelectDate(dateObj.iso)}
            className={`flex flex-col items-center justify-center min-w-[60px] h-[70px] rounded-xl border transition-all ${isSelected
              ? "bg-orange-500 border-orange-500 text-white shadow-md"
              : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-500"
              }`}
          >
            <span className="text-xs font-medium uppercase">{dateObj.dayName}</span>
            <span className="text-lg font-bold">{dateObj.dayNumber}</span>
          </button>
        );
      })}
    </div>
  );
}