"use client"

import { ColorModeButton } from "@/components/docs/color-mode-button"
import { Logo } from "@/components/logo"
import { NAV_LINKS } from "@/docs.config"
import {
  Box,
  Container,
  Dialog,
  HStack,
  IconButton,
  Spacer,
  Stack,
  Text,
  iodis,
} from "@iodis-ui/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { type Ref, useRef } from "react"
import { AiOutlineClose, AiOutlineMenu } from "react-icons/ai"
import { LuArrowUpRight } from "react-icons/lu"

const HeaderRoot = iodis(Container, {
  base: {
    minH: "64px",
    display: "flex",
    flexDir: "row",
    alignItems: "center",
    gap: { base: "1", md: "4" },
  },
})

const LogoLink = () => (
  <HStack asChild focusRing="outside">
    <Link href="/" aria-label="IodisUI, Back to homepage">
      <Logo color="fg" />
    </Link>
  </HStack>
)

const DesktopNav = () => (
  <HStack gap="2" as="nav" aria-label="primary navigation">
    <HStack gap="3" minH="48px" display={{ base: "none", md: "flex" }}>
      {NAV_LINKS.map((item) => (
        <HStack
          minH="8"
          px="3"
          rounded="md"
          focusRing="outside"
          asChild
          fontWeight="medium"
          textStyle="sm"
          key={item.title}
        >
          <Link href={item.url}>{item.title}</Link>
        </HStack>
      ))}
    </HStack>
    <ColorModeButton />
  </HStack>
)

const MobileNavTrigger = () => (
  <Dialog.Trigger asChild>
    <IconButton
      display={{ base: "flex", md: "none" }}
      aria-label="Open menu"
      fontSize="md"
      color="fg"
      variant="ghost"
    >
      <AiOutlineMenu />
    </IconButton>
  </Dialog.Trigger>
)

const MobileNavCloseTrigger = (props: { ref: Ref<HTMLButtonElement> }) => (
  <Dialog.CloseTrigger asChild pos="inherit" inset="0">
    <IconButton
      ref={props.ref}
      aria-label="Close menu"
      fontSize="md"
      color="fg"
      variant="ghost"
    >
      <AiOutlineClose />
    </IconButton>
  </Dialog.CloseTrigger>
)

const projectLinks = [
  {
    title: "Ark UI",
    description: "Headless components for any JS framework",
    url: "https://ark-ui.com",
  },
  {
    title: "Zag.js",
    description: "State machines for UI components",
    url: "https://zagjs.com",
  },
]

const MobileNavContent = () => {
  const pathname = usePathname()
  return (
    <Container flex="1" display="flex" flexDirection="column" pb="6">
      <Stack as="nav" aria-label="primary navigation" gap="0" py="2">
        {NAV_LINKS.map((item) => (
          <Box
            key={item.title}
            asChild
            display="flex"
            alignItems="center"
            minH="12"
            textStyle="xl"
            fontWeight="medium"
            color="fg.muted"
            focusRing="inside"
            _hover={{ color: "fg" }}
            _currentPage={{ color: "fg" }}
          >
            <Link
              href={item.url}
              aria-current={
                pathname.startsWith(`/${item.url.split("/")[1]}`)
                  ? "page"
                  : undefined
              }
            >
              {item.title}
            </Link>
          </Box>
        ))}
      </Stack>
      <Stack as="nav" aria-label="Related projects" gap="2" mt="10">
        <Text
          textStyle="xs"
          fontWeight="medium"
          letterSpacing="wider"
          textTransform="uppercase"
          color="fg.subtle"
        >
          Related projects
        </Text>
        <Stack gap="0">
          {projectLinks.map((item) => (
            <HStack
              key={item.title}
              asChild
              gap="4"
              py="2.5"
              focusRing="inside"
              className="group"
            >
              <a href={item.url} target="_blank" rel="noopener noreferrer">
                <Stack gap="0.5" flex="1">
                  <Text textStyle="md" fontWeight="medium">
                    {item.title}
                  </Text>
                  <Text textStyle="sm" color="fg.muted">
                    {item.description}
                  </Text>
                </Stack>
                <Box
                  color="fg.subtle"
                  transition="transform 0.2s, color 0.2s"
                  _groupHover={{
                    color: "fg",
                    transform: "translate(2px, -2px)",
                  }}
                >
                  <LuArrowUpRight aria-hidden />
                </Box>
              </a>
            </HStack>
          ))}
        </Stack>
      </Stack>
      <HStack justify="flex-end" mt="auto" pt="4" borderTopWidth="1px">
        <ColorModeButton />
      </HStack>
    </Container>
  )
}

const MobileNav = () => {
  const closeRef = useRef<HTMLButtonElement>(null)
  return (
    <Dialog.Root
      size="full"
      motionPreset="slide-in-top"
      initialFocusEl={() => closeRef.current}
    >
      <MobileNavTrigger />
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content shadow="none" bg="bg">
          <HeaderRoot>
            <LogoLink />
            <Spacer />
            <MobileNavCloseTrigger ref={closeRef} />
          </HeaderRoot>
          <MobileNavContent />
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  )
}

export const HeaderSection = () => {
  return (
    <Container mt="2">
      <HStack>
        <LogoLink />
        <Spacer />
        <DesktopNav />
        <MobileNav />
      </HStack>
    </Container>
  )
}
