"use client"

import { iodis } from "@iodis-ui/react"

export const PlaygroundTable = iodis("table", {
  base: {
    width: "full",
    marginBottom: "32px",
    borderCollapse: "collapse",
    "& td:not(.io-table__cell)": {
      paddingRight: "8",
      paddingBottom: "8",
    },
    "& th:not(.io-table__column-header)": {
      fontSize: "sm",
      color: "fg.muted",
    },
    "& thead td:not(.io-table__cell)": {
      fontSize: "sm",
      color: "fg.muted",
    },
  },
})
