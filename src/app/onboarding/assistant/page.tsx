"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useConvexUser } from "@/hooks/useConevexUser";
import type { Id } from "../../../../convex/_generated/dataModel";
import { useRouter } from "next/navigation";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Volume2, VolumeX } from "lucide-react";
import { CountryMultiSelect } from "@/components/CountryMultiSelect";

import { speak } from "@/lib/voice";
import { assistantQuestions } from "./questions";

export default function AssistantOnboarding() {
  const router = useRouter();
  const userId = useConvexUser() as Id<"users"> | null;

  const profile = useQuery(api.profiles.get, userId ? { userId } : "skip");
  const session = useQuery(api.assistantSessions.get, userId ? { userId } : "skip");

  const saveSession = useMutation(api.assistantSessions.upsert);
  const upsertProfile = useMutation(api.profiles.upsert);
  const markCompleted = useMutation(api.profiles.markCompleted);
  const setStage = useMutation(api.stages.set);

  // ✅ TASK ENGINE
 const generateTasks = useMutation(api.tasks.generateFromEligibility);


  const [messages, setMessages] = useState<any[]>([]);
  const [step, setStep] = useState(0);
  const [input, setInput] = useState("");
  const [muted, setMuted] = useState(false);
  const [multi, setMulti] = useState<string[]>([]);
  const [budget, setBudget] = useState({ min: 100000, max: 500000 });

  const bottomRef = useRef<HTMLDivElement>(null);
  const q = assistantQuestions[step];

  /* ---------------- HARD EXIT WHEN COMPLETED ---------------- */

  useEffect(() => {
    if (profile?.completed) {
      router.replace("/dashboard");
    }
  }, [profile, router]);

  /* ---------------- Restore session ---------------- */

  useEffect(() => {
    if (!session) return;
    setMessages(session.history);
    setMuted(session.muted);
    setStep(session.step ?? 0);
  }, [session]);

  /* ---------------- Init ---------------- */

  useEffect(() => {
    if (!userId || session !== null) return;

    const first = { role: "assistant", content: assistantQuestions[0].text };

    saveSession({
      userId,
      step: 0,
      history: [first],
      muted: false,
    });

    setMessages([first]);
    speak(first.content, false);
  }, [session, userId, saveSession]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!userId || !q) return null;

  /* ---------------- Helpers ---------------- */

  function getDynamicOptions() {
    if (q.options) return q.options;

    if (q.dynamicOptionsFrom && q.optionsMap) {
      const prev = (profile as any)?.[q.dynamicOptionsFrom];
      return q.optionsMap[prev] ?? [];
    }

    if (q.optionsMapFrom && q.optionsMap) {
      const prev = (profile as any)?.[q.optionsMapFrom];
      return q.optionsMap[prev] ?? [];
    }

    return [];
  }

  function formatINR(n: number) {
    return n.toLocaleString("en-IN");
  }

  /* ---------------- Submit ---------------- */

  async function submitAnswer(value: any) {
    if (!userId) return;

    let finalValue: any = value;

    if (q.type === "calendar") {
      if (q.mode === "year") finalValue = Number(String(value).slice(0, 4));
      if (q.mode === "month-year") finalValue = String(value);
    }

    if (q.type === "budget-range") {
      finalValue = { min: value.min, max: value.max };
    }

    const userMsg = {
      role: "user",
      content:
        q.type === "budget-range"
          ? `₹${formatINR(value.min)} - ₹${formatINR(value.max)}`
          : String(value),
    };

    const nextQ = assistantQuestions[step + 1];

    const nextMessages = [
      ...messages,
      userMsg,
      nextQ
        ? { role: "assistant", content: nextQ.text }
        : { role: "assistant", content: "You're all set! 🎉 Preparing your dashboard..." },
    ];

    setMessages(nextMessages);

    await upsertProfile({
      userId,
      data: {
        [q.id]: finalValue,
        onboardingStep: step + 1,
        onboardingMode: "assistant",
      },
    });

    await saveSession({
      userId,
      step: step + 1,
      history: nextMessages,
      muted,
    });

    if (nextQ && !muted) speak(nextQ.text, false);

    /* ---------- ✅ FINISH PIPELINE ---------- */
   if (!nextQ) {
  await markCompleted({ userId });
  await setStage({ userId, stage: 2 });

  await generateTasks({ userId }); // ✅ auto build tasks

  setTimeout(() => {
    router.replace("/dashboard");
  }, 1200);

  return;
}


    setInput("");
    setMulti([]);
    setBudget({ min: 100000, max: 500000 });
    setStep((s) => s + 1);
  }

  function toggleMute() {
    if (!userId) return;
    const next = !muted;
    setMuted(next);
    saveSession({ userId, step, history: messages, muted: next });
    if (next) speechSynthesis.cancel();
  }

  const options = getDynamicOptions();

  /* ---------------- UI ---------------- */

  return (
    <div className="min-h-screen flex justify-center bg-background p-4">
      <Card className="w-full max-w-4xl h-[90vh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <div>
            <h1 className="text-lg font-semibold">AI Counsellor</h1>
            <p className="text-sm text-muted-foreground">
              Study abroad onboarding assistant
            </p>
          </div>

          <Button type="button" variant="ghost" size="icon" onClick={toggleMute}>
            {muted ? <VolumeX /> : <Volume2 />}
          </Button>
        </div>

        {/* Chat */}
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full px-6 py-6">
            <div className="flex flex-col gap-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "assistant" ? "justify-start" : "justify-end"}`}>
                  <div
                    className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm
                    ${m.role === "assistant" ? "bg-muted" : "bg-primary text-primary-foreground"}`}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>
          </ScrollArea>
        </div>

        {/* Controls */}
        <div className="p-4 border-t space-y-3">

          {q.type === "budget-range" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <Input
                  type="number"
                  min={100000}
                  value={budget.min}
                  onChange={(e) => setBudget(b => ({ ...b, min: Number(e.target.value) }))}
                />
                <Input
                  type="number"
                  min={100000}
                  value={budget.max}
                  onChange={(e) => setBudget(b => ({ ...b, max: Number(e.target.value) }))}
                />
              </div>
              <Button onClick={() => submitAnswer(budget)}>Continue</Button>
            </div>
          )}

          {q.type === "select" && (
            <div className="flex flex-wrap gap-2">
              {options.map((opt) => (
                <Button key={opt} variant="outline" onClick={() => submitAnswer(opt)}>
                  {opt}
                </Button>
              ))}
            </div>
          )}

          {q.type === "multi-select" && (
            <div className="space-y-3">
              <CountryMultiSelect value={multi} onChange={setMulti} />
              <Button onClick={() => submitAnswer(multi)} disabled={multi.length === 0}>
                Continue
              </Button>
            </div>
          )}

          {(q.type === "text" || q.allowOtherText) && (
            <div className="flex gap-2">
              <Input value={input} onChange={(e) => setInput(e.target.value)} />
              <Button onClick={() => submitAnswer(input)} disabled={!input.trim()}>
                Send
              </Button>
            </div>
          )}

          {q.type === "calendar" && (
            <div className="flex gap-2">
              <Input type="month" value={input} onChange={(e) => setInput(e.target.value)} />
              <Button onClick={() => submitAnswer(input)} disabled={!input}>Continue</Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
