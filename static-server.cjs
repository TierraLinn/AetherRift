const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const port = Number(process.env.PORT || 4297);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8"
};

function send(res, status, body, type = "text/plain; charset=utf-8") {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-cache" });
  res.end(body);
}

http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname === "/.netlify/functions/analyze-sky") {
    send(res, 503, JSON.stringify({
      error: "Local static server does not proxy OpenAI. Deploy to Netlify or test the function separately.",
      setupRequired: true
    }), "application/json; charset=utf-8");
    return;
  }
  if (url.pathname === "/.netlify/functions/create-checkout-session") {
    send(res, 503, JSON.stringify({
      error: "Local static server does not create Stripe checkout sessions. Deploy to Netlify and add STRIPE_SECRET_KEY plus STRIPE_PRICE_ID.",
      setupRequired: true
    }), "application/json; charset=utf-8");
    return;
  }

  const clean = decodeURIComponent(url.pathname).replace(/^\/+/, "");
  const requested = clean && clean !== "/" ? clean : "index.html";
  const filePath = path.resolve(root, requested);
  if (!filePath.startsWith(root)) {
    send(res, 403, "Forbidden");
    return;
  }
  const finalPath = fs.existsSync(filePath) && fs.statSync(filePath).isFile()
    ? filePath
    : path.join(root, "index.html");
  fs.readFile(finalPath, (error, data) => {
    if (error) send(res, 404, "Not found");
    else send(res, 200, data, types[path.extname(finalPath)] || "application/octet-stream");
  });
}).listen(port, () => {
  console.log(`AetherRift running at http://127.0.0.1:${port}/`);
});
