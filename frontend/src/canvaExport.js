import { toCanvas, toSvg } from "html-to-image";

/**
 * Intelligently crops excess empty outer margin/whitespace from an exported canvas.
 * If the design has large blank borders (as seen in flyer templates with dead space),
 * it crops down to the actual visual content bounding box plus clean, balanced padding.
 * If the design already fills the artboard (e.g. full-bleed backdrops), it preserves the full canvas.
 */
export function trimCanvasWhitespace(canvas, bgColor = "#ffffff", padding = 28) {
  try {
    const ctx = canvas.getContext("2d");
    if (!ctx) return canvas;

    const width = canvas.width;
    const height = canvas.height;
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;

    // Parse background color hex to RGB
    let bgR = 255, bgG = 255, bgB = 255;
    if (bgColor && typeof bgColor === "string" && bgColor.startsWith("#")) {
      let hex = bgColor.slice(1);
      if (hex.length === 3) hex = hex.split("").map((c) => c + c).join("");
      bgR = parseInt(hex.substring(0, 2), 16) || 255;
      bgG = parseInt(hex.substring(2, 4), 16) || 255;
      bgB = parseInt(hex.substring(4, 6), 16) || 255;
    }

    // Color comparison tolerance
    const tolerance = 20;
    const isBg = (r, g, b, a) => {
      if (a < 20) return true; // transparent is background
      return (
        Math.abs(r - bgR) <= tolerance &&
        Math.abs(g - bgG) <= tolerance &&
        Math.abs(b - bgB) <= tolerance
      );
    };

    let minX = width;
    let minY = height;
    let maxX = 0;
    let maxY = 0;
    let nonBgCount = 0;

    // Scan every 2 pixels for fast, accurate bounding box computation
    for (let y = 0; y < height; y += 2) {
      for (let x = 0; x < width; x += 2) {
        const idx = (y * width + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const a = data[idx + 3];

        if (!isBg(r, g, b, a)) {
          nonBgCount++;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    // If completely blank or no distinct pixels, return original canvas
    if (nonBgCount < 10 || maxX <= minX || maxY <= minY) {
      return canvas;
    }

    const contentW = maxX - minX;
    const contentH = maxY - minY;

    // If content already spans almost the entire canvas (full-bleed design), don't crop
    if (contentW >= width * 0.94 && contentH >= height * 0.94) {
      return canvas;
    }

    // Scale padding based on canvas pixel ratio (base width 500)
    const scaleFactor = Math.max(1, width / 500);
    const scaledPad = Math.round(padding * scaleFactor);

    const cropX = Math.max(0, minX - scaledPad);
    const cropY = Math.max(0, minY - scaledPad);
    const cropW = Math.min(width - cropX, contentW + scaledPad * 2);
    const cropH = Math.min(height - cropY, contentH + scaledPad * 2);

    // If crop would cover practically the whole canvas, keep original
    if (cropW >= width * 0.96 && cropH >= height * 0.96 && cropX <= 10 && cropY <= 10) {
      return canvas;
    }

    const trimmedCanvas = document.createElement("canvas");
    trimmedCanvas.width = cropW;
    trimmedCanvas.height = cropH;
    const tCtx = trimmedCanvas.getContext("2d");

    // Fill background
    tCtx.fillStyle = bgColor || "#ffffff";
    tCtx.fillRect(0, 0, cropW, cropH);

    // Draw cropped content
    tCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

    return trimmedCanvas;
  } catch (err) {
    console.warn("trimCanvasWhitespace failed, falling back to original canvas", err);
    return canvas;
  }
}

/**
 * Creates a sanitized off-screen clone of the canvas artboard.
 * Completely strips:
 * - Active selection rings (ring-2, ring-blue-500, ring-offset-1, etc.)
 * - Resize handles (circles, pills, corners, midpoints)
 * - Floating mini-toolbars, scale steppers, and resize HUD pills
 * - Elements marked with data-export-ignore="true" (including the blue artboard border)
 * - ContentEditable outlines and carets
 * - Zoom/transform scale and CSS transitions
 */
export function createCleanExportClone(sourceNode, canvasWidth, canvasHeight, canvasBg = "#ffffff") {
  if (!sourceNode) throw new Error("Source canvas node is required for export.");

  // Deep clone the source DOM node
  const clone = sourceNode.cloneNode(true);

  // 1. Remove all editor UI elements, floating toolbars, selection handles, HUDs, and popovers
  const uiSelectors = [
    '[data-export-ignore="true"]',
    '[data-export-ignore]',
    '[data-floating-toolbar="true"]',
    '[data-floating-toolbar]',
    '[data-selection-ui="true"]',
    '[data-selection-ui]',
    '[data-resize-hud="true"]',
    '[data-resize-hud]',
    '[data-popover="true"]',
    '[data-popover]'
  ];
  clone.querySelectorAll(uiSelectors.join(", ")).forEach((el) => el.remove());

  // 2. Strip selection rings, handles, and remaining editor UI from all elements
  const allElements = clone.querySelectorAll("*");
  allElements.forEach((el) => {
    // Remove contenteditable so no selection caret or focus outline renders
    if (el.hasAttribute("contenteditable")) {
      el.removeAttribute("contenteditable");
      el.removeAttribute("suppresscontenteditablewarning");
    }

    // Remove selection ring classes
    if (el.className && typeof el.className === "string") {
      const cleanedClass = el.className
        .replace(/\bring-2\b/g, "")
        .replace(/\bring-blue-\d+\b/g, "")
        .replace(/\bring-offset-\d+\b/g, "")
        .replace(/\bhover:ring-\S+\b/g, "")
        .replace(/\bselect-text\b/g, "")
        .replace(/\bcursor-text\b/g, "")
        .trim();
      el.className = cleanedClass;
    }

    // Remove any resize handle divs or editor tool UI
    if (
      (el.title &&
        (el.title.includes("Drag to resize") ||
          el.title.includes("Poster Top") ||
          el.title.includes("Poster Bottom") ||
          el.title.includes("Poster Left") ||
          el.title.includes("Poster Right"))) ||
      el.hasAttribute("data-floating-toolbar") ||
      el.hasAttribute("data-export-ignore") ||
      el.hasAttribute("data-selection-ui") ||
      el.hasAttribute("data-resize-hud") ||
      el.hasAttribute("data-popover")
    ) {
      el.remove();
      return;
    }

    if (
      el.className &&
      typeof el.className === "string" &&
      (el.className.includes("cursor-nwse-resize") ||
        el.className.includes("cursor-nesw-resize") ||
        el.className.includes("cursor-ew-resize") ||
        el.className.includes("cursor-ns-resize") ||
        el.className.includes("group/handle") ||
        el.className.includes("animate-pulse") ||
        el.className.includes("backdrop-blur-md"))
    ) {
      el.remove();
      return;
    }

    // Remove buttons that are part of editor UI inside canvas (e.g. Edit Copy badge button)
    if (el.tagName === "BUTTON") {
      el.remove();
    }
  });

  // 3. Force clean standalone styles on the clone root
  clone.style.transform = "none";
  clone.style.webkitTransform = "none";
  clone.style.transition = "none";
  clone.style.webkitTransition = "none";
  clone.style.margin = "0";
  clone.style.position = "relative";
  clone.style.width = `${canvasWidth}px`;
  clone.style.height = `${canvasHeight}px`;
  clone.style.overflow = "hidden";
  clone.style.boxShadow = "none";
  clone.style.border = "none";
  clone.style.outline = "none";
  clone.style.background = canvasBg;
  clone.style.backgroundColor = canvasBg?.startsWith("#") ? canvasBg : "#ffffff";

  return clone;
}

/**
 * High-resolution raster export (PNG or JPG).
 * Renders an isolated offscreen clone with zero zoom-distortion, zero selection edges,
 * zero editor tools/toolbars, preserving the exact artboard format and dimensions.
 */
export async function exportCanvaRaster({
  node,
  format = "png",
  projectTitle = "Flyer",
  canvasWidth = 500,
  canvasHeight = 667,
  canvasBg = "#ffffff",
  autoTrim = false,
}) {
  if (!node) return;

  // 1. Create clean clone stripped of all editor selection rings, handles, and toolbars
  const cleanClone = createCleanExportClone(node, canvasWidth, canvasHeight, canvasBg);

  // 2. Mount in an invisible offscreen sandbox to ensure perfect layout and font resolution
  const sandbox = document.createElement("div");
  sandbox.style.position = "fixed";
  sandbox.style.left = "-99999px";
  sandbox.style.top = "-99999px";
  sandbox.style.width = `${canvasWidth}px`;
  sandbox.style.height = `${canvasHeight}px`;
  sandbox.style.zIndex = "-99999";
  sandbox.style.overflow = "hidden";
  sandbox.style.pointerEvents = "none";
  sandbox.appendChild(cleanClone);
  document.body.appendChild(sandbox);

  try {
    // Wait for fonts & rendering
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    await new Promise((resolve) => setTimeout(resolve, 60));

    // 3. Render directly to HTML5 Canvas at 2x crisp resolution
    const initialCanvas = await toCanvas(cleanClone, {
      width: canvasWidth,
      height: canvasHeight,
      pixelRatio: 2,
      backgroundColor: canvasBg || "#ffffff",
      cacheBust: true,
      skipFonts: true,
      filter: (domNode) => {
        if (!domNode || !domNode.getAttribute) return true;
        if (domNode.getAttribute("data-export-ignore") === "true") return false;
        if (domNode.getAttribute("data-floating-toolbar") === "true") return false;
        if (domNode.getAttribute("data-selection-ui") === "true") return false;
        if (domNode.getAttribute("data-resize-hud") === "true") return false;
        if (domNode.closest && domNode.closest('[data-export-ignore="true"], [data-floating-toolbar="true"], [data-selection-ui="true"]')) {
          return false;
        }
        return true;
      },
    });

    // 4. If explicitly requested, trim excess margins; otherwise preserve the complete flyer artboard
    const finalCanvas = autoTrim
      ? trimCanvasWhitespace(initialCanvas, canvasBg, 28)
      : initialCanvas;

    // 5. Convert to target format data URL
    const mimeType = format === "jpg" ? "image/jpeg" : "image/png";
    const quality = format === "jpg" ? 0.95 : undefined;
    const dataUrl = finalCanvas.toDataURL(mimeType, quality);

    // 6. Trigger download
    const slug = (projectTitle || "flyer-design")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    const link = document.createElement("a");
    link.download = `${slug}.${format}`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    // Clean up sandbox from DOM
    if (document.body.contains(sandbox)) {
      document.body.removeChild(sandbox);
    }
  }
}

/**
 * Scalable vector graphics export (SVG).
 * Renders an isolated offscreen clone with inlined styles and zero editor tool overlays.
 */
export async function exportCanvaSvg({
  node,
  projectTitle = "Flyer",
  canvasWidth = 500,
  canvasHeight = 667,
  canvasBg = "#ffffff",
}) {
  if (!node) return;

  const cleanClone = createCleanExportClone(node, canvasWidth, canvasHeight, canvasBg);

  const sandbox = document.createElement("div");
  sandbox.style.position = "fixed";
  sandbox.style.left = "-99999px";
  sandbox.style.top = "-99999px";
  sandbox.style.width = `${canvasWidth}px`;
  sandbox.style.height = `${canvasHeight}px`;
  sandbox.style.zIndex = "-99999";
  sandbox.style.overflow = "hidden";
  sandbox.style.pointerEvents = "none";
  sandbox.appendChild(cleanClone);
  document.body.appendChild(sandbox);

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    await new Promise((resolve) => setTimeout(resolve, 60));

    const dataUrl = await toSvg(cleanClone, {
      width: canvasWidth,
      height: canvasHeight,
      backgroundColor: canvasBg || "#ffffff",
      cacheBust: true,
      skipFonts: true,
      filter: (domNode) => {
        if (!domNode || !domNode.getAttribute) return true;
        if (domNode.getAttribute("data-export-ignore") === "true") return false;
        if (domNode.getAttribute("data-floating-toolbar") === "true") return false;
        if (domNode.getAttribute("data-selection-ui") === "true") return false;
        if (domNode.getAttribute("data-resize-hud") === "true") return false;
        if (domNode.closest && domNode.closest('[data-export-ignore="true"], [data-floating-toolbar="true"], [data-selection-ui="true"]')) {
          return false;
        }
        return true;
      },
    });

    const slug = (projectTitle || "flyer-design")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");

    const link = document.createElement("a");
    link.download = `${slug}.svg`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    if (document.body.contains(sandbox)) {
      document.body.removeChild(sandbox);
    }
  }
}
