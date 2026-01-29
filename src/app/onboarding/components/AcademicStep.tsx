"use client";

import { z } from "zod";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const STREAMS: Record<string, string[]> = {
  "High School": ["Science", "Commerce", "Arts", "Other"],
  "Diploma": ["Computer Engineering", "Mechanical Engineering", "Electrical Engineering", "Civil Engineering", "Electronics Engineering", "Other"],
  "Bachelor": ["Computer Science", "Information Technology", "Mechanical Engineering", "Electrical Engineering", "Electronics Engineering", "Civil Engineering", "Business / Commerce", "Arts / Humanities", "Other"],
  "Master": ["Computer Science", "Data Science", "MBA", "Finance", "Mechanical Engineering", "Electrical Engineering", "Psychology", "Design", "Other"],
};

const schema = z.object({
  highestEducation: z.string().min(1),
  majorType: z.string().min(1),
  customMajor: z.string().optional(),
  completionYear: z.number(),
}).superRefine((data, ctx) => {
  if (data.majorType === "Other" && (!data.customMajor || data.customMajor.length < 2)) {
    ctx.addIssue({ path: ["customMajor"], message: "Please specify your stream", code: "custom" });
  }
});

type FormData = z.infer<typeof schema>;

function detectMajorType(major?: string) {
  if (!major) return "";
  const all = Object.values(STREAMS).flat();
  return all.includes(major) ? major : "Other";
}

export default function AcademicStep({
  onNext,
  defaultValues,
}: {
  onNext: (d: any) => void;
  defaultValues?: any;
}) {
  const [open, setOpen] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      highestEducation: "",
      majorType: "",
      customMajor: "",
      completionYear: undefined,
    },
  });

  // ✅ restore saved values
  useEffect(() => {
    if (!defaultValues) return;

    form.reset({
      highestEducation: defaultValues.highestEducation ?? "",
      majorType: detectMajorType(defaultValues.major),
      customMajor:
        detectMajorType(defaultValues.major) === "Other"
          ? defaultValues.major
          : "",
      completionYear: defaultValues.completionYear ?? undefined,
    });
  }, [defaultValues, form]);

  const highestEducation = useWatch({ control: form.control, name: "highestEducation" });
  const majorType = useWatch({ control: form.control, name: "majorType" });

  function onSubmit(values: FormData) {
    const finalMajor = values.majorType === "Other" ? values.customMajor : values.majorType;
    onNext({
      highestEducation: values.highestEducation,
      major: finalMajor,
      completionYear: values.completionYear,
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 w-full">

        <h2 className="text-xl font-semibold">Academic Background</h2>

        {/* Highest education */}
        <FormField
          control={form.control}
          name="highestEducation"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Highest education level</FormLabel>
              <Select
                value={field.value}
                onValueChange={(v) => {
                  field.onChange(v);
                  form.setValue("majorType", "");
                }}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select education" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="High School">High School</SelectItem>
                  <SelectItem value="Diploma">Diploma</SelectItem>
                  <SelectItem value="Bachelor">Bachelor</SelectItem>
                  <SelectItem value="Master">Master</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Major */}
        {highestEducation && (
          <FormField
            control={form.control}
            name="majorType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Stream / Major</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select stream" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {STREAMS[highestEducation]?.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* Other major */}
        {majorType === "Other" && (
          <FormField
            control={form.control}
            name="customMajor"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Please specify</FormLabel>
                <FormControl>
                  <Input placeholder="Biotech, Psychology..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* Completion year */}
        <FormField
          control={form.control}
          name="completionYear"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Completion year</FormLabel>

              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button variant="outline" className="justify-start text-left font-normal">
                      {field.value ? format(new Date(field.value, 0), "yyyy") : "Pick a year"}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>

                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    captionLayout="dropdown"
                    fromYear={1990}
                    toYear={2035}
                    onSelect={(date) => {
                      if (date) {
                        field.onChange(date.getFullYear());
                        setOpen(false);
                      }
                    }}
                  />
                </PopoverContent>
              </Popover>

              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full">Next</Button>
      </form>
    </Form>
  );
}
