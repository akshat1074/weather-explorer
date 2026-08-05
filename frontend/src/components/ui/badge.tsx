import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-mono font-medium tracking-wide",
  {
    variants: {
      variant: {
        default: "bg-atmosphere-700 text-cloud-300",
        warm: "bg-thermal-warm/15 text-thermal-warm border border-thermal-warm/30",
        cool: "bg-thermal-cool/15 text-thermal-cool border border-thermal-cool/30",
        error: "bg-red-500/15 text-red-400 border border-red-500/30",
        success: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
