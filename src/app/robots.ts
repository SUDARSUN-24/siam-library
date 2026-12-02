import type { MetadataRoute } from "next";

/** /robots.txt: the public catalogue can be indexed; the staff area and the API cannot. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
  };
}
