"use client"

import { type HTMLIodisProps, iodis } from "../../styled-system"

export interface StackSeparatorProps extends HTMLIodisProps<"div"> {}

export const StackSeparator = iodis("div", {
  base: {
    borderWidth: 0,
    alignSelf: "stretch",
    borderColor: "inherit",
    width: "auto",
    height: "auto",
  },
})

StackSeparator.displayName = "StackSeparator"
