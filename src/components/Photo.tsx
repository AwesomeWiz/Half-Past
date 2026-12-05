const photos: Record<string, [number, number, number]> = {
  hero: [1672, 941, 640],
  exterior: [1448, 1086, 640],
  "space-1": [1086, 1448, 480],
  "space-2": [1100, 1375, 480],
  "space-3": [1100, 1100, 480],
};
export function Photo({
  name,
  alt,
  sizes,
  priority = false,
}: {
  name: string;
  alt: string;
  sizes: string;
  priority?: boolean;
}) {
  const [w, h, small] = photos[name] ?? [1100, 1375, 480];
  const widths = priority ? [small, 960, 1120, w] : [small, w];
  return (
    <img
      src={"/art/" + name + "-" + w + ".webp"}
      srcSet={widths
        .map((width) => `/art/${name}-${width}.webp ${width}w`)
        .join(", ")}
      sizes={sizes}
      width={w}
      height={h}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "low"}
      decoding="async"
    />
  );
}
export function Logo({ cream = false }: { cream?: boolean }) {
  return (
    <img
      className="brand"
      src={"/art/logo-primary" + (cream ? "-cream" : "") + ".svg"}
      alt="HALF PAST. Fort Kochi"
      width="1509"
      height="282"
    />
  );
}
