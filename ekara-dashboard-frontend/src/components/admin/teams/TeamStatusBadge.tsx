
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
        gap-1.5
        whitespace-nowrap
        rounded-full
        px-3
        py-1
        text-[10px]
        font-semibold
        uppercase
        tracking-wide
        ${
          isActive
            ? "bg-[#E7F5ED] text-[#16804A]"
            : "bg-[#FCE8EB] text-[#C43D50]"
        }
        ${className}
      `}
    >
      <span
        className={`
          h-1.5
          w-1.5
          shrink-0
          rounded-full
          ${
            isActive
              ? "bg-[#16A05A]"
              : "bg-[#DC5265]"
          }
        `}
      />

      {isActive ? "Active" : "Inactive"}
    </span>
  );
}
