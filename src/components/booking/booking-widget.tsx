"use client";

import { useActionState, useMemo, useState, useTransition } from "react";
import { DateTime } from "luxon";
import { ArrowLeft, CalendarCheck, Check, Clock } from "lucide-react";
import { createBookingAction, getSlotsAction } from "@/lib/actions/bookings";
import type { Slot } from "@/lib/booking/slots";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FormError, inputClass, textareaClass } from "@/components/ui/form";
import { formatPrice, cn } from "@/lib/utils";
import type { BookingFormState } from "@/lib/actions/types";
import type { Service } from "@/lib/types";

const bookingInitial: BookingFormState = {};

type WidgetService = Pick<
  Service,
  "$id" | "name" | "description" | "durationMin" | "price" | "currency"
>;

export function BookingWidget({
  slug,
  timezone,
  services,
}: {
  slug: string;
  timezone: string;
  services: WidgetService[];
}) {
  const [serviceId, setServiceId] = useState<string | null>(
    services.length === 1 ? services[0].$id : null,
  );
  const [date, setDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selected, setSelected] = useState<Slot | null>(null);
  const [loading, startLoading] = useTransition();
  const [state, formAction, pending] = useActionState(createBookingAction, bookingInitial);

  const service = services.find((s) => s.$id === serviceId) ?? null;

  const dates = useMemo(() => {
    const start = DateTime.now().setZone(timezone).startOf("day");
    return Array.from({ length: 14 }, (_, i) => start.plus({ days: i }));
  }, [timezone]);

  function chooseService(id: string) {
    setServiceId(id);
    setDate(null);
    setSlots([]);
    setSelected(null);
  }

  function chooseDate(d: string) {
    if (!serviceId) return;
    setDate(d);
    setSelected(null);
    setSlots([]);
    startLoading(async () => {
      setSlots(await getSlotsAction(slug, serviceId, d));
    });
  }

  // ---- Confirmation ----
  if (state.ok && state.bookingId) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-accent-soft text-accent">
          <Check className="size-6" />
        </span>
        <h2 className="mt-4 font-display text-2xl font-semibold">You&apos;re booked!</h2>
        {service && selected && (
          <p className="mt-2 text-ink-soft">
            {service.name} · {DateTime.fromISO(selected.startISO).setZone(timezone).toFormat("cccc d LLL, h:mm a")}
          </p>
        )}
        <p className="mt-4 text-sm text-ink-soft">
          A confirmation is on its way. Need to change plans?
        </p>
        <a
          href={`/booking/${state.bookingId}?token=${state.cancelToken}`}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-3")}
        >
          Manage or cancel booking
        </a>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-6 sm:p-7">
      {/* Step 1 — service */}
      <div>
        <p className="eyebrow text-brand">Step 1 — Service</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {services.map((s) => (
            <button
              key={s.$id}
              type="button"
              onClick={() => chooseService(s.$id)}
              className={cn(
                "rounded-xl border p-4 text-left transition-colors",
                serviceId === s.$id ? "border-brand bg-brand-soft" : "border-line hover:border-brand/50",
              )}
            >
              <p className="font-medium">{s.name}</p>
              <p className="mt-1 flex items-center gap-3 text-sm text-ink-soft">
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3.5" />
                  {s.durationMin} min
                </span>
                <span>{formatPrice(s.price, s.currency)}</span>
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Step 2 — date */}
      {service && (
        <div className="mt-7">
          <p className="eyebrow text-brand">Step 2 — Date</p>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {dates.map((d) => {
              const key = d.toFormat("yyyy-MM-dd");
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => chooseDate(key)}
                  className={cn(
                    "flex shrink-0 flex-col items-center rounded-xl border px-3 py-2 text-center transition-colors",
                    date === key ? "border-brand bg-brand text-white" : "border-line hover:border-brand/50",
                  )}
                >
                  <span className="text-xs">{d.toFormat("ccc")}</span>
                  <span className="font-display text-lg font-semibold leading-tight">{d.toFormat("d")}</span>
                  <span className="text-xs">{d.toFormat("LLL")}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 3 — slot */}
      {service && date && (
        <div className="mt-7">
          <p className="eyebrow text-brand">Step 3 — Time</p>
          {loading ? (
            <p className="mt-3 text-sm text-ink-soft">Finding open times…</p>
          ) : slots.length === 0 ? (
            <p className="mt-3 text-sm text-ink-soft">
              No open times on this day. Try another date.
            </p>
          ) : (
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {slots.map((slot) => (
                <button
                  key={slot.startISO}
                  type="button"
                  onClick={() => setSelected(slot)}
                  className={cn(
                    "rounded-lg border px-2 py-2 text-center text-sm transition-colors",
                    selected?.startISO === slot.startISO
                      ? "border-brand bg-brand text-white"
                      : "border-line text-ink-soft hover:border-brand hover:text-brand",
                  )}
                >
                  {slot.label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 4 — details */}
      {service && selected && (
        <form action={formAction} className="mt-7 border-t border-line pt-6">
          <p className="eyebrow text-brand">Step 4 — Your details</p>
          <div className="mt-2 flex items-center gap-2 rounded-xl bg-canvas px-4 py-3 text-sm">
            <CalendarCheck className="size-4 text-brand" />
            <span className="font-medium">{service.name}</span>
            <span className="text-ink-soft">
              · {DateTime.fromISO(selected.startISO).setZone(timezone).toFormat("ccc d LLL, h:mm a")}
            </span>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="ml-auto inline-flex items-center gap-1 text-ink-soft hover:text-brand"
            >
              <ArrowLeft className="size-3.5" /> change
            </button>
          </div>

          <input type="hidden" name="slug" value={slug} />
          <input type="hidden" name="serviceId" value={service.$id} />
          <input type="hidden" name="startAt" value={selected.startISO} />

          <div className="mt-4 grid gap-4">
            <Field label="Full name" htmlFor="customerName">
              <input id="customerName" name="customerName" required className={inputClass} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Email" htmlFor="customerEmail">
                <input id="customerEmail" name="customerEmail" type="email" required className={inputClass} />
              </Field>
              <Field label="Phone (optional)" htmlFor="customerPhone">
                <input id="customerPhone" name="customerPhone" className={inputClass} />
              </Field>
            </div>
            <Field label="Notes (optional)" htmlFor="notes">
              <textarea id="notes" name="notes" rows={2} className={textareaClass} />
            </Field>
          </div>

          <FormError message={state.error} />

          <div className="mt-4">
            <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
              {pending ? "Confirming…" : "Confirm booking"}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
