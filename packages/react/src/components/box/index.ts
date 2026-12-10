"use client"

import { type HTMLIodisProps, iodis } from "../../styled-system"

export interface BoxProps extends HTMLIodisProps<"div"> {}

/**
 * Box is the most abstract component on top of which other iodis
 * components are built. It renders a `div` element by default.
 *
 * @see Docs /docs/components/box
 */
export const Box = iodis("div")

Box.displayName = "Box"
