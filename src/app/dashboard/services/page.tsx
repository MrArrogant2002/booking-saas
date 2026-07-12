import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentBusiness } from "@/lib/session";
import { listServices } from "@/lib/data";
import { ServiceManager } from "@/components/dashboard/service-manager";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage() {
  const { business } = await currentBusiness();
  if (!business) redirect("/dashboard/business");

  const services = await listServices(business.$id);

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">Services</h1>
      <p className="mt-1 text-ink-soft">
        These are what customers choose when they book. Duration drives your slots.
      </p>
      <div className="mt-6">
        <ServiceManager services={services} />
      </div>
    </div>
  );
}
