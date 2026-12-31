import { readFileSync } from "node:fs";
import path from "node:path";
import manifest from "@/app/manifest";
import { PWA_BAR_COLORS } from "../pwa-colors";

const ROOT = process.cwd();

/** Width and height from a PNG file's header (the IHDR chunk starts at byte 16). */
function pngSize(file: string): { width: number; height: number } {
  const bytes = readFileSync(path.join(ROOT, file));
  const isPng = bytes.subarray(1, 4).toString("ascii") === "PNG";
  if (!isPng) throw new Error(`${file} is not a PNG`);
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

describe("PWA manifest (PWA-1)", () => {
  const result = manifest();

  it("has the fields a browser needs to offer installation", () => {
    expect(result.name).toBe("EventSphere");
    expect(result.short_name).toBeTruthy();
    expect(result.display).toBe("standalone");
    expect(result.start_url).toBeTruthy();
  });

  it("opens on a real page inside its own scope, not on the / redirect", () => {
    expect(result.start_url).not.toBe("/");
    expect(result.start_url?.startsWith(result.scope ?? "/")).toBe(true);
  });

  it("lists the 192 and 512 icons Chrome requires", () => {
    const sizes = (result.icons ?? []).map((icon) => icon.sizes);
    expect(sizes).toEqual(expect.arrayContaining(["192x192", "512x512"]));
  });

  it("points every icon at a PNG that exists and has the declared size", () => {
    for (const icon of result.icons ?? []) {
      const [width, height] = (icon.sizes ?? "").split("x").map(Number);
      const file = path.join("public", icon.src);
      expect(pngSize(file)).toEqual({ width, height });
      expect(icon.type).toBe("image/png");
    }
  });

  it("has a maskable icon, so Android does not shrink the icon onto a white disc", () => {
    const maskable = (result.icons ?? []).filter(
      (icon) => icon.purpose === "maskable",
    );
    expect(maskable).toHaveLength(1);
    expect(maskable[0].sizes).toBe("512x512");
  });

  it("uses valid hex colors", () => {
    const hex = /^#[0-9a-f]{6}$/i;
    expect(result.theme_color).toMatch(hex);
    expect(result.background_color).toMatch(hex);
    expect(PWA_BAR_COLORS.light).toMatch(hex);
    expect(PWA_BAR_COLORS.dark).toMatch(hex);
  });
});

describe("iOS home screen icon", () => {
  // Next adds <link rel="apple-touch-icon"> for app/apple-icon.png. iOS expects 180 x 180.
  it("is a 180 x 180 PNG", () => {
    expect(pngSize("app/apple-icon.png")).toEqual({ width: 180, height: 180 });
  });
});

describe("browser tab icons", () => {
  // Next links app/icon.svg (sizes="any") for modern browsers and app/favicon.ico for the rest.
  it("has an SVG icon", () => {
    const svg = readFileSync(path.join(ROOT, "app/icon.svg"), "utf8");
    expect(svg).toMatch(/^<svg[^>]*viewBox="0 0 512 512"/);
  });

  it("has a favicon.ico with the 16, 32 and 48 px sizes", () => {
    const bytes = readFileSync(path.join(ROOT, "app/favicon.ico"));
    // Header: reserved 0, type 1 (icon), image count. Then one 16-byte entry per image, whose
    // first byte is the width.
    expect(bytes.readUInt16LE(0)).toBe(0);
    expect(bytes.readUInt16LE(2)).toBe(1);
    const count = bytes.readUInt16LE(4);
    const widths = Array.from({ length: count }, (_, i) =>
      bytes.readUInt8(6 + i * 16),
    );
    expect(widths).toEqual([16, 32, 48]);
  });
});
