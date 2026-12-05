"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

// A live activity that changes shape, after the Dynamic Island: one black
// surface that shows what is going on right now (a call, a timer, a ride,
// an upload) and morphs between three sizes while it lasts.
// - minimal: a 48px circle with one glyph or ring, for something running
//   in the background.
// - compact: an 80px pill with a leading glyph or avatar, a label and a
//   title, and up to two trailing controls.
// - expanded: a card with the details and the full controls.
// One shape, three layers: the shape measures the layer for the current
// size and transitions its width, height and radius (--duration-panel on
// --ease-expressive, from its center); the old layer leaves in
// --duration-fast (opacity, 4px blur, 0.95) while the new one arrives over
// --duration-panel, so the content never stretches. Interruptible: every
// change is a transition, so a new size mid-morph retargets.
// - Concentric everywhere: the compact pill is 80px (radius 40) with 12px
//   padding, so its 56px circles (radius 28) share the corners' centers;
//   a pill button sits 20px in (20 + 20 = 40). Under 320px the circles
//   drop to 40px, 20px in (20 + 20 = 40), to leave the text its room. The
//   expanded card is rounded-xl (44) with 16px padding (28 + 16 = 44).
// - A compact island is a glance: a label and a title of a few words. The
//   title wraps, never truncates; anything longer belongs in the expanded
//   layer.
// - Always dark, in both themes, like the hardware it borrows from: text
//   is white or neutral-400 and tints come from the 400 steps, all measured
//   on neutral-950 in lint. In dark mode a hairline keeps its edge.
// - Interaction: tap the compact pill to expand it, tap the minimal circle
//   to open it to compact. Escape, a tap outside or the empty part of the
//   card closes the expanded one. Focus follows the layer that appears.
// - Announcements: the island is a labelled region, not a live region (a
//   ticking timer would talk every second); pass `announce` with what is
//   worth saying once (“Incoming call from Tamia Castillo”).
// - Reduced motion: the shape changes size at once and the layers only
//   cross-fade.

type IslandSize = "minimal" | "compact" | "expanded"

const defaultLabels = {
  open: "Open",
  expand: "Show details",
  collapse: "Show less",
}

interface IslandContextValue {
  size: IslandSize
  setSize: (size: IslandSize) => void
  label: string
  labels: typeof defaultLabels
  expandable: boolean
  collapsible: boolean
}

const IslandContext = React.createContext<IslandContextValue | null>(null)

function useIsland() {
  const context = React.useContext(IslandContext)
  if (!context) throw new Error("Island parts must be used inside <Island>.")
  return context
}

// Compact and expanded layers share one width: 384px, or the room there is.
const wide = "min(var(--container-sm), 100cqw)"

