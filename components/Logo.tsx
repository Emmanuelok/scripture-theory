import { forwardRef } from "react";

type Props = {
  /** Height in pixels. */
  size?: number;
  className?: string;
  title?: string;
};

/**
 * The ScriptureID mark: one window, set in lead. The sun in its head and the
 * light under it make the letter i, and a person standing in the light.
 *
 * Five flat panes, no outline of its own, so it sits on any ground. Reads
 * down to a 16px favicon. The same drawing is in app icon files under
 * /public (scripts/build-icons.mjs keeps them in step).
 */
const Logo = forwardRef<SVGSVGElement, Props>(function Logo({ size = 32, className, title = "ScriptureID" }, ref) {
  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 72"
      width={(size * 48) / 72}
      height={size}
      className={className}
      role="img"
      aria-label={title}
    >
      <path fill="#0d0b0a" d="M0 24a24 24 0 0 1 48 0v48H0z" />
      <path fill="#2a48c4" d="M22.700 3.040V11.100A13 13 0 0 0 11.020 24.700H3V24A21 21 0 0 1 22.700 3.040z" />
      <path fill="#1c3aa8" d="M25.300 3.040V11.100A13 13 0 0 1 36.980 24.700H45V24A21 21 0 0 0 25.300 3.040z" />
      <circle cx="24" cy="24" r="10.400" fill="#ffc53a" />
      <path fill="#e23b22" d="M3 27.300h8.420A13 13 0 0 0 15.300 33.600V69H3z" />
      <path fill="#0f97a4" d="M45 27.300h-8.420A13 13 0 0 1 32.700 33.600V69H45z" />
      <path fill="#fff3cf" d="M17.900 35.500a13 13 0 0 0 12.200 0V69H17.900z" />
    </svg>
  );
});

export default Logo;
