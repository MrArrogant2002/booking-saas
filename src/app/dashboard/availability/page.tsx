import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentBusiness } from "@/lib/session";
import { listAvailability, listTimeOff } from "@/lib/data";
import { AvailabilityEditor } from "@/components/dashboard/availability-editor";
import { TimeOffManager } from "@/components/dashboard/timeoff-manager";

export const metadata: Metadata = { title: "Availability" };

export default async function AvailabilityPage() {
  const { business } = await currentBusiness();
  if (!business) redirect("/dashboard/business");

  const [availability, timeoff] = await Promise.all([
    listAvailability(business.$id),
    listTimeOff(business.$id),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-display text-2xl font-semibold">Availability</h1>
        <p className="mt-1 text-ink-soft">
          Set the weekly hours customers can book. One window per day.
        </p>
        <div className="mt-6">
          <AvailabilityEditor availability={availability} />
        </div>
      </div>

      <TimeOffManager timeoff={timeoff} timezone={business.timezone} />
    </div>
  );
}
