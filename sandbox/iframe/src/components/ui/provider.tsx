"use client"

import { IodisProvider, defaultSystem } from "@iodis-ui/react"
import { ThemeProvider, type ThemeProviderProps } from "next-themes"

export function Provider(props: ThemeProviderProps) {
  return (
    <IodisProvider value={defaultSystem}>
      <ThemeProvider {...props} />
    </IodisProvider>
  )
}
