"use client";

import Image from "next/image";
import { ErrorState } from "@/components/shared/error-state";
import { Spinner } from "@/components/ui/spinner";
import { useGetCategoriesQuery } from "@/store/api/auth/auth-api";

export default function TestApiPage() {
  const { data, error, isLoading, isFetching, refetch } = useGetCategoriesQuery();

  if (isLoading) return <Spinner className="m-10 size-6 text-primary" />;

  const categories = data?.data.categories ?? [];

  return (
    <main className="space-y-4 p-10">
      <h1 className="text-2xl font-bold">Categories API test</h1>

      {error && <ErrorState className="border" onRetry={refetch} isRetrying={isFetching} />}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {categories.map((category) => (
          <div key={category.categoryId} className="rounded-lg border p-4">
            <div className="relative h-32 w-full overflow-hidden rounded">
              <Image
                src={category.imageUrl ? category.imageUrl : "/placeholder-image.jpg"}
                alt={category.name}
                fill
                sizes="(min-width: 768px) 25vw, 50vw"
                className="object-fit"
              />
            </div>
            <p className="mt-3 font-medium">{category.name}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
