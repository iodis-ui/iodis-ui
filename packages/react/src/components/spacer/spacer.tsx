"use client"

import { type HTMLIodisProps, iodis } from "../../styled-system"

export interface SpacerProps extends HTMLIodisProps<"div"> {}

/**
 * A flexible flex spacer that expands along the major axis of its containing flex layout.
 * It renders a `div` by default, and takes up any available space.
 *
 * @see Docs /docs/components/flex#using-the-spacer
 */
export const Spacer = iodis("div", {
  base: {
    flex: 1,
    justifySelf: "stretch",
    alignSelf: "stretch",
  },
})

Spacer.displayName = "Spacer"
