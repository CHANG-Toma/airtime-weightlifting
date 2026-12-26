import { describe, expect, it } from "vitest";
import { buildActivationEmailContent, activationEmailSubject } from "@/lib/email/activation-template";
import { escapeHtml } from "@/lib/email/escape-html";

describe("escapeHtml", () => {
  it("échappe les caractères HTML", () => {
    expect(escapeHtml(`a&b<c>"'`)).toBe("a&amp;b&lt;c&gt;&quot;&#39;");
  });
});

describe("activation email template", () => {
  const sampleUrl = "https://club.example/activer/abc123";

  it("produit un sujet cohérent avec le club", () => {
    expect(activationEmailSubject()).toBe(
      "AirTime Weightlifting - Définir ton mot de passe",
    );
  });

  it("inclut le prénom, l’URL et une version texte", () => {
    const { text, html } = buildActivationEmailContent({
      name: "Léa Haltéro",
      activationUrl: sampleUrl,
    });

    expect(text).toContain("Bonjour Léa Haltéro,");
    expect(text).toContain(sampleUrl);
    expect(text).toContain("48 h");
    expect(text).not.toMatch(/CodeByToma/i);

    expect(html).toContain("Léa Haltéro");
    expect(html).toContain(escapeHtml(sampleUrl));
    expect(html).toContain("#1a2b4a");
    expect(html).toContain("Définir mon mot de passe");
    expect(html).not.toMatch(/CodeByToma/i);
  });

  it("échappe le nom et l’URL dans le HTML", () => {
    const maliciousName = `<script>alert(1)</script>`;
    const urlWithAmp = "https://club.example/activer/a&b";

    const { html } = buildActivationEmailContent({
      name: maliciousName,
      activationUrl: urlWithAmp,
    });

    expect(html).not.toContain("<script>");
    expect(html).toContain(escapeHtml(maliciousName));
    expect(html).toContain("a&amp;b");
  });

  it("utilise une salutation générique si le nom est vide", () => {
    const { text, html } = buildActivationEmailContent({
      name: "   ",
      activationUrl: sampleUrl,
    });

    expect(text.startsWith("Bonjour,")).toBe(true);
    expect(html).toContain("Bonjour à toi,");
  });
});