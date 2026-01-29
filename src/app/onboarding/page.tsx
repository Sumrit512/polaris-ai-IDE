"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import AcademicStep from "./components/AcademicStep";
import GoalsStep from "./components/GoalsStep";
import BudgetStep from "./components/BudgetStep";
import ReadinessStep from "./components/ReadinessStep";
import OnboardingModeSelect from "./components/OnboardingModeSelect";
import { useConvexUser } from "@/hooks/useConevexUser";
import { useRouter } from "next/navigation";



export default function OnboardingPage() {
  const convexUserId = useConvexUser();
  const router = useRouter();

  const profile = useQuery(
    api.profiles.get,
    convexUserId ? { userId: convexUserId as any } : "skip"
  );

  const upsert = useMutation(api.profiles.upsert);
  const markCompleted = useMutation(api.profiles.markCompleted);
  const setStage = useMutation(api.stages.set);

  const [step, setStep] = useState<number | "mode">( "mode" );
  const [formData, setFormData] = useState<any>({});


  /* ------------------------ */
  /* Restore from backend */
  /* ------------------------ */

useEffect(() => {
  if (!profile) return;

  // only manual or fresh users are handled here
  if (profile.onboardingMode === "manual") {
    setFormData(profile);
    setStep(profile.onboardingStep || 1);
    return;
  }

  if (!profile.onboardingMode) {
    setStep("mode");
  }
}, [profile]);




  if (!convexUserId || profile === undefined) return null;

  /* ------------------------ */
  /* Mode selection */
  /* ------------------------ */

  async function chooseManual() {
    await upsert({
      userId: convexUserId as any,
      data: { onboardingMode: "manual", onboardingStep: 1 },
    });

    setStep(1);
  }

async function chooseAssistant() {
  await upsert({
    userId: convexUserId as any,
    data: { onboardingMode: "assistant" },
  });

  router.replace("/onboarding/assistant");
}


  /* ------------------------ */
  /* Manual onboarding */
  /* ------------------------ */

  async function saveAndNext(data: any) {
    const merged = { ...formData, ...data, onboardingStep: (step as number) + 1 };
    setFormData(merged);

    await upsert({
      userId: convexUserId as any,
      data: merged,
    });

    setStep((s: any) => s + 1);
  }

  async function finish(data: any) {
    const finalData = {
      ...formData,
      ...data,
      onboardingStep: 4,
      completed: true,
    };

    await upsert({ userId: convexUserId as any, data: finalData });
    await markCompleted({ userId: convexUserId as any });
    await setStage({ userId: convexUserId as any, stage: 2 });

    router.replace("/dashboard");
  }

  // ✅ If assistant mode is chosen, this page should disappear
if (profile?.onboardingMode === "assistant") {
  router.replace("/onboarding/assistant");
  return null;
}


  /* ------------------------ */
  /* UI */
  /* ------------------------ */

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-xl overflow-hidden">
        <CardHeader>
          <CardTitle>Student Onboarding</CardTitle>
          {step !== "mode" && (
            <Progress value={((step as number) / 4) * 100} />
          )}
        </CardHeader>

        <CardContent className="w-full">
          {step === "mode" && (
            <OnboardingModeSelect
              onManual={chooseManual}
              onAssistant={chooseAssistant}
            />
          )}

          {step === 1 && (
            <AcademicStep onNext={saveAndNext} defaultValues={formData} />
          )}

          {step === 2 && (
            <GoalsStep
              onNext={saveAndNext}
              onBack={() => setStep(1)}
              defaultValues={formData}
            />
          )}

          {step === 3 && (
            <BudgetStep
              onNext={saveAndNext}
              onBack={() => setStep(2)}
              defaultValues={formData}
            />
          )}

          {step === 4 && (
            <ReadinessStep
              onFinish={finish}
              onBack={() => setStep(3)}
              defaultValues={formData}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
