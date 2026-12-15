import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    // layout
    "group/button inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap select-none cursor-pointer",
    // shape: pill buttons with a 2px border, like the design's .btn
    "rounded-full border-2 border-transparent font-semibold",
    // motion: colour + shadow on hover (no lift)
    "transition-[box-shadow,background-color,color] duration-150",
    "hover:shadow-brand",
    // focus: 3px soft green outline with a 2px gap
    "outline-none focus-visible:outline-solid focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring/25",
    // disabled
    "disabled:pointer-events-none disabled:opacity-45 disabled:shadow-none",
    "data-[disabled]:pointer-events-none data-[disabled]:opacity-45",
    // invalid
    "aria-invalid:border-destructive",
    // icons
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(" "),
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-dark",
        secondary: "bg-secondary text-secondary-foreground",
        outline: "border-primary bg-transparent text-primary hover:bg-primary-soft",
        ghost: "text-primary hover:bg-primary-soft hover:shadow-none",
        destructive: "bg-destructive text-white hover:bg-destructive/90 focus-visible:outline-destructive/25",
        link: "h-auto px-0 text-primary underline-offset-4 hover:underline hover:shadow-none",
      },
      size: {
        xs: "h-8 px-3 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-9 px-4 text-[13px]",
        default: "h-11 px-[22px] text-[14.5px]",
        lg: "h-[52px] px-7 text-base [&_svg:not([class*='size-'])]:size-5",
        "icon-xs": "size-8 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-9",
        icon: "size-11",
        "icon-lg": "size-[52px] [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return <ButtonPrimitive data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };