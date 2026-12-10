import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "X Wrapped 2026",
    short_name: "X Wrapped 26",
    description:
      "Your year on the X timeline, decoded into 7 interactive stories.",
    start_url: "/",
    display: "standalone",
    background_color: "#050505",
    theme_color: "#1ED760",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
