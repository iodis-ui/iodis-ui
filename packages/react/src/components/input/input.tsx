"use client"

import { Field as ArkField } from "@ark-ui/react/field"
import {
  type HTMLIodisProps,
  type RecipeProps,
  type UnstyledProp,
  createRecipeContext,
} from "../../styled-system"

const { withContext, PropsProvider } = createRecipeContext({
  key: "input",
})

export interface InputBaseProps extends RecipeProps<"input">, UnstyledProp {}

export interface InputProps extends HTMLIodisProps<"input", InputBaseProps> {}

export const Input = withContext<HTMLInputElement, InputProps>(ArkField.Input)

export const InputPropsProvider = PropsProvider as React.Provider<InputProps>
