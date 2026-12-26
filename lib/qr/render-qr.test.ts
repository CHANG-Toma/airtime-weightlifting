import { describe, expect, it } from "vitest";
import {
  JUDGE_SEAT_QR_OPTIONS,
  renderJudgeSeatQrDataUrl,
} from "@/lib/qr/render-qr";

describe("renderJudgeSeatQrDataUrl", () => {
  it("produit une image PNG data URL locale", async () => {
    const url =
      "https://club.example.com/juge/comp_1?seat=2&t=abc.def.ghi";
    const dataUrl = await renderJudgeSeatQrDataUrl(url);
    expect(dataUrl).toMatch(/^data:image\/png;base64,/);
    expect(dataUrl.length).toBeGreaterThan(200);
  });

  it("garde un fond blanc et une marge de sécurité", () => {
    expect(JUDGE_SEAT_QR_OPTIONS.color?.light).toBe("#ffffff");
    expect(JUDGE_SEAT_QR_OPTIONS.margin).toBeGreaterThanOrEqual(2);
  });
});