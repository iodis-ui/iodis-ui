import { docs, guides } from "@/.velite"
import { BASE_URL } from "@/lib/constants"
import type { MetadataRoute } from "next"

const pages = ["", "/guides", "/playground"]

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...pages.map((path) => ({ url: `${BASE_URL}${path}` })),
    ...docs.map((doc) => ({ url: `${BASE_URL}/${doc.slug}` })),
    ...guides.map((guide) => ({ url: `${BASE_URL}/${guide.slug}` })),
  ]
}
