"use client"

import { IodisProvider, defaultSystem } from "@iodis-ui/react"
import { ThemeProvider } from "next-themes"
import { EmotionRegistry } from "./emotion-registry"

interface ProviderProps {
  children: React.ReactNode
  withRegistry?: boolean
}

export function Provider({ children, withRegistry }: ProviderProps) {
  const inner = (
    <IodisProvider value={defaultSystem}>
      <ThemeProvider attribute="class" disableTransitionOnChange>
        {children}
      </ThemeProvider>
    </IodisProvider>
  )

  if (!withRegistry) return inner

  return <EmotionRegistry>{inner}</EmotionRegistry>
}
