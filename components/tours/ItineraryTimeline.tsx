import { BedDouble, Utensils } from "lucide-react";
import type { ItineraryDay } from "@/types/tour";

export function ItineraryTimeline({ days }: { days: ItineraryDay[] }) {
  return (
    <ol className="relative space-y-10 border-l border-line pl-8">
      {days.map((day) => (
        <li key={day.dayNumber} className="relative">
          <span className="absolute top-0 -left-[2.95rem] flex size-9 items-center justify-center rounded-full bg-navy font-display text-sm text-white ring-4 ring-ivory">
            {day.dayNumber}
          </span>
          <p className="eyebrow">Day {day.dayNumber}</p>
          <h3 className="mt-1 text-xl font-medium">{day.title}</h3>
          <p className="mt-2 leading-relaxed text-muted">{day.description}</p>
          {(day.accommodation || day.meals) && (
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              {day.accommodation && (
                <span className="inline-flex items-center gap-1.5"><BedDouble className="size-4 text-orange" />{day.accommodation}</span>
              )}
              {day.meals && (
                <span className="inline-flex items-center gap-1.5"><Utensils className="size-4 text-orange" />{day.meals}</span>
              )}
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
