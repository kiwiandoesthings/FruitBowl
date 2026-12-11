// @ts-check
import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import cloudflare from "@astrojs/cloudflare";
import basicSsl from "@vitejs/plugin-basic-ssl";
import fs from "node:fs";
import path from "node:path";

import preact from "@astrojs/preact";

const isDev = process.env.NODE_ENV === "development";

// https://astro.build/config
export default defineConfig({
  	adapter: isDev ? node({ mode: "standalone" }) : cloudflare(),
  	server: {
    	host: "fruitbowl.test.kiwiandoesthings.place",
    	port: 4321
  	},
  	output: "server",
  	vite: {
    	server: {
      		hmr: {
        		protocol: "wss",
        		host: "fruitbowl.test.kiwiandoesthings.place",
        		port: 4321,
      		},
    	},
    	plugins: [
      	basicSsl(),
	  		{
    			name: "serve-embed-loader",
    			apply: "serve",
    			configureServer(server) {
      				server.middlewares.use("/embed_loader.js", (req, res, next) => {
      	  				const file = path.resolve("public/embed_loader.js");
      	  				fs.readFile(file, (err, data) => {
      	  					if (err) {
								return next();
							}
      	  					res.setHeader("Content-Type", "application/javascript");
      	  					res.setHeader("Cache-Control", "no-store");
      	  					res.setHeader("Access-Control-Allow-Origin", "*");
      	  					res.end(data);
       	 				});
      				});
    			},
  			}
    	]
  	},
  	integrations: [preact()]
});