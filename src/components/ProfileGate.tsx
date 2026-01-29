"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { Id } from "../../convex/_generated/dataModel";

export function ProfileGate({ userId }: { userId: string }) {
  const router = useRouter();
  const pathname = usePathname();

  const profile = useQuery(api.profiles.get, {
    userId: userId as Id<"users">,
  });

  useEffect(() => {
    if (profile === undefined || profile === null) return;

    const isOnOnboarding = pathname.startsWith("/onboarding");

    // ❌ not completed → force onboarding
    if (!profile.completed) {
      if (!isOnOnboarding) router.replace("/onboarding");
      return;
    }

    // ✅ completed → block onboarding
    if (profile.completed && isOnOnboarding) {
      router.replace("/dashboard");
      return;
    }
  }, [profile, pathname, router]);

  return null;
}
