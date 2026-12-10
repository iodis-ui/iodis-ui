import { Box, Center, Link } from "@iodis-ui/react"
import { LuArrowRight } from "react-icons/lu"

export const CenterWithInline = () => {
  return (
    <Link href="#">
      <Center inline gap="4">
        <Box>Visit IodisUI</Box>
        <LuArrowRight />
      </Center>
    </Link>
  )
}
