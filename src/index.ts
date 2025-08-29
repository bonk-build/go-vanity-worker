/**
 * Welcome to Cloudflare Workers! This is your first worker.
 *
 * - Run `npm run dev` in your terminal to start a development server
 * - Open a browser tab at http://localhost:8787/ to see your worker in action
 * - Run `npm run deploy` to publish your worker
 *
 * Bind resources to your worker in `wrangler.jsonc`. After adding bindings, a type definition for the
 * `Env` object can be regenerated with `npm run cf-typegen`.
 *
 * Learn more at https://developers.cloudflare.com/workers/
 */

import mustache from "mustache";

import routes from "./routes.json";
import template from "./import.html";

mustache.parse(template);

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const url = new URL(request.url);

		for (const [host, hostConfig] of Object.entries(routes)) {
			if (url.hostname == host) {
				for (const [path, pathConfig] of Object.entries(hostConfig)){
					if (url.pathname.startsWith(path)) {
						const pkg = `${host}${path}`;

						const goGet = url.searchParams.get("go-get")
						if (goGet && parseInt(goGet) == 1) {
							return new Response(
								mustache.render(template, {
									pkg,
									...pathConfig,
								}), {
									headers: {
										"content-type": "text/html"
									}
								}
							);
						} else {
							return Response.redirect("https://pkg.go.dev/" + pkg, 308);
						}
					}
				}
			}
		}
		
		return new Response('directory not found', {
			status: 404,
		});
	},
} satisfies ExportedHandler<Env>;
