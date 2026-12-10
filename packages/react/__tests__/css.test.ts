import { defaultSystem } from "../src"

const { css } = defaultSystem

describe("css", () => {
  test("works", () => {
    expect(
      css({
        "--bg": "colors.pink.400",
        color: "red",
        _hover: { color: "pink!" },
        mt: { base: "40px", md: "20px" },
        padding: ["10px", "20px"],
      }),
    ).toMatchInlineSnapshot(`
      {
        "--bg": "var(--io-colors-pink-400)",
        "@media (hover: hover)": {
          "&:is(:hover, [data-hover]):not(:disabled, [data-disabled])": {
            "color": "pink !important",
          },
        },
        "@media screen and (min-width: 30rem)": {
          "padding": "20px",
        },
        "@media screen and (min-width: 48rem)": {
          "marginTop": "20px",
        },
        "color": "red",
        "marginTop": "40px",
        "padding": "10px",
      }
    `)
  })

  test("array syntax", () => {
    const result = css({
      color: "primary",
      fontSize: [2, 3, 4],
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "@media screen and (min-width: 30rem)": {
          "fontSize": 3,
        },
        "@media screen and (min-width: 48rem)": {
          "fontSize": 4,
        },
        "color": "primary",
        "fontSize": 2,
      }
    `)
  })

  test("native conditional", () => {
    const result = css({
      color: "primary",
      "&:hover": {
        color: "secondary",
      },
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "&:hover": {
          "color": "secondary",
        },
        "color": "primary",
      }
    `)
  })

  test("nested responsive", () => {
    const result = css({
      color: "primary",
      "& h1": {
        py: [3, 4],
      },
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "& h1": {
          "@media screen and (min-width: 30rem)": {
            "paddingBlock": "var(--io-spacing-4)",
          },
          "paddingBlock": "var(--io-spacing-3)",
        },
        "color": "primary",
      }
    `)
  })

  test("handles negative margins", () => {
    const result = css({
      mt: -3,
      mx: -4,
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "marginInline": "calc(var(--io-spacing-4) * -1)",
        "marginTop": "calc(var(--io-spacing-3) * -1)",
      }
    `)
  })

  test("skip breakpoints", () => {
    const result = css({
      width: ["100%", null, "50%"],
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "@media screen and (min-width: 48rem)": {
          "width": "50%",
        },
        "width": "100%",
      }
    `)
  })

  test("pseudo selectors are transformed", () => {
    const result = css({
      _before: {
        paddingBottom: 2,
        paddingLeft: [2, 3, 4],
        paddingRight: { base: 1, sm: 2 },
      },
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "&::before": {
          "@media screen and (min-width: 30rem)": {
            "paddingLeft": "var(--io-spacing-3)",
            "paddingRight": "var(--io-spacing-2)",
          },
          "@media screen and (min-width: 48rem)": {
            "paddingLeft": "var(--io-spacing-4)",
          },
          "paddingBottom": "var(--io-spacing-2)",
          "paddingLeft": "var(--io-spacing-2)",
          "paddingRight": "var(--io-spacing-1)",
        },
      }
    `)
  })

  test("responsive text styles", () => {
    const result = css({
      textStyle: ["sm", "lg"],
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "@media screen and (min-width: 30rem)": {
          "fontSize": "var(--io-font-sizes-lg)",
          "lineHeight": "1.75rem",
        },
        "fontSize": "var(--io-font-sizes-sm)",
        "lineHeight": "1.25rem",
      }
    `)
  })

  test("backdrop filter", () => {
    const result = css({
      backdropFilter: "auto",
      backdropHueRotate: "90",
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "--backdrop-hue-rotate": "hue-rotate(90deg)",
        "backdropFilter": "var(--backdrop-blur) var(--backdrop-brightness) var(--backdrop-contrast) var(--backdrop-grayscale) var(--backdrop-hue-rotate) var(--backdrop-invert) var(--backdrop-opacity) var(--backdrop-saturate) var(--backdrop-sepia)",
      }
    `)
  })

  test("important syntax", () => {
    const result = css({
      background: "#fff!important",
      color: "#fff!",
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "--bg-currentcolor": "#fff !important",
        "background": "#fff !important",
        "color": "#fff !important",
      }
    `)
  })

  test("important marker is only read at the end of a value", () => {
    expect(css({ content: '"Hello!"' })).toEqual({ content: '"Hello!"' })
    expect(css({ _before: { content: '"!"' } })).toEqual({
      "&::before": { content: '"!"' },
    })
    expect(css({ backgroundImage: "url(/a!b.png)" })).toEqual({
      backgroundImage: "url(/a!b.png)",
    })
    expect(css({ fontFamily: "'Wow! Sans', sans-serif" })).toEqual({
      fontFamily: "'Wow! Sans', sans-serif",
    })

    expect(css({ color: "red!" })).toEqual({ color: "red !important" })
    expect(css({ color: "red !important" })).toEqual({
      color: "red !important",
    })
    expect(css({ color: "red!important " })).toEqual({
      color: "red !important",
    })
    expect(css({ color: "red ! important" })).toEqual({
      color: "red !important",
    })
  })

  test("expand css var token", () => {
    const result = css({
      "--banner-height": "sizes.small",
      "--checkbox-disabled-color": "colors.red.300",
      "&:disabled": {
        color: "var(--checkbox-disabled-color)",
      },
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "&:disabled": {
          "color": "var(--checkbox-disabled-color)",
        },
        "--banner-height": "sizes.small",
        "--checkbox-disabled-color": "var(--io-colors-red-300)",
      }
    `)
  })

  test("expand responsive css var token", () => {
    const result = css({
      "--checkbox-disabled-color": ["colors.pinkish", "colors.redish"],
      "&:disabled": {
        color: "var(--checkbox-disabled-color)",
      },
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "&:disabled": {
          "color": "var(--checkbox-disabled-color)",
        },
        "--checkbox-disabled-color": "colors.pinkish",
        "@media screen and (min-width: 30rem)": {
          "--checkbox-disabled-color": "colors.redish",
        },
      }
    `)
  })

  test("resolve peer selectors", () => {
    const result = css({
      bg: "red.300",
      _peerChecked: {
        bg: "transparent",
      },
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "--bg-currentcolor": "var(--io-colors-red-300)",
        ".peer:is(:checked, [data-checked], [aria-checked=true], [data-state=checked]) ~ &": {
          "--bg-currentcolor": "var(--io-colors-transparent)",
          "background": "var(--io-colors-transparent)",
        },
        "background": "var(--io-colors-red-300)",
      }
    `)
  })

  test("color mix", () => {
    const result = css({
      bg: "red.300/30",
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "--bg-currentcolor": "var(--mix-background, var(--io-colors-red-300))",
        "--mix-background": "color-mix(in srgb, var(--io-colors-red-300) 30%, transparent)",
        "background": "var(--mix-background, var(--io-colors-red-300))",
      }
    `)
  })

  test("color mix", () => {
    const result = css({
      bg: "red.300/30",
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "--bg-currentcolor": "var(--mix-background, var(--io-colors-red-300))",
        "--mix-background": "color-mix(in srgb, var(--io-colors-red-300) 30%, transparent)",
        "background": "var(--mix-background, var(--io-colors-red-300))",
      }
    `)
  })

  test("color palette", () => {
    const result = css({
      bg: "colorPalette.300",
      colorPalette: "red",
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "--bg-currentcolor": "var(--io-colors-color-palette-300)",
        "--io-colors-color-palette-100": "var(--io-colors-red-100)",
        "--io-colors-color-palette-200": "var(--io-colors-red-200)",
        "--io-colors-color-palette-300": "var(--io-colors-red-300)",
        "--io-colors-color-palette-400": "var(--io-colors-red-400)",
        "--io-colors-color-palette-50": "var(--io-colors-red-50)",
        "--io-colors-color-palette-500": "var(--io-colors-red-500)",
        "--io-colors-color-palette-600": "var(--io-colors-red-600)",
        "--io-colors-color-palette-700": "var(--io-colors-red-700)",
        "--io-colors-color-palette-800": "var(--io-colors-red-800)",
        "--io-colors-color-palette-900": "var(--io-colors-red-900)",
        "--io-colors-color-palette-950": "var(--io-colors-red-950)",
        "--io-colors-color-palette-border": "var(--io-colors-red-border)",
        "--io-colors-color-palette-contrast": "var(--io-colors-red-contrast)",
        "--io-colors-color-palette-emphasized": "var(--io-colors-red-emphasized)",
        "--io-colors-color-palette-fg": "var(--io-colors-red-fg)",
        "--io-colors-color-palette-focus-ring": "var(--io-colors-red-focus-ring)",
        "--io-colors-color-palette-muted": "var(--io-colors-red-muted)",
        "--io-colors-color-palette-solid": "var(--io-colors-red-solid)",
        "--io-colors-color-palette-subtle": "var(--io-colors-red-subtle)",
        "background": "var(--io-colors-color-palette-300)",
      }
    `)
  })

  test("token reference", () => {
    const result = css({
      border: {
        base: "1px solid {colors.white}",
        _dark: "2px solid {colors.green.300}",
      },
    })

    expect(result).toMatchInlineSnapshot(`
      {
        ".dark &, .dark .io-theme:not(.light) &": {
          "border": "2px solid var(--io-colors-green-300)",
        },
        "border": "1px solid var(--io-colors-white)",
      }
    `)
  })

  test("width and height", () => {
    const result = css({
      "--size": "sizes.3",
      w: "3",
      h: "3",
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "--size": "var(--io-sizes-3)",
        "height": "var(--io-sizes-3)",
        "width": "var(--io-sizes-3)",
      }
    `)
  })

  test("should expand hideFrom and showFrom", () => {
    const result = css({
      hideFrom: "md",
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "@media screen and (min-width: 48rem)": {
          "display": "none",
        },
      }
    `)

    const result2 = css({
      hideBelow: "md",
    })

    expect(result2).toMatchInlineSnapshot(`
      {
        "@media screen and (max-width: 47.9975rem)": {
          "display": "none",
        },
      }
    `)
  })

  test("space x and y", () => {
    const result = css({
      spaceX: "2",
      spaceXReverse: true,
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "& > :not(style, [hidden]) ~ :not(style, [hidden])": {
          "--space-x-reverse": "1",
          "marginInlineEnd": "calc(var(--io-spacing-2) * var(--space-x-reverse))",
          "marginInlineStart": "calc(var(--io-spacing-2) * calc(1 - var(--space-x-reverse)))",
        },
      }
    `)
  })

  test("color opacity modifier in css var", () => {
    const result = css({
      "--bg": "{colors.red.300/30}",
      "--color": "{pink/40}",
      border: "2px solid {colors.red.300}",
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "--bg": "color-mix(in srgb, var(--io-colors-red-300) 30%, transparent)",
        "--color": "color-mix(in srgb, pink 40%, transparent)",
        "border": "2px solid var(--io-colors-red-300)",
      }
    `)
  })

  test("merge layer styles", () => {
    const result = css({
      layerStyle: "fill.subtle",
      color: "inherit",
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "--bg-currentcolor": "var(--io-colors-color-palette-subtle)",
        "background": "var(--io-colors-color-palette-subtle)",
        "color": "inherit",
      }
    `)
  })

  test("media query order", () => {
    const result = css({
      flex: [undefined, undefined, 1, 5],
      display: ["none", "none", "flex"],
      h: "100vh",
      minH: "200px",
      position: "sticky",
      top: "0",
      borderLeft: [undefined, "2px solid red"],
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "@media screen and (min-width: 30rem)": {
          "borderLeft": "2px solid red",
          "display": "none",
        },
        "@media screen and (min-width: 48rem)": {
          "display": "flex",
          "flex": 1,
        },
        "@media screen and (min-width: 64rem)": {
          "flex": 5,
        },
        "display": "none",
        "height": "100vh",
        "minHeight": "200px",
        "position": "sticky",
        "top": "0",
      }
    `)
  })

  test("skip breakpoints with grid properties", () => {
    const result = css({
      gridColumn: ["span 1/span 1", null, "span 2/span 2"],
      gridRow: [null, "span 3/span 3", null, "span 4/span 4"],
    })

    expect(result).toMatchInlineSnapshot(`
      {
        "@media screen and (min-width: 30rem)": {
          "gridRow": "span 3/span 3",
        },
        "@media screen and (min-width: 48rem)": {
          "gridColumn": "span 2/span 2",
        },
        "@media screen and (min-width: 64rem)": {
          "gridRow": "span 4/span 4",
        },
        "gridColumn": "span 1/span 1",
      }
    `)
  })
})
