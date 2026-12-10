"use client"

import {
  type HTMLIodisProps,
  type RecipeProps,
  type UnstyledProp,
  createRecipeContext,
} from "../../styled-system"

const { withContext, PropsProvider } = createRecipeContext({
  key: "spinner",
})

export interface SpinnerProps
  extends HTMLIodisProps<"span">, UnstyledProp, RecipeProps<"spinner"> {}

export const Spinner = withContext<HTMLSpanElement, SpinnerProps>("span")

export const SpinnerPropsProvider =
  PropsProvider as React.Provider<SpinnerProps>
