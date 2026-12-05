import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Alert02Icon,
  AlertCircleIcon,
  Cancel01Icon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
  LoaderCircleIcon,
} from "@hugeicons/core-free-icons"
import {
  Toaster as Sonner,
  toast as sonnerToast,
  type ExternalToast,
  type ToasterProps,
} from "sonner"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

// Toasts on Sonner (Emil Kowalski): mount one <Toaster /> at the root and
// call toast() from any client code, exactly as Sonner documents it.
// Sonner keeps what it does best: the stack, hover to expand, the timer
// that pauses while hovered or focused, swipe to dismiss (it follows the
// finger 1:1, keeps the pointer off the toast and only leaves on release
// past the threshold or with a flick; short of it, it springs back) and the
// polite live region (role status: it never takes focus), reachable with
// Alt+T. Its look is ours: unstyled, so every surface below is a token.
// - Floating notification: elevation-4 on popover, rounded-lg, 384px wide
//   (the sm container) and the full width minus 16px on a phone. In
//   forced-colors mode, where shadows vanish, a border draws its edge.
// - Stacked: up to three at once, newest in front, the others as blank
//   slabs 16px above it, each 5% narrower; hover (or Alt+T) fans them out
//   16px apart.
// - Concentric and centered: the 48px close button sits 8px from the 32px
//   corner (24 + 8 = 32), and the icon gets the same 48px box 8px from the
//   opposite corner. A one-line toast is 64px tall, so the icon, the text
//   and the close button share one center line; longer toasts keep the
//   icon and the close button on the first line. An action at the bottom
//   corner sits 14px in (18 + 14 = 32).
// - Timing: at least 6 seconds, paused on hover and focus. An error, or a
//   toast with an action, stays until it is dismissed: toast() below sets
//   duration Infinity for them unless you pass one.
// - Idempotent: one notification is one toast. Pass a stable `id` and fire
//   it again: it updates in place and its timer starts over. Say the count
//   in the text (“Saved 3 times”).
// - Promise: the spinner and the result's icon cross-fade (scale 0.25 to 1,
//   blur 4px to 0, --duration-pop on cubic-bezier(0.2, 0, 0, 1)). The
//   spinner keeps turning with reduced motion: it is progress, not
//   decoration.
// - Island notifications (island-notify.tsx) render inside this same Toaster: a
//   toast holding [data-island-notify] becomes the black surface (rounded
//   32, 12px in, as wide as its content when it is a pill), so collapsed
//   they still stack as black slabs.
// - Reduced motion: no slides; toasts fade in and out in place.
// - Sonner's stylesheet is injected unlayered, so the declarations it also
//   sets (outline, transitions, the promise icon's keyframe) are forced
//   here with !, and the font is inherited.
type ClassNames = NonNullable<ToasterProps["toastOptions"]>["classNames"]

const styles: ClassNames = {
  toast: cn(
    "flex min-h-16 w-(--width) flex-wrap content-center items-center gap-x-2 gap-y-1 rounded-lg bg-popover py-5.5 ps-5 pe-16 text-popover-foreground elevation-4 select-none has-[>[data-button]]:pb-3.5 has-[>[data-icon]]:ps-14 forced-colors:border",
    // The first button at the bottom corner, when no icon pushes it in.
    "[&:not(:has(>[data-icon]))>[data-button]:not([data-button]~[data-button])]:-ms-1.5",
    "focus-visible:outline-2! focus-visible:outline-offset-2 focus-visible:outline-ring",
    // Collapsed, the toasts behind are blank slabs peeking above the front
    // one; hovering the stack fans them out and their content fades in.
    "data-[expanded=false]:data-[front=false]:*:opacity-0",
    "motion-reduce:transition-[opacity]! motion-reduce:duration-(--duration-fast)!",
    // Island notifications: the toast is the black surface.
    "has-data-island-notify:min-h-0! has-data-island-notify:rounded-lg! has-data-island-notify:bg-neutral-950! has-data-island-notify:p-3! has-data-island-notify:text-white! dark:has-data-island-notify:outline dark:has-data-island-notify:-outline-offset-1 dark:has-data-island-notify:outline-white/10",
    // The pill is as wide as what it says, centered, never wider than 384;
    // on a phone it takes the full width, like every toast there.
    "has-data-[island-notify=pill]:rounded-full! sm:has-data-[island-notify=pill]:w-fit! sm:has-data-[island-notify=pill]:max-w-full! sm:has-data-[island-notify=pill]:min-w-64 sm:data-[x-position=center]:has-data-[island-notify=pill]:inset-x-0 sm:data-[x-position=center]:has-data-[island-notify=pill]:mx-auto"
  ),
  icon: "absolute start-2 top-2 grid size-12 place-items-center [&_svg]:size-5",
  content: "grid basis-full gap-1",
  title: "text-label text-pretty",
  description: "text-caption text-pretty text-muted-foreground",
  // 36px pills (sm) with a 48px hit area that never overlaps the next one; a
  // long label wraps inside the pill instead of overflowing the toast.
  actionButton: cn(
    buttonVariants({ variant: "secondary", size: "sm" }),
    "relative mt-2 h-auto min-h-9 max-w-full py-2 text-balance whitespace-normal after:absolute after:-inset-1"
  ),
  cancelButton: cn(
    buttonVariants({ variant: "ghost", size: "sm" }),
    "relative mt-2 h-auto min-h-9 max-w-full py-2 text-balance whitespace-normal after:absolute after:-inset-1"
  ),
  closeButton: cn(
    buttonVariants({ variant: "ghost", size: "icon" }),
    "absolute end-2 top-2 px-0"
  ),
  // The spinner on its way out (Sonner centers it in the icon box).
  loader:
    "transition-[opacity,transform,scale,filter]! duration-(--duration-fast)! data-[visible=false]:motion-safe:scale-25 data-[visible=false]:motion-safe:blur-xs",
}

