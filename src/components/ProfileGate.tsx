"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Id } from "../../convex/_generated/dataModel";

export function ProfileGate({ userId }: { userId: string }) {
  const router = useRouter();
  const profile = useQuery(api.profiles.get, { userId: userId as Id<"users"> });

  useEffect(() => {
    if (profile === undefined) return;

    if (!profile || !profile.completed) {
      router.replace("/onboarding");
    } else {
      router.replace("/dashboard");
    }
  }, [profile]);

  return null;
}
