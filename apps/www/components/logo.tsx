"use client"

import { LOGO_MARK_PATH } from "@/lib/logo-mark"
import { type HTMLIodisProps, iodis } from "@iodis-ui/react"

// Temporary logo (the mark plus the "IodisUI" wordmark). Monochrome, follows
// `currentColor`. The same mark is used for the favicon, the Open Graph
// images, `media/` and the Storybook logo.
export const Logo = (props: HTMLIodisProps<"svg">) => {
  return (
    <iodis.svg
      height="9"
      viewBox="0 0 128 36"
      fill="none"
      role="img"
      aria-label="IodisUI"
      {...props}
    >
      <path fill="currentColor" fillRule="evenodd" d={LOGO_MARK_PATH} />
      <text
        x="44"
        y="25.5"
        fill="currentColor"
        fontSize="21"
        fontWeight="700"
        letterSpacing="-0.4"
      >
        IodisUI
      </text>
    </iodis.svg>
  )
}
