import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HikeMuna",
    short_name: "HikeMuna",
    description:
      "Discover affordable Philippine hikes, join trusted organizers, and track trail progress.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f0e4",
    theme_color: "#123b31",
    orientation: "portrait",
    categories: ["travel", "sports", "lifestyle"],
    icons: [
      {
        src: "/favicon.ico",
        sizes: "48x48",
        type: "image/x-icon",
      },
    ],
  };
}
