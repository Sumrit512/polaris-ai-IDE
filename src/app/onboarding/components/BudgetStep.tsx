"use client";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Form, FormField, FormItem, FormLabel, FormMessage, FormControl } from "@/components/ui/form";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

const schema = z.object({
  budgetRange: z.string().min(1),
  fundingType: z.string().min(1),
});

export default function BudgetStep({ onNext, onBack, defaultValues }: any)

 {
  const form = useForm({
  resolver: zodResolver(schema),
  defaultValues: {
    budgetRange: defaultValues?.budgetRange ?? "",
    fundingType: defaultValues?.fundingType ?? "",
  },
});


  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onNext)} className="space-y-5 w-full">
        <h2 className="text-xl font-semibold">Budget & Funding</h2>

        <FormField control={form.control} name="budgetRange" render={({ field }) => (
          <FormItem>
            <FormLabel>Budget range</FormLabel>
      <Select value={field.value} onValueChange={field.onChange}>

              <FormControl><SelectTrigger><SelectValue placeholder="Select budget" /></SelectTrigger></FormControl>
              <SelectContent>
                <SelectItem value="Low">Low</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="High">High</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )} />

        <FormField control={form.control} name="fundingType" render={({ field }) => (
          <FormItem>
            <FormLabel>Funding type</FormLabel>
        <Select value={field.value} onValueChange={field.onChange}>
  <FormControl>
    <SelectTrigger>
      <SelectValue placeholder="Select budget" />
    </SelectTrigger>
  </FormControl>

              <SelectContent>
                <SelectItem value="Self">Self funded</SelectItem>
                <SelectItem value="Loan">Loan</SelectItem>
                <SelectItem value="Scholarship">Scholarship dependent</SelectItem>
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )} />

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
