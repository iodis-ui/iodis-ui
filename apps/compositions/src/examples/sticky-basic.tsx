import { Box, Sticky, Text } from "@iodis-ui/react"

export const StickyBasic = () => {
  return (
    <Box maxW="sm" height="48" overflowY="auto" borderWidth="1px" rounded="l2">
      {sections.map((section) => (
        <Box key={section.title}>
          <Sticky
            bg="bg.subtle"
            px="4"
            py="2"
            borderBottomWidth="1px"
            fontWeight="medium"
          >
            {section.title}
          </Sticky>
          {section.items.map((item) => (
            <Text key={item} px="4" py="2" textStyle="sm">
              {item}
            </Text>
          ))}
        </Box>
      ))}
    </Box>
  )
}

const sections = [
  { title: "Fruits", items: ["Apple", "Banana", "Cherry", "Mango"] },
  { title: "Vegetables", items: ["Carrot", "Leek", "Pepper", "Spinach"] },
  { title: "Grains", items: ["Barley", "Oats", "Rice", "Wheat"] },
]
