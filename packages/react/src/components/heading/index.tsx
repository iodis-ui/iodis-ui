"use client"

import type { Assign } from "@ark-ui/react"
import {
  type HTMLIodisProps,
  type RecipeProps,
  type UnstyledProp,
  createRecipeContext,
} from "../../styled-system"

const { withContext, PropsProvider } = createRecipeContext({
  key: "heading",
})

export interface HeadingProps
  extends Assign<HTMLIodisProps<"h2">, RecipeProps<"heading">>, UnstyledProp {}

export const Heading = withContext<HTMLHeadingElement, HeadingProps>("h2")

export const HeadingPropsProvider =
  PropsProvider as React.Provider<HeadingProps>
