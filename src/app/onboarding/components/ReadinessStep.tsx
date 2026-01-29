"use client";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Form, FormField, FormItem, FormLabel, FormMessage, FormControl } from "@/components/ui/form";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

const schema = z.object({
  ieltsStatus: z.string().min(1),
  greStatus: z.string().min(1),
  sopStatus: z.string().min(1),
});

export default function ReadinessStep({ onFinish, onBack, defaultValues }: any)

 {
const form = useForm({
  resolver: zodResolver(schema),
  defaultValues: {
    ieltsStatus: defaultValues?.ieltsStatus ?? "",
    greStatus: defaultValues?.greStatus ?? "",
    sopStatus: defaultValues?.sopStatus ?? "",
  },
});


  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onFinish)} className="space-y-5">
        <h2 className="text-xl font-semibold">Exams & Readiness</h2>

        {(["ieltsStatus", "greStatus", "sopStatus"] as const).map((name) => (
          <FormField key={name} control={form.control} name={name} render={({ field }) => (
            <FormItem>
              <FormLabel>{name.replace("Status", "").toUpperCase()} status</FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>

                <FormControl><SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="Not started">Not started</SelectItem>
                  <SelectItem value="Booked">Booked</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
        ))}

      <div className="grid grid-cols-2 gap-3 pt-4 w-full">
  <Button
    type="button"
    variant="outline"
    onClick={onBack}
    className="w-full"
  >
    Back
  </Button>

  <Button
    type="submit"
    className="w-full"
  >
    Next
  </Button>
</div>


      </form>
    </Form>
  );
}
