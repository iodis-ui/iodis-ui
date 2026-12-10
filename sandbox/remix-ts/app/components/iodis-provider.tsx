import { IodisProvider as Provider, defaultSystem } from "@iodis-ui/react"

export const IodisProvider = (props: { children: React.ReactNode }) => {
  return <Provider value={defaultSystem} {...props} />
}
