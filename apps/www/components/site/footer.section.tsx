import { Logo } from "@/components/logo"
import { Box, Container, SimpleGrid, Stack, Text } from "@iodis-ui/react"
import Link from "next/link"

const linkTree = [
  {
    title: "Documentation",
    items: [
      { label: "Components", href: "/docs/components/concepts/overview" },
      { label: "Theming", href: "/docs/theming/overview" },
      { label: "Styling", href: "/docs/styling/overview" },
      { label: "Get Started", href: "/docs/get-started/installation" },
    ],
  },
  {
    title: "Projects",
    items: [
      { label: "Zag.js", href: "https://zagjs.com" },
      { label: "Ark UI", href: "https://ark-ui.com" },
    ],
  },
]

export const FooterSection = () => {
  return (
    <footer role="contentinfo">
      <Container py="8" fontSize="sm">
        <Stack
          direction={{ base: "column", md: "row" }}
          justify="space-between"
          align="flex-start"
          gap={{ base: "12", md: "8" }}
        >
          <Stack align="flex-start" gap="4">
            <Logo ms="-5px" />
            <Text color="fg.muted">
              &copy; {new Date().getFullYear()} IodisUI
            </Text>
          </Stack>
          <SimpleGrid
            width="full"
            columns={{ base: 1, sm: 2 }}
            gap="10"
            maxW={{ md: "2xl" }}
            pb={{ md: "20" }}
          >
            {linkTree.map((column) => (
              <Stack key={column.title} direction="column" gap="4">
                <Text>{column.title}</Text>
                {column.items.map((item) => (
                  <Box key={item.label} asChild color="fg.muted">
                    <Link href={item.href}>{item.label}</Link>
                  </Box>
                ))}
              </Stack>
            ))}
          </SimpleGrid>
        </Stack>
      </Container>
    </footer>
  )
}
