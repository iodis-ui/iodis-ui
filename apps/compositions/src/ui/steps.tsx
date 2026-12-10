import { Box, Steps as IodisSteps } from "@iodis-ui/react"
import * as React from "react"
import { LuCheck } from "react-icons/lu"

interface StepInfoProps {
  title?: React.ReactNode
  description?: React.ReactNode
}

export interface StepsItemProps
  extends Omit<IodisSteps.ItemProps, "title">, StepInfoProps {
  completedIcon?: React.ReactNode
  icon?: React.ReactNode
}

export const StepsItem = React.forwardRef<HTMLDivElement, StepsItemProps>(
  function StepsItem(props, ref) {
    const { title, description, completedIcon, icon, ...rest } = props
    return (
      <IodisSteps.Item {...rest} ref={ref}>
        <IodisSteps.Trigger>
          <IodisSteps.Indicator>
            <IodisSteps.Status
              complete={completedIcon || <LuCheck />}
              incomplete={icon || <IodisSteps.Number />}
            />
          </IodisSteps.Indicator>
          <StepInfo title={title} description={description} />
        </IodisSteps.Trigger>
        <IodisSteps.Separator />
      </IodisSteps.Item>
    )
  },
)

const StepInfo = (props: StepInfoProps) => {
  const { title, description } = props

  if (title && description) {
    return (
      <Box>
        <IodisSteps.Title>{title}</IodisSteps.Title>
        <IodisSteps.Description>{description}</IodisSteps.Description>
      </Box>
    )
  }

  return (
    <>
      {title && <IodisSteps.Title>{title}</IodisSteps.Title>}
      {description && (
        <IodisSteps.Description>{description}</IodisSteps.Description>
      )}
    </>
  )
}

interface StepsIndicatorProps {
  completedIcon: React.ReactNode
  icon?: React.ReactNode
}

export const StepsIndicator = React.forwardRef<
  HTMLDivElement,
  StepsIndicatorProps
>(function StepsIndicator(props, ref) {
  const { icon = <IodisSteps.Number />, completedIcon } = props
  return (
    <IodisSteps.Indicator ref={ref}>
      <IodisSteps.Status complete={completedIcon} incomplete={icon} />
    </IodisSteps.Indicator>
  )
})

export const StepsList = IodisSteps.List
export const StepsRoot = IodisSteps.Root
export const StepsContent = IodisSteps.Content
export const StepsCompletedContent = IodisSteps.CompletedContent

export const StepsNextTrigger = IodisSteps.NextTrigger
export const StepsPrevTrigger = IodisSteps.PrevTrigger
