import { Image } from "@iodis-ui/react"

export const ImageWithFit = () => (
  <Image
    border="1px solid red"
    rounded="md"
    h="200px"
    w="300px"
    fit="contain"
    src="/avatars/avatar-1.svg"
  />
)
