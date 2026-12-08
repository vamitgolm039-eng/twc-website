"use server";

import { logActivity } from "@/lib/activity";
import { getStaff } from "@/lib/auth";

/** Notes a completed sign-in (or a newly set-up authenticator app) in the Activity log. */
export async function recordTwoStep(mode: "setup" | "verify") {
  const staff = await getStaff();
  if (!staff || staff === "no-role") return;
  await logActivity(staff, mode === "setup" ? "turned on two-step login" : "signed in", "Account");
}
