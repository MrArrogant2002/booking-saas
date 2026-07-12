"use client";

import { useActionState, useEffect, useRef } from "react";
import { Trash2 } from "lucide-react";
import { addTimeOff, removeTimeOff } from "@/lib/actions/availability";
import { Button } from "@/components/ui/button";
import { Field, FormError, inputClass } from "@/components/ui/form";
import { formatInstant } from "@/lib/format";
import type { FormState } from "@/lib/actions/types";
import type { TimeOff } from "@/lib/types";

const initial: FormState = {};

export function TimeOffManager({
  timeoff,
  timezone,
}: {
  timeoff: TimeOff[];
  timezone: string;
}) {
  const [state, action, pending] = useActionState(addTimeOff, initial);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok]);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
      <div>
        <h2 className="font-display text-lg font-semibold">Time off</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Block holidays or breaks. Times are in your business timezone.
        </p>
      </div>

      <form ref={formRef} action={action} className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="From" htmlFor="startAt">
            <input id="startAt" name="startAt" type="datetime-local" required className={inputClass} />
          </Field>
          <Field label="To" htmlFor="endAt">
            <input id="endAt" name="endAt" type="datetime-local" required className={inputClass} />
          </Field>
        </div>
        <Field label="Reason (optional)" htmlFor="reason">
          <input id="reason" name="reason" placeholder="Public holiday" className={inputClass} />
        </Field>
        <FormError message={state.error} />
        <div>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "Adding…" : "Add time off"}
          </Button>
        </div>
      </form>

      {timeoff.length > 0 && (
        <ul className="divide-y divide-line border-t border-line">
          {timeoff.map((t) => (
            <li key={t.$id} className="flex items-center justify-between gap-3 py-3">
              <div className="text-sm">
                <p className="font-medium">
                  {formatInstant(t.startAt, timezone)} → {formatInstant(t.endAt, timezone)}
                </p>
                {t.reason && <p className="text-ink-soft">{t.reason}</p>}
              </div>
              <form action={removeTimeOff}>
                <input type="hidden" name="id" value={t.$id} />
                <button
                  type="submit"
                  aria-label="Remove time off"
                  className="grid size-9 place-items-center rounded-lg text-ink-soft hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="size-4" />
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
