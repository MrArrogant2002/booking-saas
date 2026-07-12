"use client";

import { useActionState, useState } from "react";
import { saveBusiness } from "@/lib/actions/business";
import { COMMON_TIMEZONES } from "@/lib/timezones";
import { Button } from "@/components/ui/button";
import { Field, FormError, inputClass, textareaClass } from "@/components/ui/form";
import type { FormState } from "@/lib/actions/types";
import type { Business } from "@/lib/types";

const initial: FormState = {};
const intervals = [10, 15, 20, 30, 45, 60];

function browserZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function BusinessForm({ business }: { business: Business | null }) {
  const [state, formAction, pending] = useActionState(saveBusiness, initial);
  const [zones] = useState(() => {
    const preferred = business?.timezone ?? browserZone();
    const set = new Set<string>([preferred, ...COMMON_TIMEZONES]);
    return Array.from(set);
  });
  const defaultZone = business?.timezone ?? browserZone();

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <Field label="Business name" htmlFor="name">
        <input
          id="name"
          name="name"
          required
          defaultValue={business?.name ?? ""}
          placeholder="Sharp & Co. Barbers"
          className={inputClass}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Timezone" htmlFor="timezone" hint="Used to generate booking slots.">
          <select
            id="timezone"
            name="timezone"
            defaultValue={defaultZone}
            className={inputClass}
          >
            {zones.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </Field>

        <div className="grid grid-cols-2 gap-5">
          <Field label="Currency" htmlFor="currency">
            <input
              id="currency"
              name="currency"
              defaultValue={business?.currency ?? "USD"}
              maxLength={8}
              className={inputClass}
            />
          </Field>
          <Field label="Slot step" htmlFor="slotInterval" hint="Minutes">
            <select
              id="slotInterval"
              name="slotInterval"
              defaultValue={String(business?.slotInterval ?? 30)}
              className={inputClass}
            >
              {intervals.map((n) => (
                <option key={n} value={n}>
                  {n} min
                </option>
              ))}
            </select>
          </Field>
        </div>
      </div>

      <Field label="Short description" htmlFor="description">
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={business?.description ?? ""}
          placeholder="What you do, in a sentence or two."
          className={textareaClass}
        />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Contact email" htmlFor="email">
          <input
            id="email"
            name="email"
            type="email"
            defaultValue={business?.email ?? ""}
            className={inputClass}
          />
        </Field>
        <Field label="Phone" htmlFor="phone">
          <input
            id="phone"
            name="phone"
            defaultValue={business?.phone ?? ""}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="Address" htmlFor="address">
        <input
          id="address"
          name="address"
          defaultValue={business?.address ?? ""}
          className={inputClass}
        />
      </Field>

      <FormError message={state.error} />

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : business ? "Save changes" : "Create business"}
        </Button>
        {business && (
          <span className="text-sm text-ink-soft">
            Public page: <span className="font-mono">/b/{business.slug}</span>
          </span>
        )}
      </div>
    </form>
  );
}
