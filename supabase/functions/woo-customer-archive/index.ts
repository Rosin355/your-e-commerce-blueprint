import { archiveHandler } from "./handler.ts";
Deno.serve(archiveHandler((name) => Deno.env.get(name), fetch));
