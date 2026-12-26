import type { NextConfig } from "next";

// Hosts autorizados a passar pelo otimizador de imagens (/_next/image).
// O host da API muda por ambiente, então vem de NEXT_PUBLIC_BASE_API_URL.
const apiUrl = process.env.NEXT_PUBLIC_BASE_API_URL
	? new URL(process.env.NEXT_PUBLIC_BASE_API_URL)
	: null;

const nextConfig: NextConfig = {
	images: {
		remotePatterns: [
			{
				protocol: "https",
				hostname: "cdn.paroquiasaojosecaraguatatuba.org.br",
				pathname: "/**",
			},
			{
				protocol: "https",
				hostname: "cdn.paroquiasaojosecaragua.org.br",
				pathname: "/**",
			},
			...(apiUrl
				? [
						{
							protocol: (apiUrl.protocol === "http:" ? "http" : "https") as
								| "http"
								| "https",
							hostname: apiUrl.hostname,
							port: apiUrl.port,
							pathname: "/attachments/**",
						},
					]
				: []),
		],
	},
};

export default nextConfig;

// Enable calling `getCloudflareContext()` in `next dev`.
// See https://opennext.js.org/cloudflare/bindings#local-access-to-bindings.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
