import { Link, type LinkProps } from "react-router";
import { VisuallyHidden } from "@mantine/core";

/** A link that opens in a new tab, and tells a screen reader so. */
export function NewTab({ children, ...props }: LinkProps) {
  return (
    <Link {...props} target="_blank" rel="noopener">
      {children}
      <VisuallyHidden> (opens in a new tab)</VisuallyHidden>
    </Link>
  );
}
