"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";

export function useConvexUser() {
  const { userId, isSignedIn } = useAuth();
  const getOrCreate = useMutation(api.users.getOrCreate);

  const [convexUserId, setConvexUserId] = useState<string | null>(null);

  useEffect(() => {
    if (!isSignedIn || !userId) return;

    (async () => {
      const id = await getOrCreate({ clerkId: userId });
      setConvexUserId(id);
    })();
  }, [isSignedIn, userId]);

  return convexUserId;
}
