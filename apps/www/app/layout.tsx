import { docsConfig } from "@/docs.config"
import { BASE_URL } from "@/lib/constants"
import type { Metadata } from "next"
import {
  Figtree,
  Inter,
  Outfit,
  Roboto,
  Wix_Madefor_Text,
} from "next/font/google"
import localFont from "next/font/local"
import { Provider } from "./provider"
import "./scrollbar.css"
import "./shiki.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

const figTree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
})

const roboto = Roboto({
  subsets: ["latin"],
  variable: "--font-roboto",
  weight: ["100", "300", "400", "500", "700", "900"],
})

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
})

const wixMadeforText = Wix_Madefor_Text({
  subsets: ["latin"],
  variable: "--font-wix-madefor",
})

const geistSans = localFont({
  src: "../public/fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
})
const geistMono = localFont({
  src: "../public/fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
})

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    template: docsConfig.titleTemplate,
    default: docsConfig.title,
  },
  description: docsConfig.description,
  openGraph: {
    images: "/og-image.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      suppressHydrationWarning
      lang="en"
      className={[
        inter.variable,
        figTree.variable,
        roboto.variable,
        outfit.variable,
        wixMadeforText.variable,
        geistSans.variable,
        geistMono.variable,
      ].join(" ")}
    >
      <body suppressHydrationWarning>
        <Provider>{children}</Provider>
      </body>
    </html>
  )
}