function Island({
  size: sizeProp,
  defaultSize = "compact",
  onSizeChange,
  label,
  announce,
  labels: labelsProp,
  className,
  style,
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "aria-label"> & {
  size?: IslandSize
  defaultSize?: IslandSize
  onSizeChange?: (size: IslandSize) => void
  /** What the activity is (“Timer”, “Call with Tamia”): names the region
   * and its buttons. */
  label: string
  /** Said once, politely, whenever it changes. */
  announce?: string
  labels?: Partial<typeof defaultLabels>
}) {
  const [own, setOwn] = React.useState(defaultSize)
  // A size with no layer shows the nearest one there is: compact first.
  const has = (type: unknown) =>
    React.Children.toArray(children).some(
      (child) => React.isValidElement(child) && child.type === type
    )
  const layers = {
    compact: has(IslandCompact),
    expanded: has(IslandExpanded),
    minimal: has(IslandMinimal),
  }
  const wanted = sizeProp ?? own
  const size: IslandSize = layers[wanted]
    ? wanted
    : ((["compact", "expanded", "minimal"] as const).find(
        (name) => layers[name]
      ) ?? "compact")
  const setSize = React.useCallback(
    (next: IslandSize) => {
      setOwn(next)
      onSizeChange?.(next)
    },
    [onSizeChange]
  )
  const labels = { ...defaultLabels, ...labelsProp }
  const expandable = layers.expanded
  // An island that is only a card (no compact layer) stays open.
  const collapsible = layers.compact

  const shape = React.useRef<HTMLElement>(null)
  const [box, setBox] = React.useState<{ width: number; height: number }>()

  // Size the shape to the layer on show, and follow it if it changes.
  React.useLayoutEffect(() => {
    const layer = shape.current?.querySelector<HTMLElement>(
      `:scope > [data-island-layer="${size}"]`
    )
    if (!layer) return
    const measure = () =>
      setBox({ width: layer.offsetWidth, height: layer.offsetHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(layer)
    return () => observer.disconnect()
  }, [size])

  // Focus follows the layer that appears, when it was inside the island
  // (the button that was pressed has just gone inert).
  const previous = React.useRef(size)
  React.useEffect(() => {
    if (previous.current === size) return
    previous.current = size
    const node = shape.current
    const active = document.activeElement
    if (!node || (active !== document.body && !node.contains(active))) return
    const layer = node.querySelector<HTMLElement>(
      `:scope > [data-island-layer="${size}"]`
    )
    const target =
      layer?.querySelector<HTMLElement>("[data-island-toggle]") ?? layer
    target?.focus({ preventScroll: true })
  }, [size])

  // Expanded: Escape or a tap outside goes back to compact.
  React.useEffect(() => {
    if (size !== "expanded" || !collapsible) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSize("compact")
    }
    const onDown = (event: PointerEvent) => {
      if (!shape.current?.contains(event.target as Node)) setSize("compact")
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onDown)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onDown)
    }
  }, [size, setSize, collapsible])

  // Before the first measure: the size each layer will have.
  const width = box?.width ?? (size === "minimal" ? 48 : wide)
  const height =
    box?.height ?? (size === "minimal" ? 48 : size === "compact" ? 80 : "auto")
  const radius =
    size === "expanded"
      ? "var(--radius-xl)"
      : typeof height === "number"
        ? height / 2
        : 40

  return (
    <IslandContext.Provider
      value={{ size, setSize, label, labels, expandable, collapsible }}
    >
      <div
        data-slot="island"
        className="@container grid w-full justify-items-center"
      >
        <section
          ref={shape}
          aria-label={label}
          data-size={size}
          className={cn(
            "grid grid-cols-[minmax(0,1fr)] overflow-hidden bg-foreground text-background antialiased elevation-4",
            "dark:outline dark:-outline-offset-1 dark:outline-background/10",
            "transition-[width,height,border-radius] duration-(--duration-panel) ease-(--ease-expressive) motion-reduce:transition-none",
            className
          )}
          style={{ width, height, borderRadius: radius, ...style }}
          {...props}
        >
          {children}
        </section>
        <span role="status" className="sr-only">
          {announce}
        </span>
      </div>
    </IslandContext.Provider>
  )
}

function Layer({
  of,
  className,
  style,
  ...props
}: React.ComponentProps<"div"> & { of: IslandSize }) {
  const { size } = useIsland()
  const active = size === of
  return (
    <div
      data-island-layer={of}
      data-active={active || undefined}
      {...(!active ? { inert: "" } : {})}
      tabIndex={-1}
      className={cn(
        "relative col-start-1 row-start-1 self-start justify-self-center outline-none",
        "transition-[opacity,filter,scale] ease-(--ease-out)",
        active
          ? "duration-(--duration-panel)"
          : "pointer-events-none scale-95 opacity-0 blur-xs duration-(--duration-fast) motion-reduce:scale-100 motion-reduce:blur-none",
        className
      )}
      style={of === "minimal" ? style : { width: wide, ...style }}
      {...props}
    />
  )
}

// The whole layer as one button, under its controls, so tapping anywhere
// but a control changes the size without nesting buttons.
function Toggle({ to }: { to: "compact" | "expanded" }) {
  const { setSize, label, labels } = useIsland()
  return (
    <button
      type="button"
      data-island-toggle
      aria-expanded={to === "expanded" ? false : true}
      aria-label={`${label}: ${to === "expanded" ? labels.expand : labels.collapse}`}
      onClick={() => setSize(to)}
      className={cn(
        "absolute inset-0 cursor-pointer outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white",
        to === "expanded" ? "rounded-full" : "rounded-xl"
      )}
    />
  )
}

