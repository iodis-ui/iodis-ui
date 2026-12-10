"use client"

import { type HTMLIodisProps, iodis } from "../../styled-system"

export interface SpanProps extends HTMLIodisProps<"span"> {}

export const Span = iodis("span")

Span.displayName = "Span"
