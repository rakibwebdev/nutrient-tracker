// app/manifest.ts
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "Ration AI - Nutrient Tracker",
        short_name: "Ration AI",
        description: "Gemini-powered calorie, macro, and micronutrient log",
        start_url: "/",
        display: "standalone",
        background_color: "#111827",
        theme_color: "#D9A628",
        icons: [
            {
                src: "/icon.svg",
                sizes: "192x192",
                type: "image/svg",
            },
            {
                src: "/icon.svg",
                sizes: "512x512",
                type: "image/svg",
            },
        ],
    };
}