// The result's icon on its way in, when it replaces a spinner.
const swapIn =
  "in-data-[promise=true]:animate-none! in-data-[promise=true]:opacity-100! in-data-[promise=true]:transform-none! transition-[opacity,scale,filter] duration-(--duration-pop) ease-[cubic-bezier(0.2,0,0,1)] in-data-[promise=true]:starting:opacity-0 in-data-[promise=true]:motion-safe:starting:scale-25 in-data-[promise=true]:motion-safe:starting:blur-xs"

function Toaster({ toastOptions, style, ...props }: ToasterProps) {
  return (
    <Sonner
      position="top-center"
      hotkey={["altKey", "KeyT"]}
      containerAriaLabel="Notifiche"
      className="og-feedback"
      swipeDirections={["left", "right", "bottom", "top"]}
      gap={16}
      offset={16}
      mobileOffset={16}
      duration={6000}
      closeButton
      icons={{
        success: (
          <HugeiconsIcon
            icon={CheckmarkCircle02Icon}
            aria-hidden
            strokeWidth={2}
            className={swapIn}
          />
        ),
        info: (
          <HugeiconsIcon
            icon={InformationCircleIcon}
            aria-hidden
            strokeWidth={2}
            className={swapIn}
          />
        ),
        warning: (
          <HugeiconsIcon
            icon={Alert02Icon}
            aria-hidden
            strokeWidth={2}
            className={swapIn}
          />
        ),
        error: (
          <HugeiconsIcon
            icon={AlertCircleIcon}
            aria-hidden
            strokeWidth={2}
            className={swapIn}
          />
        ),
        loading: (
          <HugeiconsIcon
            icon={LoaderCircleIcon}
            aria-hidden
            strokeWidth={2}
            className="animate-spin"
          />
        ),
        close: (
          <HugeiconsIcon icon={Cancel01Icon} aria-hidden strokeWidth={2} />
        ),
      }}
      style={
        {
          "--width": "min(384px, calc(100vw - 32px))",
          fontFamily: "inherit",
          ...style,
        } as React.CSSProperties
      }
      {...props}
      toastOptions={{
        unstyled: true,
        closeButtonAriaLabel: "Chiudi notifica",
        ...toastOptions,
        classNames: mergeClassNames(styles, toastOptions?.classNames),
      }}
    />
  )
}

// Classes passed in add to ours, part by part, instead of replacing them.
function mergeClassNames(base: ClassNames, extra: ClassNames): ClassNames {
  if (!extra) return base
  const merged: Record<string, string | undefined> = { ...base }
  for (const [key, value] of Object.entries(extra)) {
    merged[key] = cn(merged[key], value)
  }
  return merged
}

// A toast with an action (or a cancel) stays until it is dismissed: nobody
// should lose an Undo to a timer. A duration you pass still wins.
const stays = (data?: ExternalToast): ExternalToast | undefined =>
  data?.action || data?.cancel ? { duration: Infinity, ...data } : data

type Message = Parameters<typeof sonnerToast>[0]

/** Sonner's toast(), with our timing: errors and actions persist. */
const toast: typeof sonnerToast = Object.assign(
  (message: Message, data?: ExternalToast) => sonnerToast(message, stays(data)),
  sonnerToast,
  {
    success: (message: Message, data?: ExternalToast) =>
      sonnerToast.success(message, stays(data)),
    info: (message: Message, data?: ExternalToast) =>
      sonnerToast.info(message, stays(data)),
    warning: (message: Message, data?: ExternalToast) =>
      sonnerToast.warning(message, stays(data)),
    message: (message: Message, data?: ExternalToast) =>
      sonnerToast.message(message, stays(data)),
    error: (message: Message, data?: ExternalToast) =>
      sonnerToast.error(message, { duration: Infinity, ...data }),
  }
)

export { Toaster, toast }
