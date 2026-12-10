"use client"

import { type HTMLIodisProps, iodis } from "../../styled-system"

export interface StickyProps extends HTMLIodisProps<"div"> {}

export const Sticky = iodis("div", {
  base: {
    position: "sticky",
    top: 0,
  },
})

Sticky.displayName = "Sticky"
