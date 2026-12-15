"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [count, setCount] = useState(0);

  return (
    <main className="min-h-screen p-10 space-y-10">
      <h1 className="text-3xl font-bold">HELLO WORLD !</h1>

      {/* Variants */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Variants</h2>
        <div className="flex flex-wrap gap-3">
          <Button>Default</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
        </div>
      </section>

      {/* Sizes */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Sizes</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="xs">Extra small</Button>
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
        </div>
      </section>

      {/* Icon buttons */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Icon buttons</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="icon-xs" variant="outline">+</Button>
          <Button size="icon-sm" variant="outline">+</Button>
          <Button size="icon" variant="outline">+</Button>
          <Button size="icon-lg" variant="outline">+</Button>
        </div>
      </section>

      {/* States */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">States</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button disabled>Disabled</Button>
          <Button aria-invalid="true" variant="outline">Invalid</Button>
          <Button onClick={() => setCount((c) => c + 1)}>
            Clicked {count} times
          </Button>
        </div>
      </section>
    </main>
  );
}