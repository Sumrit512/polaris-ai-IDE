"use client";

import { useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useConvexUser } from "@/hooks/useConevexUser";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Circle } from "lucide-react";

export default function DashboardPage() {
  const userId = useConvexUser();

  const profile = useQuery(
    api.profiles.get,
    userId ? { userId: userId as any } : "skip"
  );

  const tasks = useQuery(
    api.tasks.getByUser,
    userId ? { userId: userId as any } : "skip"
  );

  const matches = useQuery(
    api.eligibility.matchUniversities,
    userId ? { userId: userId as any } : "skip"
  );

  const generateTasks = useMutation(api.tasks.generateFromEligibility);
  const toggleTask = useMutation(api.tasks.toggle);

  useEffect(() => {
    if (!userId || !profile) return;
    generateTasks({ userId: userId as any });
  }, [userId, profile, generateTasks]);

  if (!profile || !tasks) return null;

  const completed = tasks.filter(t => t.status === "completed").length;
  const percent = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-background p-6 space-y-6">

      <div>
        <h1 className="text-2xl font-semibold">Welcome back 👋</h1>
        <p className="text-muted-foreground">
          Your personalized study abroad roadmap
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-5">

        <Card className="p-5 space-y-2">
          <h2 className="font-medium">🎯 Your Plan</h2>
          <Info label="Degree" value={profile.targetDegree} />
          <Info label="Field" value={profile.fieldOfStudy} />
          <Info label="Countries" value={profile.preferredCountries?.join(", ")} />
        </Card>

        <Card className="p-5 space-y-4">
          <h2 className="font-medium">📊 Readiness</h2>
          <Progress value={percent} />
          <p className="text-sm text-muted-foreground">
            {completed} of {tasks.length} tasks completed
          </p>
        </Card>

        <Card className="p-5 space-y-2">
          <h2 className="font-medium">🔥 Profile Strength</h2>
          <Progress value={percent} />
          <Badge variant="secondary">{percent}% ready</Badge>
        </Card>
      </div>

      <Card className="p-5 space-y-3">
        <h2 className="font-medium text-lg">📌 Your Action Plan</h2>

        {tasks.map(task => (
          <div
            key={task._id}
            onClick={() => toggleTask({ taskId: task._id })}
            className="flex items-center gap-3 border rounded-lg p-3 cursor-pointer hover:bg-muted"
          >
            {task.status === "completed"
              ? <CheckCircle2 className="text-green-500" />
              : <Circle className="text-muted-foreground" />
            }

            <div className="flex-1">
              <p className={task.status === "completed" ? "line-through text-muted-foreground" : ""}>
                {task.title}
              </p>
              <p className="text-xs text-muted-foreground">{task.description}</p>
            </div>

            <Badge variant={task.status === "completed" ? "secondary" : "outline"}>
              {task.status}
            </Badge>
          </div>
        ))}
      </Card>

      <Card className="p-5 space-y-3">
        <h2 className="font-medium text-lg">🎓 Eligible universities</h2>

        {!matches?.length && (
          <p className="text-sm text-muted-foreground">
            No universities currently match your profile. Complete tasks to unlock options.
          </p>
        )}

        {matches?.map(u => (
          <div key={u._id} className="border rounded-lg p-3">
            <p className="font-medium">{u.name}</p>
            <p className="text-sm text-muted-foreground">
              {u.country} • {u.rankingBand}
            </p>
          </div>
        ))}
      </Card>

    </div>
  );
}

function Info({ label, value }: any) {
  if (!value) return null;
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
