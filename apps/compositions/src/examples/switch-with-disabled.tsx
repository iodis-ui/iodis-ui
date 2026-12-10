import { Switch } from "@iodis-ui/react"

export const SwitchWithDisabled = () => {
  return (
    <Switch.Root disabled>
      <Switch.HiddenInput />
      <Switch.Control />
      <Switch.Label>Activate Iodis</Switch.Label>
    </Switch.Root>
  )
}
