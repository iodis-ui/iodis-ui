"use client"

import { type HTMLIodisProps, iodis } from "../../styled-system"

export interface EmProps extends HTMLIodisProps<"em"> {}

export const Em = iodis("em", {
  base: {
    fontStyle: "italic",
  },
})

Em.displayName = "Em"
