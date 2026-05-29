import { URL, fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
	resolve: {
		alias: {
			"@": fileURLToPath(new URL("./src", import.meta.url)),
		},
	},
	plugins: [
		react(),
		tailwindcss(),
		VitePWA({
			registerType: "autoUpdate",
			includeAssets: ["favicon.svg", "apple-touch-icon.svg"],
			manifest: {
				name: "Kono — Aprueba el carnet jugando",
				short_name: "Kono",
				description:
					"Prepara el carnet de conducir Permiso B en España jugando, al estilo Duolingo. Test DGT oficiales, gamificado y offline.",
				theme_color: "#FF6B2C",
				background_color: "#FAFAF7",
				display: "standalone",
				orientation: "portrait",
				lang: "es",
				start_url: "/",
				scope: "/",
				icons: [
					{ src: "/pwa-192.svg", sizes: "192x192", type: "image/svg+xml" },
					{ src: "/pwa-512.svg", sizes: "512x512", type: "image/svg+xml" },
					{
						src: "/pwa-512-maskable.svg",
						sizes: "512x512",
						type: "image/svg+xml",
						purpose: "maskable",
					},
				],
			},
			workbox: {
				globPatterns: ["**/*.{js,css,html,svg,png,woff2,ttf,json}"],
				runtimeCaching: [
					{
						urlPattern: ({ url }) => url.hostname === "sedeweb.dgt.gob.es",
						handler: "CacheFirst",
						options: {
							cacheName: "dgt-images",
							expiration: {
								maxEntries: 2000,
								maxAgeSeconds: 60 * 60 * 24 * 90,
							},
							cacheableResponse: { statuses: [0, 200] },
						},
					},
				],
			},
		}),
	],
});
