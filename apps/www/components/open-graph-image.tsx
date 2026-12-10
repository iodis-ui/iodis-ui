/* eslint-disable @next/next/no-img-element */
/* eslint-disable jsx-a11y/alt-text */
import { LOGO_MARK_PATH } from "@/lib/logo-mark"
import { SVGProps } from "react"

export const size = {
  width: 1200,
  height: 630,
}

function Logo(props: { style?: React.CSSProperties }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "18px",
        color: "rgba(240, 240, 240, 1)",
        ...props.style,
      }}
    >
      <svg width="55" height="55" viewBox="0 0 36 36" fill="none">
        <path fill="currentColor" fillRule="evenodd" d={LOGO_MARK_PATH} />
      </svg>
      <div
        style={{
          fontFamily: "Satoshi",
          fontSize: "40px",
          fontWeight: 700,
          letterSpacing: "-0.02em",
        }}
      >
        IodisUI
      </div>
    </div>
  )
}

function ThunderIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="20"
      height="28"
      viewBox="0 0 20 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M0.100071 15.1526L14.8401 0.103706C15.1154 -0.177432 15.5587 0.164687 15.3727 0.51492L9.88659 10.8519C9.76408 11.0823 9.92648 11.3636 10.1819 11.3636H19.6629C19.9683 11.3636 20.1157 11.7482 19.8924 11.9625L3.27842 27.9028C2.98053 28.1886 2.53713 27.7859 2.77629 27.4468L10.641 16.2931C10.8022 16.0644 10.6434 15.7441 10.3685 15.7441H0.33723C0.0368319 15.7441 -0.113073 15.3702 0.100071 15.1526Z"
        fill="currentColor"
      />
    </svg>
  )
}

export interface OpenGraphImageProps {
  backgroundSrc: ArrayBuffer
  title?: string
  category?: string
  description?: string | null
}

export function OpenGraphImage({
  title,
  category,
  backgroundSrc,
  description,
}: OpenGraphImageProps) {
  return (
    <div
      style={{
        display: "flex",
        width: size.width,
        height: size.height,
        padding: "53px 98px",
      }}
    >
      <img
        src={backgroundSrc as unknown as string}
        width={size.width}
        height={size.height}
        style={{ position: "absolute", top: 0, left: 0 }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "flex-start",
        }}
      >
        <Logo style={{ marginBottom: "65px" }} />
        {category ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "13px",
              color: "rgba(14, 200, 172, 1)",
              fontFamily: "Satoshi",
              fontSize: "28px",
              fontWeight: 700,
              lineHeight: "37.8px",
              letterSpacing: "-0.03em",
              textAlign: "left",
              marginBottom: "26px",
            }}
          >
            <ThunderIcon /> {category}
          </div>
        ) : (
          <div
            style={{
              height: "65px",
            }}
          />
        )}
        <div
          style={{
            color: "rgba(240, 240, 240, 1)",
            fontFamily: "Satoshi",
            fontSize: "65px",
            fontWeight: 700,
            lineHeight: "87.75px",
            letterSpacing: "-0.03em",
            textAlign: "left",
            textWrap: "wrap",
            maxWidth: "719px",
          }}
        >
          {title}
        </div>
        {description ? (
          <div
            style={{
              color: "rgba(240, 240, 240, 0.8)",
              fontFamily: "Satoshi",
              fontSize: "28px",
              fontWeight: 400,
              lineHeight: "37.8px",
              letterSpacing: "-0.03em",
              textAlign: "left",
              textWrap: "wrap",
              maxWidth: "719px",
              marginTop: "26px",
              wordBreak: "break-all",
            }}
          >
            {description.length > 120
              ? `${description.slice(0, 120)}...`
              : description}
          </div>
        ) : null}
      </div>

      <div
        style={{
          display: "flex",
          position: "absolute",
          bottom: "53px",
          left: "98px",
          right: "98px",
          height: "7px",
          background: "rgba(14, 200, 172, 1)",
        }}
      />
    </div>
  )
}
