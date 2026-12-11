import { formatRating, reviewSources } from "@/config/storeReviews";
import { Star } from "lucide-react";

type AnnouncementVariant = "hero" | "page";

export const HomeAnnouncementBar = ({ variant = "hero" }: { variant?: AnnouncementVariant }) => {
  const wrapperClassName =
    variant === "hero"
      ? "absolute inset-x-0 top-0 z-40 bg-primary-dark text-primary-foreground shadow-sm"
      : "sticky top-0 z-50 w-full bg-primary-dark text-primary-foreground shadow-sm";


  return (
    <div className={`${wrapperClassName} overflow-x-clip`}>
      <a href={variant === "hero" ? "#recensioni" : "/#recensioni"} className="mx-auto flex h-8 sm:h-9 items-center justify-center gap-1.5 px-2 text-[10px] font-medium sm:gap-3 sm:text-xs">
        <span>Recensioni <span className="hidden sm:inline">reali dei </span>clienti</span>
        {reviewSources.map(source => (
          <span key={source.name} className="inline-flex items-center gap-1 whitespace-nowrap">
            <span aria-hidden>·</span>{source.name === "Google" ? <img src="/images/google-mark.svg" width="13" height="13" alt="" className="rounded-full bg-white p-px" /> : <Star aria-hidden size={13} className="fill-emerald-300 text-emerald-300" />}
            {source.name} {formatRating(source.rating)}/5
          </span>
        ))}
      </a>
    </div>
  );
};
