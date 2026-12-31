"use client";

import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useGetCategoriesQuery } from "@/store/api/categories/categories-api";
import type { ItemFilters } from "@/types/item-listings";

import { BORROWING_OPTIONS, DEFAULT_FILTERS, MAX_FEE_FILTER, ORDER_OPTIONS, USAGE_OPTIONS } from "../constants";
import { toItemsUrl } from "../filters";

type FilterSelectProps<T extends string> = {
  label: string;
  value: T;
  options: { label: string; value: T }[];
  onChange: (value: T) => void;
};

function FilterSelect<T extends string>({ label, value, options, onChange }: FilterSelectProps<T>) {
  return (
    <Select
      items={options}
      value={value}
      onValueChange={(newValue) => {
        if (newValue) onChange(newValue as T);
      }}
    >
      <SelectTrigger aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

const toFee = (value: string) => (value === "" ? undefined : Number(value));

type ItemFiltersFormProps = {
  filters: ItemFilters;
  onChange: (changes: Partial<ItemFilters>) => void;
  onClear: () => void;
};

export function ItemFiltersForm({ filters, onChange, onClear }: ItemFiltersFormProps) {
  const { data } = useGetCategoriesQuery();
  const [keyword, setKeyword] = useState(filters.keyword);
  const [minFee, setMinFee] = useState(filters.minFee?.toString() ?? "");
  const [maxFee, setMaxFee] = useState(filters.maxFee?.toString() ?? "");
  const [feeError, setFeeError] = useState("");

  const categoryOptions = [
    { label: "All categories", value: "all" },
    ...(data?.data.categories ?? []).map(({ name, slug }) => ({ label: name, value: slug })),
  ];

  const isFiltered = toItemsUrl({ ...filters, page: 1 }) !== toItemsUrl(DEFAULT_FILTERS);

  // The dropdowns apply immediately. Search and fees apply with the button or Enter.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const min = toFee(minFee);
    const max = toFee(maxFee);

    if ([min, max].some((fee) => fee !== undefined && (!Number.isInteger(fee) || fee < 0 || fee > MAX_FEE_FILTER))) {
      setFeeError(`Enter whole numbers from 0 to ${MAX_FEE_FILTER}`);
      return;
    }
    if (min !== undefined && max !== undefined && max < min) {
      setFeeError("The highest fee can't be less than the lowest fee");
      return;
    }

    setFeeError("");
    onChange({ keyword: keyword.trim(), minFee: min, maxFee: max });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3 rounded-xl border bg-card p-4">
      <InputGroup>
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          aria-label="Search items"
          placeholder="Search by title"
          maxLength={50}
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
        />
      </InputGroup>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <FilterSelect
          label="Category"
          value={filters.category}
          options={categoryOptions}
          onChange={(category) => onChange({ category })}
        />
        <FilterSelect
          label="Where it can be used"
          value={filters.usageType}
          options={[{ label: "Used anywhere or on campus", value: "ALL" as const }, ...USAGE_OPTIONS]}
          onChange={(usageType) => onChange({ usageType })}
        />
        <FilterSelect
          label="Free or paid"
          value={filters.borrowingType}
          options={[{ label: "Free and paid", value: "ALL" as const }, ...BORROWING_OPTIONS]}
          onChange={(borrowingType) => onChange({ borrowingType })}
        />
        <FilterSelect
          label="Sort by"
          value={filters.orderBy}
          options={ORDER_OPTIONS}
          onChange={(orderBy) => onChange({ orderBy })}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          type="number"
          min={0}
          aria-label="Lowest fee"
          aria-invalid={Boolean(feeError)}
          placeholder="Min fee (Rs.)"
          className="w-36"
          value={minFee}
          onChange={(event) => setMinFee(event.target.value)}
        />
        <Input
          type="number"
          min={0}
          aria-label="Highest fee"
          aria-invalid={Boolean(feeError)}
          placeholder="Max fee (Rs.)"
          className="w-36"
          value={maxFee}
          onChange={(event) => setMaxFee(event.target.value)}
        />
        <div className="ml-auto flex gap-3">
          {isFiltered && (
            <Button type="button" variant="ghost" onClick={onClear}>
              Clear filters
            </Button>
          )}
          <Button type="submit">Search</Button>
        </div>
      </div>

      {feeError && (
        <p role="alert" className="text-sm text-destructive">
          {feeError}
        </p>
      )}
    </form>
  );
}
