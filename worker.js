import {api} from "./api.js";

// /api/ is the booking API. The rest serves videos in parts (HTTP Range). Static assets ignore Range, and Safari won't play a video without it.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) return api(request, env, url);
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") || "");
    const headers = new Headers(request.headers);
    if (range) { headers.delete("If-None-Match"); headers.delete("Range"); }
    const res = await env.ASSETS.fetch(new Request(request, {headers}));
    if (!url.pathname.endsWith(".mp4") || res.status !== 200 || request.method !== "GET") return res;
    const out = new Headers(res.headers);
    out.set("Accept-Ranges", "bytes");
    if (!range || (!range[1] && !range[2])) return new Response(res.body, {headers: out});
    const data = await res.arrayBuffer(), size = data.byteLength;
    const start = range[1] ? +range[1] : Math.max(0, size - range[2]);
    const end = range[1] && range[2] ? Math.min(+range[2], size - 1) : size - 1;
    if (start > end) return new Response(null, {status: 416, headers: {"Content-Range": "bytes */" + size}});
    out.set("Content-Range", `bytes ${start}-${end}/${size}`);
    out.set("Content-Length", end - start + 1);
    return new Response(data.slice(start, end + 1), {status: 206, headers: out});
  }
};
