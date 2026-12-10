"use client"

import { Global } from "@emotion/react"
import { createContext } from "../create-context"
import type { SystemContext } from "./types"

const [IodisContextProvider, useIodisContext] = createContext<SystemContext>({
  name: "IodisContext",
  strict: true,
  providerName: "<IodisProvider />",
})

export interface IodisProviderProps {
  value: SystemContext
  children: React.ReactNode
}

function IodisProvider(props: IodisProviderProps) {
  const { value: sys, children } = props
  return (
    <IodisContextProvider value={sys}>
      {!sys._config.disableLayers && <Global styles={sys.layers.atRule} />}
      <Global styles={sys._global} />
      {children}
    </IodisContextProvider>
  )
}

export { IodisProvider, useIodisContext }
