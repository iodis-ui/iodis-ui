"use client"

import { IodisProvider, defaultSystem } from "@iodis-ui/react"
import { ColorModeProvider } from "./color-mode"

export function Provider(props) {
  return (
    <IodisProvider value={defaultSystem}>
      <ColorModeProvider {...props} />
    </IodisProvider>
  )
}
