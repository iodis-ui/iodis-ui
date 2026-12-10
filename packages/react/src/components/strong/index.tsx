"use client"

import { type HTMLIodisProps, iodis } from "../../styled-system"

export interface StrongProps extends HTMLIodisProps<"strong"> {}

export const Strong = iodis("strong", {
  base: { fontWeight: "semibold" },
})

Strong.displayName = "Strong"
