
import type { TeamStatus } from "@/src/types/admin/team.types";

interface TeamStatusBadgeProps {
  status: TeamStatus;
  className?: string;
}

export default function TeamStatusBadge({
  status,
  className = "",
}: TeamStatusBadgeProps) {
  const isActive = status === "ACTIVE";

  return (
    <span
      className={`
        inline-flex
        items-center
        gap-2
        rounded-full
        px-3
        py-1
        text-xs
        font-medium
        whitespace-nowrap
        ${
          isActive
            ? "bg-emerald-50 text-emerald-700"
            : "bg-zinc-100 text-zinc-600"
        }
        ${className}
      `}
    >
      <span
        className={`
          h-1.5
          w-1.5
          rounded-full
          ${
            isActive
              ? "bg-emerald-500"
              : "bg-zinc-400"
          }
        `}
      />

      {isActive ? "Active" : "Inactive"}
    </span>
  );
}
