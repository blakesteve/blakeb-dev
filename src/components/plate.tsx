import type { Mark } from "@/lib/marks";

/**
 * An app's mark, printed as an object of its own beside a header, with no
 * caption: the h1 beside it already names the app, and a line that only says
 * so again is noise (Blake, 12 Dec 2026). 132px square from lg, 64px below it
 * (in px, so a larger text setting grows the text around it, not the mark),
 * the mark fitted at its own aspect and set on the box's bottom edge.
 *
 * Decorative, for the same reason. A mark with a night version swaps by state
 * through `.mark-day` and `.mark-night` in globals.css, which print puts back
 * to day.
 *
 * A plain `img`, not `next/image`: each file is already 264px, the plate's 2x,
 * so the optimizer has nothing to do, and its client component would put
 * 14,845 bytes of JS on /specimens, which loads no other image. The static
 * import still gives width and height, so the box holds if a file fails.
 */
export function Plate({ mark, className = "" }: { mark: Mark; className?: string }) {
  const image = "size-full object-contain object-bottom";
  return (
    <div aria-hidden="true" className={`size-[64px] shrink-0 lg:size-[132px] ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- see above */}
      <img src={mark.src.src} width={mark.src.width} height={mark.src.height} alt="" loading="eager" decoding="async" className={mark.night ? `mark-day ${image}` : image} />
      {mark.night && (
        /* eslint-disable-next-line @next/next/no-img-element -- see above */
        <img src={mark.night.src} width={mark.night.width} height={mark.night.height} alt="" loading="eager" decoding="async" className={`mark-night ${image}`} />
      )}
    </div>
  );
}
