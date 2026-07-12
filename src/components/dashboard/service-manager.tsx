"use client";

import { useRef, useState, useTransition } from "react";
import { Clock, Pencil, Plus, Trash2 } from "lucide-react";
import { addService, editService, removeService } from "@/lib/actions/services";
import { Button } from "@/components/ui/button";
import { Field, FormError, inputClass, textareaClass } from "@/components/ui/form";
import { formatPrice } from "@/lib/utils";
import type { Service } from "@/lib/types";

function ServiceFields({ service }: { service?: Service }) {
  return (
    <>
      <Field label="Service name" htmlFor={`name-${service?.$id ?? "new"}`}>
        <input
          id={`name-${service?.$id ?? "new"}`}
          name="name"
          required
          defaultValue={service?.name ?? ""}
          placeholder="Haircut"
          className={inputClass}
        />
      </Field>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Duration" hint="min">
          <input name="durationMin" type="number" min={1} max={1440} required defaultValue={service?.durationMin ?? 30} className={inputClass} />
        </Field>
        <Field label="Price">
          <input name="price" type="number" min={0} step="0.01" required defaultValue={service?.price ?? 0} className={inputClass} />
        </Field>
        <Field label="Buffer" hint="min after">
          <input name="bufferMin" type="number" min={0} max={1440} defaultValue={service?.bufferMin ?? 0} className={inputClass} />
        </Field>
      </div>
      <Field label="Description (optional)">
        <textarea name="description" rows={2} defaultValue={service?.description ?? ""} className={textareaClass} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" defaultChecked={service?.active ?? true} className="size-4 accent-[var(--color-brand)]" />
        Bookable (visible on your public page)
      </label>
    </>
  );
}

function AddService() {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function handleAdd(formData: FormData) {
    startTransition(async () => {
      const res = await addService({}, formData);
      if (res.ok) {
        formRef.current?.reset();
        setError(undefined);
      } else {
        setError(res.error);
      }
    });
  }

  return (
    <form ref={formRef} action={handleAdd} className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
      <h2 className="font-display text-lg font-semibold">Add a service</h2>
      <ServiceFields />
      <FormError message={error} />
      <div>
        <Button type="submit" disabled={pending}>
          <Plus className="size-4" />
          {pending ? "Adding…" : "Add service"}
        </Button>
      </div>
    </form>
  );
}

function ServiceRow({ service }: { service: Service }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function handleEdit(formData: FormData) {
    startTransition(async () => {
      const res = await editService({}, formData);
      if (res.ok) {
        setEditing(false);
        setError(undefined);
      } else {
        setError(res.error);
      }
    });
  }

  if (editing) {
    return (
      <form action={handleEdit} className="flex flex-col gap-4 rounded-2xl border border-brand/40 bg-surface p-5">
        <input type="hidden" name="id" value={service.$id} />
        <ServiceFields service={service} />
        <FormError message={error} />
        <div className="flex gap-2">
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "Saving…" : "Save"}
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => setEditing(false)}>
            Cancel
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p className="truncate font-medium">{service.name}</p>
          {service.active === false && (
            <span className="rounded-full bg-canvas px-2 py-0.5 text-xs text-ink-soft">Hidden</span>
          )}
        </div>
        <p className="mt-0.5 flex items-center gap-3 text-sm text-ink-soft">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" />
            {service.durationMin} min
          </span>
          <span>{formatPrice(service.price, service.currency)}</span>
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => setEditing(true)}
          aria-label="Edit service"
          className="grid size-9 place-items-center rounded-lg text-ink-soft hover:bg-canvas hover:text-ink"
        >
          <Pencil className="size-4" />
        </button>
        <form action={removeService}>
          <input type="hidden" name="id" value={service.$id} />
          <button
            type="submit"
            aria-label="Delete service"
            className="grid size-9 place-items-center rounded-lg text-ink-soft hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="size-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

export function ServiceManager({ services }: { services: Service[] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-start">
      <AddService />
      <div className="flex flex-col gap-3">
        {services.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-ink-soft">
            No services yet. Add your first one to start taking bookings.
          </p>
        ) : (
          services.map((s) => <ServiceRow key={s.$id} service={s} />)
        )}
      </div>
    </div>
  );
}
