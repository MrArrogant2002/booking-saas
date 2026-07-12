import type { Metadata } from "next";
import { currentBusiness } from "@/lib/session";
import { BusinessForm } from "@/components/dashboard/business-form";

export const metadata: Metadata = { title: "Business settings" };

export default async function BusinessPage() {
  const { business } = await currentBusiness();

  return (
    <div>
      <h1 className="font-display text-2xl font-semibold">
        {business ? "Business settings" : "Set up your business"}
      </h1>
      <p className="mt-1 text-ink-soft">
        {business
          ? "Update your public details and booking settings."
          : "Tell us about your business to create your public booking page."}
      </p>

      <div className="mt-6 rounded-2xl border border-line bg-surface p-6 sm:p-7">
        <BusinessForm business={business} />
      </div>
    </div>
  );
}
