"use client";

import { useActionState, useState } from "react";
import { saveAvailability } from "@/lib/actions/availability";
import { DAY_NAMES, minutesToHHMM } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { FormError, FormSuccess, inputClass } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import type { FormState } from "@/lib/actions/types";
import type { Availability } from "@/lib/types";

const initial: FormState = {};
// Display Monday → Sunday, but keep schema day indices (0 = Sunday).
const DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function AvailabilityEditor({ availability }: { availability: Availability[] }) {
  const byDay = new Map(availability.map((a) => [a.dayOfWeek, a]));
  const [state, action, pending] = useActionState(saveAvailability, initial);
  const [enabled, setEnabled] = useState<Record<number, boolean>>(() =>
    Object.fromEntries(DISPLAY_ORDER.map((d) => [d, byDay.has(d)])),
  );

  return (
    <form action={action} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
      <div className="flex flex-col gap-3">
        {DISPLAY_ORDER.map((d) => {
          const row = byDay.get(d);
          const on = enabled[d];
          return (
            <div key={d} className="flex flex-wrap items-center gap-3">
              <label className="flex w-36 items-center gap-2.5 text-sm">
                <input
                  type="checkbox"
                  name={`enabled-${d}`}
                  checked={on}
                  onChange={(e) => setEnabled((prev) => ({ ...prev, [d]: e.target.checked }))}
                  className="size-4 accent-[var(--color-brand)]"
                />
                <span className="font-medium">{DAY_NAMES[d]}</span>
              </label>
              <div className={cn("flex items-center gap-2", !on && "opacity-40")}>
                <input
                  type="time"
                  name={`start-${d}`}
                  defaultValue={minutesToHHMM(row?.startMinutes ?? 540)}
                  disabled={!on}
                  className={cn(inputClass, "h-10 w-32")}
                />
                <span className="text-ink-soft">–</span>
                <input
                  type="time"
                  name={`end-${d}`}
                  defaultValue={minutesToHHMM(row?.endMinutes ?? 1020)}
                  disabled={!on}
                  className={cn(inputClass, "h-10 w-32")}
                />
              </div>
            </div>
          );
        })}
      </div>

      <FormError message={state.error} />
      {state.ok && <FormSuccess message="Hours saved." />}

      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save hours"}
        </Button>
      </div>
    </form>
  );
}
