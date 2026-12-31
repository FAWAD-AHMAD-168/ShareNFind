"use client";

import Image from "next/image";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

type ImageCarouselProps = {
  images: string[];
  title: string;
};

export function ImageCarousel({ images, title }: ImageCarouselProps) {
  const hasMany = images.length > 1;

  return (
    <Carousel opts={{ loop: hasMany }} aria-label={`Photos of ${title}`} className="w-full">
      <CarouselContent>
        {images.map((url, index) => (
          <CarouselItem key={url}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border bg-muted">
              <Image
                src={url}
                alt={`${title}, photo ${index + 1}`}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-contain"
              />
              {hasMany && (
                <span className="absolute right-3 bottom-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium">
                  {index + 1} / {images.length}
                </span>
              )}
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      {hasMany && (
        <>
          <CarouselPrevious className="left-3" />
          <CarouselNext className="right-3" />
        </>
      )}
    </Carousel>
  );
}
