"use client";

import { useConvexUser } from "@/hooks/useConevexUser";
import { ProfileGate } from "@/components/ProfileGate";

export function AppBootstrap({ children }: { children: React.ReactNode }) {
  const convexUserId = useConvexUser();

  if (!convexUserId) return null; // or loading screen

  return (
    <>
      <ProfileGate userId={convexUserId} />
      {children}
    </>
  );
}
