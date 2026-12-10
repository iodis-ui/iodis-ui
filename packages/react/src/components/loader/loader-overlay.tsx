"use client"

import { type HTMLIodisProps, iodis } from "../../styled-system"

export interface LoaderOverlayProps extends HTMLIodisProps<"div"> {}

export const LoaderOverlay = iodis("div", {
  base: {
    pos: "absolute",
    inset: "0",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxSize: "full",
    gap: "2",
  },
})

LoaderOverlay.displayName = "LoaderOverlay"
