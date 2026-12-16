type Props = { name: string; w: number; h: number; alt: string; sizes?: string; eager?: boolean; solo?: boolean; className?: string };

/** Local WebP with a hand-made 800px variant, so phones never fetch the desktop file. */
export default function Pic({ name, w, h, alt, sizes = "(max-width: 860px) 100vw, 50vw", eager, solo, className }: Props) {
  return (
    <img
      src={`/img/${name}.webp`}
      srcSet={solo ? undefined : `/img/${name}-s.webp 800w, /img/${name}.webp ${w}w`}
      sizes={solo ? undefined : sizes}
      width={w}
      height={h}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      className={className}
    />
  );
}