/** The 48px circle: one glyph, a small ring or a dot. */
function IslandMinimal({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { label, labels, setSize } = useIsland()
  return (
    <Layer
      of="minimal"
      data-slot="island-minimal"
      className={cn(
        "grid size-12 place-items-center rounded-full [&_[data-glyph]]:size-6",
        className
      )}
      {...props}
    >
      {children}
      <button
        type="button"
        data-island-toggle
        aria-label={`${label}: ${labels.open}`}
        onClick={() => setSize("compact")}
        className="absolute inset-0 cursor-pointer rounded-full outline-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
      />
    </Layer>
  )
}

/** The 80px pill: leading, content and trailing in one row. */
function IslandCompact({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { expandable } = useIsland()
  return (
    <Layer
      of="compact"
      data-slot="island-compact"
      className={cn(
        "flex h-20 items-center gap-3 rounded-full p-3",
        // Narrow (under 320px): 40px circles 20px in, still concentric
        // (20 + 20 = 40), so the text keeps its room.
        "@max-xs:px-5 @max-xs:**:data-glyph:size-6 @max-xs:**:data-[shape=circle]:size-10 @max-xs:**:data-[shape=pill]:me-0 @max-xs:**:data-[slot=island-leading]:size-10 @max-xs:**:data-[slot=island-ring]:size-10",
        className
      )}
      {...props}
    >
      {expandable && <Toggle to="expanded" />}
      {children}
    </Layer>
  )
}

/** The card: details and full controls. The empty part closes it. */
function IslandExpanded({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const { collapsible } = useIsland()
  return (
    <Layer
      of="expanded"
      data-slot="island-expanded"
      className={cn(
        "grid gap-4 rounded-xl p-4",
        // Narrow (under 320px): 40px circles 24px in, still concentric with
        // the 44px card (20 + 24), and a 40px block button.
        "@max-xs:p-6 @max-xs:**:data-glyph:size-6 @max-xs:**:data-[shape=block]:h-10 @max-xs:**:data-[shape=circle]:size-10 @max-xs:**:data-[slot=island-leading]:size-10 @max-xs:**:data-[slot=island-ring]:size-10",
        className
      )}
      {...props}
    >
      {collapsible && <Toggle to="compact" />}
      <div className="pointer-events-none relative grid gap-4 [&_:is(button,a,input,[role=slider],[tabindex])]:pointer-events-auto">
        {children}
      </div>
    </Layer>
  )
}

/** A row inside the expanded card: leading, content, trailing. */
function IslandHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="island-header"
      className={cn("flex items-center gap-3", className)}
      {...props}
    />
  )
}

/** A 56px circle at the start: a glyph, an avatar or a ring. */
function IslandLeading({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="island-leading"
      className={cn(
        "pointer-events-none relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-full *:data-[slot=avatar]:size-full [&_[data-glyph]]:size-8",
        className
      )}
      {...props}
    />
  )
}

function IslandContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="island-content"
      className={cn(
        "pointer-events-none grid min-w-0 flex-1 gap-0.5",
        className
      )}
      {...props}
    />
  )
}

/** A short line above the title: the state or the source (“Mobile”). */
function IslandLabel({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="island-label"
      className={cn("text-caption text-neutral-400", className)}
      {...props}
    />
  )
}

function IslandTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="island-title"
      className={cn("text-label text-pretty", className)}
      {...props}
    />
  )
}

/** Up to two controls or a ring at the end, above the expand button. */
function IslandTrailing({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="island-trailing"
      className={cn(
        "relative flex shrink-0 items-center gap-2 tabular-nums",
        className
      )}
      {...props}
    />
  )
}

const islandButtonVariants = cva(
  [
    "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full font-medium select-none",
    "transition-[scale,background-color] duration-(--duration-fast) ease-out active:scale-(--es-press) motion-reduce:active:scale-100",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
    "disabled:pointer-events-none disabled:opacity-40",
  ],
  {
    variants: {
      tone: {
        neutral: "bg-neutral-800 text-white hover:bg-neutral-700",
        // On: a toggle that is active (mic open, camera on).
        white: "bg-white text-neutral-950 hover:bg-white/85",
        // Transport controls: just the glyph, large.
        ghost: "text-white hover:bg-white/10",
        red: "bg-red-500 text-white hover:bg-red-500/85",
        // White on green-600: the bright 500 holds only 2.4:1 under a white glyph.
        green: "bg-green-600 text-white hover:bg-green-600/85",
        "soft-green": "bg-green-900 text-green-400 hover:bg-green-800",
        "soft-orange": "bg-orange-900 text-orange-400 hover:bg-orange-800",
        "soft-blue": "bg-blue-900 text-blue-300 hover:bg-blue-800",
        "soft-red": "bg-red-900 text-red-400 hover:bg-red-800",
      },
      // A 56px circle sits 12px in, a 40px pill 20px in: both concentric
      // with the 80px pill.
      shape: {
        circle: "size-14 [&_svg]:size-6",
        pill: "me-2 h-10 px-4 text-label",
        // A full-width action at the bottom of the card: 56px tall, so its
        // corners sit 16px in, concentric with the 44px card (28 + 16).
        block: "h-14 w-full px-6 text-label",
      },
    },
    defaultVariants: { tone: "neutral", shape: "circle" },
  }
)

