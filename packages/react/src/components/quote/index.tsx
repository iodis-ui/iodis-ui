"use client"

import { type HTMLIodisProps, iodis } from "../../styled-system"

export interface QuoteProps extends HTMLIodisProps<"q"> {}

export const Quote = iodis("q", {
  base: {
    fontWeight: "bold",
    lineHeight: "1.2",
  },
})

Quote.displayName = "Quote"
