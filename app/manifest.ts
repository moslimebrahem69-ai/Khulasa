import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "خلاصة — ملخص فيديوهات يوتيوب", short_name: "خلاصة",
    description: "لخّص أي فيديو يوتيوب: خلاصة وفصول بأوقات ونقاط وأسئلة اختبار.",
    start_url: "/", scope: "/", display: "standalone", orientation: "portrait",
    background_color: "#F6F5F2", theme_color: "#1B1F3B", lang: "ar", dir: "rtl",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
