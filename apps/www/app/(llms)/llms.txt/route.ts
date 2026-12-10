import { BASE_URL } from "@/lib/constants"

export const dynamic = "force-static"

export const GET = async () => {
  const documentSets = [
    {
      title: "Complete documentation",
      href: `${BASE_URL}/llms-full.txt`,
      description:
        "The complete IodisUI documentation including all components, styling and theming",
    },
    {
      title: "Components",
      href: `${BASE_URL}/llms-components.txt`,
      description: "Documentation for all components in IodisUI.",
    },
    {
      title: "Charts",
      href: `${BASE_URL}/llms-charts.txt`,
      description: "Documentation for the charts in IodisUI.",
    },
    {
      title: "Styling",
      href: `${BASE_URL}/llms-styling.txt`,
      description: "Documentation for the styling system in IodisUI.",
    },
    {
      title: "Theming",
      href: `${BASE_URL}/llms-theming.txt`,
      description: "Documentation for theming IodisUI.",
    },
  ]

  const content = TEMPLATE.replace(
    "%DOCUMENT_SETS%",
    documentSets
      .map((set) => `- [${set.title}](${set.href}): ${set.description}`)
      .join("\n"),
  )

  return new Response(content)
}

const TEMPLATE = `
# IodisUI Documentation for LLMs

> IodisUI is an accessible component system for building products with speed

## Documentation Sets

%DOCUMENT_SETS%

## Notes

- The complete documentation includes all content from the official documentation
- Package-specific documentation files contain only the content relevant to that package
- The content is automatically generated from the same source as the official documentation
`
