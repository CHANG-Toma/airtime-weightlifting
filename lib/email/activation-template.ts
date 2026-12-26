import { site } from "@/lib/site";
import {
  activationEmailSubject as subjectFromTemplate,
  buildActivationEmailBodies as buildBodies,
} from "@/lib/email/activation-email-bodies.mjs";

export type ActivationEmailContentInput = {
  name: string;
  activationUrl: string;
};

export function buildActivationEmailContent(input: ActivationEmailContentInput) {
  return buildBodies({
    name: input.name,
    activationUrl: input.activationUrl,
    siteName: site.name,
    siteTagline: site.tagline,
    contactEmail: site.contactEmail,
  });
}

export function activationEmailSubject() {
  return subjectFromTemplate(site.name);
}