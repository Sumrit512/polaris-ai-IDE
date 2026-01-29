"use client";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormControl,
} from "@/components/ui/form";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CountryMultiSelect } from "@/components/CountryMultiSelect";


/* --------------------------- */
/* Degree -> Field mapping */
/* --------------------------- */

const FIELDS_BY_DEGREE: Record<string, string[]> = {
  Bachelor: ["Computer Science","Information Technology","Mechanical Engineering","Electrical Engineering","Civil Engineering","Business Administration","Economics","Psychology","Arts and Humanities","Biology","Other"],
  Master: ["Computer Science","Data Science","Artificial Intelligence","MBA","Finance","Mechanical Engineering","Electrical Engineering","Civil Engineering","Psychology","Design","Other"],
  MBA: ["Finance","Marketing","Human Resources","Operations Management","Business Analytics","Entrepreneurship","International Business","Other"],
  PhD: ["Computer Science","Physics","Mathematics","Economics","Psychology","Biology","Engineering","Other"],
};

/* --------------------------- */
/* Schema */
/* --------------------------- */

const schema = z
  .object({
    targetDegree: z.string().min(1),
    fieldType: z.string().min(1),
    customField: z.string().optional(),
 plannedStart: z.date().refine((val) => val instanceof Date && !isNaN(val.getTime()), {
  message: "Please select a start date",
}),
    preferredCountries: z.array(z.string()).min(1),
  })
  .superRefine((data, ctx) => {
    if (data.fieldType === "Other" && (!data.customField || data.customField.length < 2)) {
      ctx.addIssue({
        path: ["customField"],
        message: "Please specify your field",
        code: z.ZodIssueCode.custom,
      });
    }
  });

type FormData = z.infer<typeof schema>;

/* --------------------------- */
/* Helpers */
/* --------------------------- */

function detectFieldType(profile: any) {
  if (!profile?.fieldOfStudy) return "";
  const all = Object.values(FIELDS_BY_DEGREE).flat();
  return all.includes(profile.fieldOfStudy) ? profile.fieldOfStudy : "Other";
}

/* --------------------------- */
/* Component */
/* --------------------------- */

export default function GoalsStep({
  onNext,
  onBack,
  defaultValues,
}: {
  onNext: (d: any) => void;
  onBack: () => void;
  defaultValues?: any;
}) {
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      targetDegree: "",
      fieldType: "",
      customField: "",
      plannedStart: undefined,
      preferredCountries: [],
    },
  });

  /* -------- Restore saved values -------- */

  useEffect(() => {
    if (!defaultValues) return;

    const detectedField = detectFieldType(defaultValues);

    form.reset({
      targetDegree: defaultValues.targetDegree ?? "",
      fieldType: detectedField,
      customField: detectedField === "Other" ? defaultValues.fieldOfStudy : "",
      plannedStart: defaultValues.plannedStart
        ? new Date(defaultValues.plannedStart)
        : undefined,
      preferredCountries: defaultValues.preferredCountries ?? [],
    });
  }, [defaultValues, form]);

  const degree = form.watch("targetDegree");
  const fieldType = form.watch("fieldType");

  /* -------- Countries -------- */

  function addCountry(c: string) {
    if (!c.trim()) return;
    const curr = form.getValues("preferredCountries");
    if (!curr.includes(c)) {
      form.setValue("preferredCountries", [...curr, c], { shouldValidate: true });
    }
    setInput("");
  }

  /* -------- Submit -------- */

  function onSubmit(values: FormData) {
    const finalField =
      values.fieldType === "Other" ? values.customField : values.fieldType;

    onNext({
      targetDegree: values.targetDegree,
      fieldOfStudy: finalField,
      plannedStart: format(values.plannedStart, "yyyy-MM"),
      preferredCountries: values.preferredCountries,
    });
  }

  /* --------------------------- */

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5 w-full">

        <h2 className="text-xl font-semibold">Study Goals</h2>

        {/* Degree */}
        <FormField
          control={form.control}
          name="targetDegree"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Intended degree</FormLabel>
              <Select
                value={field.value}
                onValueChange={(v) => {
                  field.onChange(v);
                  form.setValue("fieldType", "");
                  form.setValue("customField", "");
                }}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select degree" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Bachelor">Bachelor</SelectItem>
                  <SelectItem value="Master">Master</SelectItem>
                  <SelectItem value="MBA">MBA</SelectItem>
                  <SelectItem value="PhD">PhD</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Field */}
        {degree && (
          <FormField
            control={form.control}
            name="fieldType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Field of study</FormLabel>
                <Select
                  value={field.value}
                  onValueChange={(v) => {
                    field.onChange(v);
                    form.setValue("customField", "");
                  }}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select field" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {FIELDS_BY_DEGREE[degree]?.map((f) => (
                      <SelectItem key={f} value={f}>{f}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* Custom field */}
        {fieldType === "Other" && (
          <FormField
            control={form.control}
            name="customField"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Please specify your field</FormLabel>
                <FormControl>
                  <Input placeholder="Eg. Biotechnology, Astrophysics..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* Planned start */}
        <FormField
          control={form.control}
          name="plannedStart"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Planned study start</FormLabel>

              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button variant="outline" className="justify-start text-left font-normal">
                      {field.value ? format(field.value, "MMMM yyyy") : "Pick month & year"}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>

                <PopoverContent className="w-auto p-0">
               <Calendar
  mode="single"
  captionLayout="dropdown"
  fromYear={2024}
  toYear={2035}
  className="month-year-picker"
  onSelect={(date) => {
    if (date) {
      // normalize to first day of selected month
      const normalized = new Date(date.getFullYear(), date.getMonth(), 1);
      field.onChange(normalized);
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

        {/* Countries */}
        <FormField
  control={form.control}
  name="preferredCountries"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Preferred countries</FormLabel>

      <CountryMultiSelect
        value={field.value}
        onChange={(v) => field.onChange(v)}
      />

      {field.value.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {field.value.map((c) => (
            <span
              key={c}
              className="px-3 py-1 text-xs rounded-full bg-muted border"
            >
              {c}
            </span>
          ))}
        </div>
      )}

      <FormMessage />
    </FormItem>
  )}
/>


        {/* Nav */}
        <div className="grid grid-cols-2 gap-3 pt-4 w-full">
          <Button type="button" variant="outline" onClick={onBack}>Back</Button>
          <Button type="submit">Next</Button>
        </div>
      </form>
    </Form>
  );
}
