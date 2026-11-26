import { Exercise, EntryStatus } from "@prisma/client";
import { z } from "zod";

const exerciseEnum = z.nativeEnum(Exercise);
const entryStatusEnum = z.nativeEnum(EntryStatus);

function optionalDate(value: FormDataEntryValue | null) {
  if (value == null || String(value).trim() === "") return null;
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

function requiredDate(value: FormDataEntryValue | null) {
  const date = optionalDate(value);
  if (!date) throw new Error("DATE_INVALID");
  return date;
}

function optionalFloat(value: FormDataEntryValue | null) {
  if (value == null || String(value).trim() === "") return null;
  const n = Number(String(value).replace(",", "."));
  if (!Number.isFinite(n)) return null;
  return n;
}

function requiredFloat(value: FormDataEntryValue | null) {
  const n = optionalFloat(value);
  if (n == null || n <= 0) throw new Error("NUMBER_INVALID");
  return n;
}

function requiredInt(value: FormDataEntryValue | null, min = 1) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < min) throw new Error("NUMBER_INVALID");
  return n;
}

function ageFromBirthDate(birthDate: Date) {
  const now = new Date();
  let age = now.getFullYear() - birthDate.getFullYear();
  const m = now.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birthDate.getDate())) age -= 1;
  return age;
}

export const sessionSetSchema = z.object({
  exercise: exerciseEnum,
  weightKg: z.number().positive().max(500),
  reps: z.number().int().min(1).max(50),
  sets: z.number().int().min(1).max(20),
  notes: z.string().max(200).optional(),
});

export type SessionSetInput = z.infer<typeof sessionSetSchema>;

export function parseSessionSetForm(formData: FormData): SessionSetInput {
  return sessionSetSchema.parse({
    exercise: String(formData.get("exercise")),
    weightKg: requiredFloat(formData.get("weightKg")),
    reps: requiredInt(formData.get("reps")),
    sets: requiredInt(formData.get("sets")),
    notes: String(formData.get("notes") ?? "").trim() || undefined,
  });
}

export const athleteProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().email().max(120),
    birthDate: z.date().nullable(),
    weightCategory: z.string().trim().max(20).nullable(),
    ffhmLicence: z.string().trim().max(40).nullable(),
    guardianContact: z.string().trim().max(120).nullable(),
    healthAttestationType: z.string().trim().max(40).nullable(),
    healthAttestationExpiresAt: z.date().nullable(),
    membershipExpiresAt: z.date().nullable(),
    bodyWeightKg: z.number().positive().max(250).nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.birthDate && ageFromBirthDate(data.birthDate) < 18) {
      if (!data.guardianContact || data.guardianContact.length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["guardianContact"],
          message: "Contact parent obligatoire pour un mineur.",
        });
      }
    }
  });

export type AthleteProfileInput = z.infer<typeof athleteProfileSchema>;

export function parseAthleteForm(formData: FormData): AthleteProfileInput {
  return athleteProfileSchema.parse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    birthDate: optionalDate(formData.get("birthDate")),
    weightCategory: String(formData.get("weightCategory") ?? "").trim() || null,
    ffhmLicence: String(formData.get("ffhmLicence") ?? "").trim() || null,
    guardianContact: String(formData.get("guardianContact") ?? "").trim() || null,
    healthAttestationType:
      String(formData.get("healthAttestationType") ?? "").trim() || null,
    healthAttestationExpiresAt: optionalDate(
      formData.get("healthAttestationExpiresAt"),
    ),
    membershipExpiresAt: optionalDate(formData.get("membershipExpiresAt")),
    bodyWeightKg: optionalFloat(formData.get("bodyWeightKg")),
  });
}

export const healthUpdateSchema = z.object({
  userId: z.string().min(1),
  healthAttestationType: z.string().trim().max(40).nullable(),
  healthAttestationExpiresAt: z.date().nullable(),
  membershipExpiresAt: z.date().nullable(),
});

export function parseHealthForm(formData: FormData) {
  return healthUpdateSchema.parse({
    userId: String(formData.get("userId") ?? ""),
    healthAttestationType:
      String(formData.get("healthAttestationType") ?? "").trim() || null,
    healthAttestationExpiresAt: optionalDate(
      formData.get("healthAttestationExpiresAt"),
    ),
    membershipExpiresAt: optionalDate(formData.get("membershipExpiresAt")),
  });
}

export const competitionCreateSchema = z.object({
  name: z.string().trim().min(3).max(120),
  date: z.date(),
  location: z.string().trim().max(120).nullable(),
});

export function parseCompetitionForm(formData: FormData) {
  return competitionCreateSchema.parse({
    name: String(formData.get("name") ?? ""),
    date: requiredDate(formData.get("date")),
    location: String(formData.get("location") ?? "").trim() || null,
  });
}

export const competitionEntrySchema = z.object({
  competitionId: z.string().min(1),
  userId: z.string().min(1),
  category: z.string().trim().max(20).nullable(),
  declaredTotal: z.number().positive().max(600).nullable(),
  status: entryStatusEnum.default(EntryStatus.REGISTERED),
});

export function parseCompetitionEntryForm(formData: FormData) {
  const declared = optionalFloat(formData.get("declaredTotal"));
  return competitionEntrySchema.parse({
    competitionId: String(formData.get("competitionId") ?? ""),
    userId: String(formData.get("userId") ?? ""),
    category: String(formData.get("category") ?? "").trim() || null,
    declaredTotal: declared,
    status: EntryStatus.REGISTERED,
  });
}

export function toDateInputValue(date: Date | null | undefined) {
  if (!date) return "";
  return date.toISOString().slice(0, 10);
}
