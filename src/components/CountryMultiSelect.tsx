"use client";

import { useMemo, useState } from "react";
import countries from "world-countries";
import ReactCountryFlag from "react-country-flag";
import { ChevronsUpDown, Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

type Country = {
  name: string;
  code: string;
};

const ALL_COUNTRIES: Country[] = countries
  .map((c) => ({
    name: c.name.common,
    code: c.cca2,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

export function CountryMultiSelect({
  value,
  onChange,
}: {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return ALL_COUNTRIES.filter((c) =>
      c.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  function toggle(country: Country) {
    if (value.includes(country.name)) {
      onChange(value.filter((c) => c !== country.name));
    } else {
      onChange([...value, country.name]);
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          className="w-full justify-between"
        >
          {value.length === 0
            ? "Select countries"
            : `${value.length} selected`}
          <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[320px] p-0">
        <div className="p-2 border-b">
          <Input
            placeholder="Search country..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <ScrollArea className="h-72">
          <div className="p-1">
            {filtered.map((country) => {
              const selected = value.includes(country.name);

              return (
                <button
                  type="button"
                  key={country.code}
                  onClick={() => toggle(country)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted",
                    selected && "bg-muted"
                  )}
                >
                  <ReactCountryFlag
                    svg
                    countryCode={country.code}
                    style={{ width: "1.25em", height: "1.25em" }}
                  />

                  <span className="flex-1 text-left">{country.name}</span>

                  {selected && <Check className="h-4 w-4" />}
                </button>
              );
            })}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
