import QRCode from "qrcode";

/** Contraste élevé, fond blanc, marge de sécurité pour scan à l'écran. */
export const JUDGE_SEAT_QR_OPTIONS: QRCode.QRCodeToDataURLOptions = {
  errorCorrectionLevel: "M",
  margin: 2,
  width: 400,
  color: {
    dark: "#1a2b4a",
    light: "#ffffff",
  },
};

export async function renderJudgeSeatQrDataUrl(data: string): Promise<string> {
  return QRCode.toDataURL(data, JUDGE_SEAT_QR_OPTIONS);
}