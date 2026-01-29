"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Bot, FormInput } from "lucide-react";

export default function OnboardingModeSelect({
  onManual,
  onAssistant,
}: {
  onManual: () => void;
  onAssistant: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-6 py-8">
      <h2 className="text-xl font-semibold">How would you like to get started?</h2>

      <p className="text-muted-foreground text-sm text-center max-w-sm">
        You can either fill the form yourself or let our AI counsellor guide you.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mt-4">

        <Card
          role="button"
          onClick={onManual}
          className="cursor-pointer hover:border-primary transition"
        >
          <CardContent className="p-6 flex flex-col items-center gap-3 text-center">
            <FormInput className="h-8 w-8 text-primary" />
            <h3 className="font-medium">Fill Manually</h3>
            <p className="text-sm text-muted-foreground">
              Step-by-step form
            </p>
          </CardContent>
        </Card>

        <Card
          role="button"
          onClick={onAssistant}
          className="cursor-pointer hover:border-green-500 transition"
        >
          <CardContent className="p-6 flex flex-col items-center gap-3 text-center">
            <Bot className="h-8 w-8 text-green-500" />
            <h3 className="font-medium">AI Counsellor</h3>
            <p className="text-sm text-muted-foreground">
              Talk naturally with AI (text + voice)
            </p>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
