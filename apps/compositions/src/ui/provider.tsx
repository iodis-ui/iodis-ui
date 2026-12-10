"use client"

import { IodisProvider, defaultSystem } from "@iodis-ui/react"
import {
  ColorModeProvider,
  type ColorModeProviderProps,
} from "compositions/ui/color-mode"

export function Provider(props: ColorModeProviderProps) {
  return (
    <IodisProvider value={defaultSystem}>
      <ColorModeProvider {...props} />
    </IodisProvider>
  )
}