function IslandButton({
  tone,
  shape,
  className,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof islandButtonVariants>) {
  return (
    <button
      type="button"
      data-slot="island-button"
      data-shape={shape ?? "circle"}
      className={cn(islandButtonVariants({ tone, shape }), className)}
      {...props}
    />
  )
}

/** Progress as a ring, with whatever fits inside (a percent, a stop). */
function IslandRing({
  value,
  label,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "role"> & {
  /** 0 to 100. */
  value: number
  /** What is progressing: “Upload”, “Battery”. */
  label: string
}) {
  const clamped = Math.min(100, Math.max(0, value))
  const circumference = 2 * Math.PI * 15.5
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      data-slot="island-ring"
      className={cn(
        "pointer-events-none relative grid size-14 shrink-0 place-items-center text-caption font-medium tabular-nums",
        className
      )}
      {...props}
    >
      <svg
        viewBox="0 0 36 36"
        aria-hidden
        className="absolute inset-0 -rotate-90"
      >
        <circle
          cx="18"
          cy="18"
          r="15.5"
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.25}
          strokeWidth="3"
        />
        <circle
          cx="18"
          cy="18"
          r="15.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped / 100)}
          className="transition-[stroke-dashoffset] duration-(--duration-panel) ease-(--ease-out) motion-reduce:transition-none"
        />
      </svg>
      {children}
    </div>
  )
}

/** A track with what has passed and what is left at either end: a song,
 * a video, a trip, an upload. The fill takes the text color. */
function IslandProgress({
  value,
  label,
  start,
  end,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** 0 to 100. */
  value: number
  /** What is progressing: “Playback”, “Trip”. */
  label: string
  /** Shown before the track (“0:50”). */
  start?: React.ReactNode
  /** Shown after it (“-3:11”). */
  end?: React.ReactNode
}) {
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <div
      data-slot="island-progress"
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 text-white",
        className
      )}
      {...props}
    >
      <span className="text-caption text-neutral-400 tabular-nums">
        {start}
      </span>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamped)}
        className="h-1.5 overflow-hidden rounded-full bg-neutral-800"
      >
        <div
          className="h-full origin-left rounded-full bg-current transition-[scale] duration-(--duration-panel) ease-(--ease-out) motion-reduce:transition-none rtl:origin-right"
          style={{ scale: `${clamped / 100} 1` }}
        />
      </div>
      <span className="text-caption text-neutral-400 tabular-nums">{end}</span>
    </div>
  )
}

/** Live input levels while something records; still when paused. */
function IslandLevels({
  active = true,
  bars = 12,
  className,
  ...props
}: React.ComponentProps<"div"> & { active?: boolean; bars?: number }) {
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const node = ref.current
    if (!node || !active) return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    // Each bar breathes at its own pace, so the row reads as a voice.
    const animations = [...node.children].map((bar, i) =>
      (bar as HTMLElement).animate([{ scale: "1 0.3" }, { scale: "1 1" }], {
        duration: 260 + ((i * 97) % 280),
        delay: (i * 53) % 200,
        iterations: Infinity,
        direction: "alternate",
        easing: "ease-in-out",
      })
    )
    return () => animations.forEach((animation) => animation.cancel())
  }, [active, bars])

  return (
    <div
      ref={ref}
      aria-hidden
      data-slot="island-levels"
      data-active={active || undefined}
      className={cn(
        "pointer-events-none flex h-8 min-w-0 items-center gap-0.5 overflow-hidden",
        className
      )}
      {...props}
    >
      {Array.from({ length: bars }, (_, i) => (
        <span
          key={i}
          className="h-full w-1 rounded-full bg-current"
          style={{
            scale: active ? `1 ${0.35 + ((i * 37) % 60) / 100}` : "1 0.15",
          }}
        />
      ))}
    </div>
  )
}

export {
  Island,
  IslandButton,
  IslandCompact,
  IslandContent,
  IslandExpanded,
  IslandHeader,
  IslandLabel,
  IslandLeading,
  IslandLevels,
  IslandMinimal,
  IslandProgress,
  IslandRing,
  IslandTitle,
  IslandTrailing,
  islandButtonVariants,
  type IslandSize,
}
