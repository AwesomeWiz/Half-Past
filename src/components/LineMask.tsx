import type { ReactNode } from "react";
export function LineMask({
  children,
  italic = false,
}: {
  children: ReactNode;
  italic?: boolean;
}) {
  const Text = italic ? "em" : "span";
  return (
    <span className="line-mask">
      <Text>{children}</Text>
    </span>
  );
}
