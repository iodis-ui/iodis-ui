"use client"

import type { HTMLIodisProps, RecipeProps } from "@iodis-ui/react"
import { createRecipeContext } from "@iodis-ui/react"

export interface LinkButtonProps extends HTMLIodisProps<
  "a",
  RecipeProps<"button">
> {}

const { withContext } = createRecipeContext({ key: "button" })

// Replace "a" with your framework's link component
export const LinkButton = withContext<HTMLAnchorElement, LinkButtonProps>("a")
