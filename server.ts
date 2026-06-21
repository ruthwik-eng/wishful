import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer, ViteDevServer } from "vite";
import Jimp from "jimp";

async function startServer() {
  const app = express();
  const PORT = 3000;

  let vite: ViteDevServer | null = null;
  const isDev = process.env.NODE_ENV !== "production";

  // Serve 3D model files directly before Vite middleware can intercept
  app.get("/models/:filename", (req, res) => {
    const filePath = path.resolve(process.cwd(), "public", "models", req.params.filename);
    console.log(`[models] Requested: ${req.params.filename}, resolved path: ${filePath}, exists: ${fs.existsSync(filePath)}`);
    if (fs.existsSync(filePath)) {
      const stat = fs.statSync(filePath);
      res.setHeader("Content-Type", "model/gltf-binary");
      res.setHeader("Content-Length", stat.size);
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      const stream = fs.createReadStream(filePath);
      stream.pipe(res);
    } else {
      res.status(404).send("Model not found");
    }
  });

  // 1. Setup Vite Dev Middleware in development mode
  if (isDev) {
    vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "custom", // Allows manual HTML handling for meta injection!
    });
    app.use(vite.middlewares);
  } else {
    // In production, serve bundles assets directly and cache them
    app.use("/assets", express.static(path.join(process.cwd(), "dist", "assets")));
  }

  // 2. Healthcheck endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // 3. Dynamic Open Graph image generation endpoint (1200x630 PNG)
  app.get("/api/og-image", async (req, res, next) => {
    try {
      const nameParam = req.query.name || "Special Someone";
      const nameStr = typeof nameParam === "string" ? nameParam.trim() : "Special Someone";
      const cleanName = nameStr.toUpperCase(); // Capitalized for maximum prominence

      // Create raw 1200x630 pixel canvas for social shares
      const width = 1200;
      const height = 630;
      const image = await new Promise<InstanceType<typeof Jimp>>((resolve, reject) => {
        new Jimp(width, height, (err, img) => {
          if (err) reject(err);
          else resolve(img);
        });
      });

      // Render royal diagonal background gradient: Slate-950 to Royal purple
      image.scan(0, 0, width, height, (x, y, idx) => {
        const factorY = y / height;
        const factorX = x / width;
        const factor = (factorX + factorY) / 2;
        image.bitmap.data[idx] = Math.floor(11 + factor * 130);     // R (Slate to deep magenta)
        image.bitmap.data[idx + 1] = Math.floor(15 + factor * 5);    // G
        image.bitmap.data[idx + 2] = Math.floor(26 + factor * 88);   // B
        image.bitmap.data[idx + 3] = 255;                           // A
      });

      // Helper to render anti-aliased solid circles (for decorative balloons)
      function drawCircle(cx: number, cy: number, r: number, color: {r: number, g: number, b: number, a: number}) {
        for (let y = Math.max(0, cy - r); y < Math.min(height, cy + r); y++) {
          for (let x = Math.max(0, cx - r); x < Math.min(width, cx + r); x++) {
            const dx = x - cx;
            const dy = y - cy;
            if (dx * dx + dy * dy <= r * r) {
              const idx = (y * width + x) * 4;
              const alpha = color.a / 255;
              image.bitmap.data[idx] = Math.floor(color.r * alpha + image.bitmap.data[idx] * (1 - alpha));
              image.bitmap.data[idx+1] = Math.floor(color.g * alpha + image.bitmap.data[idx+1] * (1 - alpha));
              image.bitmap.data[idx+2] = Math.floor(color.b * alpha + image.bitmap.data[idx+2] * (1 - alpha));
            }
          }
        }
      }

      // Helper to draw cute wavy ribbons for the balloons
      function drawVerticalWavyLine(startX: number, startY: number, length: number) {
        for (let dy = 0; dy < length; dy++) {
          const y = startY + dy;
          if (y < 0 || y >= height) continue;
          const waveX = Math.floor(startX + Math.sin(y / 15) * 5);
          if (waveX >= 0 && waveX < width) {
            const idx = (y * width + waveX) * 4;
            image.bitmap.data[idx] = 236;      // R: Neon pink
            image.bitmap.data[idx+1] = 72;     // G
            image.bitmap.data[idx+2] = 153;    // B
            image.bitmap.data[idx+3] = 130;    // A: Transparent string overlay
          }
        }
      }

      // Helper to render high quality rounded plates/rectangles
      function drawRoundedCard(rx: number, ry: number, rw: number, rh: number, borderRadius: number, color: {r: number, g: number, b: number, a: number}) {
        for (let y = ry; y < ry + rh; y++) {
          if (y < 0 || y >= height) continue;
          for (let x = rx; x < rx + rw; x++) {
            if (x < 0 || x >= width) continue;

            let inCard = true;
            if (x < rx + borderRadius && y < ry + borderRadius) {
              const dx = x - (rx + borderRadius);
              const dy = y - (ry + borderRadius);
              if (dx*dx + dy*dy > borderRadius*borderRadius) inCard = false;
            } else if (x > rx + rw - borderRadius && y < ry + borderRadius) {
              const dx = x - (rx + rw - borderRadius);
              const dy = y - (ry + borderRadius);
              if (dx*dx + dy*dy > borderRadius*borderRadius) inCard = false;
            } else if (x < rx + borderRadius && y > ry + rh - borderRadius) {
              const dx = x - (rx + borderRadius);
              const dy = y - (ry + rh - borderRadius);
              if (dx*dx + dy*dy > borderRadius*borderRadius) inCard = false;
            } else if (x > rx + rw - borderRadius && y > ry + rh - borderRadius) {
              const dx = x - (rx + rw - borderRadius);
              const dy = y - (ry + rh - borderRadius);
              if (dx*dx + dy*dy > borderRadius*borderRadius) inCard = false;
            }

            if (inCard) {
              const idx = (y * width + x) * 4;
              const alpha = color.a / 255;
              image.bitmap.data[idx] = Math.floor(color.r * alpha + image.bitmap.data[idx] * (1 - alpha));
              image.bitmap.data[idx+1] = Math.floor(color.g * alpha + image.bitmap.data[idx+1] * (1 - alpha));
              image.bitmap.data[idx+2] = Math.floor(color.b * alpha + image.bitmap.data[idx+2] * (1 - alpha));
            }
          }
        }
      }

      // Draw background decorative items (Translucent balloons & sparkling highlights)
      drawCircle(180, 420, 60, { r: 244, g: 63, b: 94, a: 160 }); // Pastel Rose Left
      drawVerticalWavyLine(180, 480, 150);

      drawCircle(1020, 360, 70, { r: 168, g: 85, b: 247, a: 140 }); // Pastel Violet Right
      drawVerticalWavyLine(1020, 430, 200);

      drawCircle(940, 160, 45, { r: 234, g: 179, b: 8, a: 150 }); // Soft Gold Top Right
      drawVerticalWavyLine(940, 205, 120);

      drawCircle(220, 160, 50, { r: 20, g: 184, b: 166, a: 130 }); // Soft Teal Top Left
      drawVerticalWavyLine(220, 210, 130);

      // Draw tiny twinkling stars
      drawCircle(115, 290, 8, { r: 255, g: 255, b: 255, a: 220 });
      drawCircle(1070, 110, 10, { r: 255, g: 255, b: 255, a: 200 });
      drawCircle(470, 75, 6, { r: 255, g: 255, b: 255, a: 185 });
      drawCircle(730, 560, 9, { r: 255, g: 255, b: 255, a: 210 });

      // Core Glassmorphism Invitation Card Frame: x: 260, y: 100, w: 680, h: 430
      drawRoundedCard(260, 100, 680, 430, 40, { r: 22, g: 28, b: 45, a: 225 }); // Sleek frosted Slate
      drawRoundedCard(274, 114, 652, 402, 32, { r: 236, g: 72, b: 153, a: 120 }); // Outer neon guide line
      drawRoundedCard(276, 116, 648, 398, 30, { r: 11, g: 15, b: 26, a: 255 }); // Dark viewport container

      // Core custom name spotlight badge layout: x: 370, y: 310, w: 460, h: 74
      drawRoundedCard(370, 310, 460, 74, 37, { r: 236, g: 72, b: 153, a: 255 }); // Vibrant pink badge

      // Load premium high-definition Jimp bitmap fonts
      const font16 = await Jimp.loadFont(Jimp.FONT_SANS_16_WHITE);
      const font32 = await Jimp.loadFont(Jimp.FONT_SANS_32_WHITE);
      const font64 = await Jimp.loadFont(Jimp.FONT_SANS_64_WHITE);

      // Print card header text
      image.print(
        font16,
        276,
        142,
        {
          text: "P R E M I U M   I N T E R A C T I V E   C A R D",
          alignmentX: Jimp.HORIZONTAL_ALIGN_CENTER,
          alignmentY: Jimp.VERTICAL_ALIGN_MIDDLE
        },
        648,
        30
      );

      // Print large "HAPPY BIRTHDAY"
      image.print(
        font64,
        276,
        198,
        {
          text: "HAPPY BIRTHDAY",
          alignmentX: Jimp.HORIZONTAL_ALIGN_CENTER,
          alignmentY: Jimp.VERTICAL_ALIGN_MIDDLE
        },
        648,
        70
      );

      // Print dynamic recipient name inside the center spotlight badge
      image.print(
        font32,
        370,
        314,
        {
          text: cleanName,
          alignmentX: Jimp.HORIZONTAL_ALIGN_CENTER,
          alignmentY: Jimp.VERTICAL_ALIGN_MIDDLE
        },
        460,
        66
      );

      // Print card play prompt
      image.print(
        font16,
        276,
        436,
        {
          text: "👉 Blow dynamic candles, play chimes, & see Polaroid cards on Wishes Hub!",
          alignmentX: Jimp.HORIZONTAL_ALIGN_CENTER,
          alignmentY: Jimp.VERTICAL_ALIGN_MIDDLE
        },
        648,
        30
      );

      // Compile image buffers to JPEG/PNG bytes
      const buffer = await image.getBufferAsync(Jimp.MIME_PNG);
      res.status(200).set({
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=604800, immutable" // Cacheable static response
      }).send(buffer);

    } catch (error) {
      next(error);
    }
  });

  // Helper function to inject metadata on the fly
  function injectMetaTags(html: string, name: string, requestUrl: string, imageUrl: string) {
    const cleanName = name.replace(/[^a-zA-Z0-9\s-]/g, "").trim() || "Special Someone";
    const title = `Happy Birthday ${cleanName}! 🥳 | Wishes Hub`;
    const description = `A magical, interactive birthday card was crafted just for ${cleanName}! Blow virtual candles, play chime music, and open Polaroid memory lanes. Check it out now!`;

    const metaTags = `
    <!-- Dynamic social sharing tags injected by Server-Side Express -->
    <title>${title}</title>
    <meta name="description" content="${description}" />

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${requestUrl}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${imageUrl}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:type" content="image/png" />

    <!-- Twitter / X -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${requestUrl}" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${imageUrl}" />
    `;

    // Strip original title element if present in template
    let parsedHtml = html.replace(/<title>.*?<\/title>/gi, "");
    
    // Inject custom meta tags right inside head opening tag
    parsedHtml = parsedHtml.replace("<head>", `<head>\n${metaTags}`);
    return parsedHtml;
  }

  // 4. Combined handler for root & dynamic clean paths
  const handlePageTemplate = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
      // Prevent serving HTML for static files with extensions or API routes that fell through
      const ext = path.extname(req.path).toLowerCase();
      if (ext && ext !== ".html") {
        if (ext === ".ico") {
          res.status(204).end(); // Clean empty response for favicon
          return;
        }
        res.status(404).send("Not Found");
        return;
      }

      const nameParam = req.params.name || req.query.name || "";
      const nameStr = typeof nameParam === "string" ? nameParam.trim() : "";
      const cleanName = nameStr || "Special Someone";

      const protocol = req.protocol;
      const host = req.get("host") || "localhost:3000";
      const origin = `${protocol}://${host}`;

      // Build canonical request URL
      let requestUrl = `${origin}${req.baseUrl || ""}${req.path}`;
      if (req.query.style) {
        requestUrl += `?style=${encodeURIComponent(req.query.style as string)}`;
      }

      const imageUrl = `${origin}/api/og-image?name=${encodeURIComponent(cleanName)}`;

      let templatePath = "";
      if (isDev) {
        templatePath = path.join(process.cwd(), "index.html");
      } else {
        templatePath = path.join(process.cwd(), "dist", "index.html");
      }

      if (!fs.existsSync(templatePath)) {
        return next();
      }

      let html = fs.readFileSync(templatePath, "utf-8");
      html = injectMetaTags(html, cleanName, requestUrl, imageUrl);

      // Run code transformations under Vite dynamically
      if (isDev && vite) {
        html = await vite.transformIndexHtml(req.originalUrl, html);
      }

      res.status(200).set({ "Content-Type": "text/html" }).end(html);
    } catch (err) {
      next(err);
    }
  };

  // Bind main page routes first so we can serve them on initial pageload (vital for robots)
  app.get("/", handlePageTemplate);
  app.get("/birthday/:name", handlePageTemplate);
  app.get("/wish/:name", handlePageTemplate);
  app.get("/surprise/:name", handlePageTemplate);

  // In production, serve bundled client-side distribution folder
  if (!isDev) {
    app.use(express.static(path.join(process.cwd(), "dist")));
  }

  // Fallback handler for all other paths
  app.get("*", handlePageTemplate);

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT} (isDev: ${isDev})`);
  });
}

startServer();
