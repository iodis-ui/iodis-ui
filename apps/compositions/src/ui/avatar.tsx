import {
  Avatar as IodisAvatar,
  AvatarGroup as IodisAvatarGroup,
} from "@iodis-ui/react"
import * as React from "react"

type ImageProps = React.ImgHTMLAttributes<HTMLImageElement>

export interface AvatarProps extends IodisAvatar.RootProps {
  name?: string
  src?: string
  srcSet?: string
  loading?: ImageProps["loading"]
  icon?: React.ReactElement
  fallback?: React.ReactNode
}

export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  function Avatar(props, ref) {
    const { name, src, srcSet, loading, icon, fallback, children, ...rest } =
      props
    return (
      <IodisAvatar.Root ref={ref} {...rest}>
        <IodisAvatar.Fallback name={name}>
          {icon || fallback}
        </IodisAvatar.Fallback>
        <IodisAvatar.Image src={src} srcSet={srcSet} loading={loading} />
        {children}
      </IodisAvatar.Root>
    )
  },
)

export const AvatarGroup = IodisAvatarGroup
