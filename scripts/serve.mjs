import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const root = join(process.cwd(), "apps", "desktop");
const port = Number(process.env.PORT || 4173);
const execFileAsync = promisify(execFile);

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

createServer(async (request, response) => {
  const url = new URL(request.url || "/", `http://127.0.0.1:${port}`);

  if (url.pathname === "/api/accessories") {
    try {
      const args = ["-ExecutionPolicy", "Bypass", "-File", join(process.cwd(), "scripts", "scan-accessories.ps1")];
      if (url.searchParams.get("unsupported") === "1") args.push("-IncludeUnsupported");
      const { stdout } = await execFileAsync(
        "powershell.exe",
        args,
        { timeout: 120_000, windowsHide: true }
      );
      response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
      response.end(stdout.trim() || "[]");
    } catch (error) {
      response.writeHead(500, { "content-type": "application/json; charset=utf-8" });
      response.end(JSON.stringify({ error: "accessory scan failed", message: error.message }));
    }
    return;
  }

  if (url.pathname === "/api/gamepads") {
    try {
      const args = ["-ExecutionPolicy", "Bypass", "-File", join(process.cwd(), "scripts", "scan-gamepads.ps1")];
      if (url.searchParams.get("unsupported") === "1") args.push("-IncludeUnsupported");
      const { stdout } = await execFileAsync(
        "powershell.exe",
        args,
        { timeout: 120_000, windowsHide: true }
      );
      response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
      response.end(stdout.trim() || "[]");
    } catch (error) {
      response.writeHead(500, { "content-type": "application/json; charset=utf-8" });
      response.end(JSON.stringify({ error: "gamepad scan failed", message: error.message }));
    }
    return;
  }

  const requested = normalize(url.pathname === "/" ? "/index.html" : url.pathname);
  const file = join(root, requested);

  if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  response.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream" });
  createReadStream(file).pipe(response);
}).listen(port, "127.0.0.1", () => {
  console.log(`BatteryHub desktop preview: http://127.0.0.1:${port}`);
});
