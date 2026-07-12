import "server-only";

import { getCurrentUser } from "@/lib/appwrite/server";
import { getBusinessByOwner } from "@/lib/data";
import type { Business } from "@/lib/types";
import type { Models } from "node-appwrite";

/** The signed-in user and their business (each owner has one), or nulls. */
export async function currentBusiness(): Promise<{
  user: Models.User<Models.Preferences> | null;
  business: Business | null;
}> {
  const user = await getCurrentUser();
  if (!user) return { user: null, business: null };
  const business = await getBusinessByOwner(user.$id);
  return { user, business };
}
