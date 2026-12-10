import { Prose } from "compositions/ui/prose"
import Markdown from "react-markdown"

export const ProseWithReactMarkdown = () => {
  return (
    <Prose mx="auto">
      <Markdown>
        {`
  ## Heading
  
  Based on your Iodis package. So [click here](https://example.com) to confirm your plan.
  
  - first item
  - second item
  - second item
  - second item
  
  [title](https://example.com)
    `}
      </Markdown>
    </Prose>
  )
}
