export type BuildActivationEmailBodiesInput = {
  name: string;
  activationUrl: string;
  siteName: string;
  siteTagline: string;
  contactEmail?: string;
};

export function buildActivationEmailBodies(
  input: BuildActivationEmailBodiesInput,
): { text: string; html: string; greetingName: string };

export function activationEmailSubject(siteName: string): string;