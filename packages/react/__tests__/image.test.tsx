import { Image } from "@iodis-ui/react"
import { render } from "./core/render"

describe("Image", () => {
  it("keeps the io-image class when a className is passed", () => {
    const { getByRole } = render(
      <Image className="custom-image" alt="example" />,
    )
    const img = getByRole("img")
    expect(img).toHaveClass("io-image")
    expect(img).toHaveClass("custom-image")
  })
})
