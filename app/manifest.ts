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
                src: "/icon.png",
                sizes: "any",
                type: "image/png",
            },
        ],
    };
}
