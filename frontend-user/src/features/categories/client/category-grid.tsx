"use client";

import Image from "next/image";
import Link from "next/link";
import { Tags } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiError } from "@/lib/get-api-error";
import { useGetCategoriesQuery } from "@/store/api/categories/categories-api";

export function CategoryGrid() {
  const { data, error, isLoading, isFetching, refetch } = useGetCategoriesQuery();
  const categories = data?.data.categories ?? [];

  function renderContent() {
    if (isLoading) {
      return (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" aria-busy="true">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="aspect-[4/3] rounded-xl" />
          ))}
        </div>
      );
    }

    if (error) {
      return (
        <ErrorState
          className="border"
          title="Couldn't load categories"
          description={getApiError(error).message}
          onRetry={refetch}
          isRetrying={isFetching}
        />
      );
    }

    if (categories.length === 0) {
      return (
        <EmptyState
          className="border"
          icon={Tags}
          title="No categories yet"
          description="Categories will show up here soon."
        />
      );
    }

    return (
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map(({ categoryId, name, slug, imageUrl }) => (
          <li key={categoryId}>
            <Link
              href={`/items?category=${slug}`}
              className="group block overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-brand"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                <Image
                  src={imageUrl}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <p className="p-3 text-sm font-medium">{name}</p>
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold">Browse by category</h2>
      {renderContent()}
    </section>
  );
}
