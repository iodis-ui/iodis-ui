import {
  IodisProvider,
  cookieStorageManager,
  localStorageManager,
} from "@iodis-ui/react"
import { GetServerSidePropsContext } from "next"
import { ReactNode } from "react"
import theme from "./theme"

interface IodisProps {
  cookies?: string
  children: ReactNode
}

export const Iodis = ({ children, cookies }: IodisProps) => {
  return (
    <IodisProvider
      colorModeManager={cookies ? cookieStorageManager : localStorageManager}
      theme={theme}
    >
      {children}
    </IodisProvider>
  )
}

export type ServerSideProps<T> = { props: T } | Promise<{ props: T }>

export function getServerSideProps({
  req,
}: GetServerSidePropsContext): ServerSideProps<{ cookies?: string }> {
  return {
    props: {
      cookies: req.headers.cookie ?? "",
    },
  }
}
