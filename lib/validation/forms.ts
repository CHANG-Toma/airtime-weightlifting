import { Exercise, EntryStatus } from "@prisma/client";
import { z } from "zod";

const exerciseEnum = z.nativeEnum(Exercise);
const entryStatusEnum = z.nativeEnum(EntryStatus);

/** Parse YYYY-MM-DD en date calendaire locale (évite le décalage UTC). */
function parseDateOnly(raw: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
  if (!match) {
    const fallback = new Date(raw);
    return Number.isNaN(fallback.getTime()) ? null : fallback;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function optionalDate(value: FormDataEntryValue | null) {
  if (value == null || String(value).trim() === "") return null;
  return parseDateOnly(String(value));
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

export const nearbyCompetitionEntrySchema = z.object({
  name: z.string().trim().min(2).max(200),
  date: z.date(),
  location: z.string().trim().max(120).nullable(),
  userId: z.string().min(1),
  category: z.string().trim().max(20).nullable(),
  declaredTotal: z.number().positive().max(600).nullable(),
});

export function parseNearbyCompetitionEntryForm(formData: FormData) {
  const declared = optionalFloat(formData.get("declaredTotal"));
  return nearbyCompetitionEntrySchema.parse({
    name: String(formData.get("name") ?? ""),
    date: requiredDate(formData.get("date")),
    location: String(formData.get("location") ?? "").trim() || null,
    userId: String(formData.get("userId") ?? ""),
    category: String(formData.get("category") ?? "").trim() || null,
    declaredTotal: declared,
  });
}

const optionalBarKg = z
  .number()
  .positive()
  .max(400)
  .nullable();

export const announcedBarsSchema = z.object({
  entryId: z.string().min(1),
  snatch1: optionalBarKg,
  snatch2: optionalBarKg,
  snatch3: optionalBarKg,
  cleanJerk1: optionalBarKg,
  cleanJerk2: optionalBarKg,
  cleanJerk3: optionalBarKg,
});

export function parseAnnouncedBarsForm(formData: FormData) {
  return announcedBarsSchema.parse({
    entryId: String(formData.get("entryId") ?? ""),
    snatch1: optionalFloat(formData.get("snatch1")),
    snatch2: optionalFloat(formData.get("snatch2")),
    snatch3: optionalFloat(formData.get("snatch3")),
    cleanJerk1: optionalFloat(formData.get("cleanJerk1")),
    cleanJerk2: optionalFloat(formData.get("cleanJerk2")),
    cleanJerk3: optionalFloat(formData.get("cleanJerk3")),
  });
}

/** Clé calendaire YYYY-MM-DD pour champs @db.Date (composantes UTC Prisma). */
export function toDateInputValue(date: Date | null | undefined) {
  if (!date) return "";
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Affichage FR explicite (évite la confusion MM/JJ du navigateur US). */
export function formatDateFr(date: Date | null | undefined) {
  if (!date) return "";
  const local = new Date(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    12,
    0,
    0,
    0,
  );
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(local);
}

export function formatDateInputFr(isoDate: string) {
  const parsed = parseDateOnly(isoDate);
  return parsed ? formatDateFr(parsed) : "";
}

export const trainingSlotSchema = z.object({
  title: z.string().trim().min(2).max(80),
  notes: z.string().trim().max(280).nullable(),
  startsAt: z.date(),
  endsAt: z.date(),
  capacity: z.number().int().min(1).max(40),
  coachName: z.string().trim().min(2).max(80),
  openToBox: z.boolean(),
});

function requiredDateTime(dateValue: FormDataEntryValue | null, timeValue: FormDataEntryValue | null) {
  const datePart = String(dateValue ?? "").trim();
  const timePart = String(timeValue ?? "").trim() || "18:00";
  if (!datePart) throw new Error("DATE_INVALID");
  const parsed = new Date(`${datePart}T${timePart}`);
  if (Number.isNaN(parsed.getTime())) throw new Error("DATE_INVALID");
  return parsed;
}

export function parseTrainingSlotForm(formData: FormData) {
  const startsAt = requiredDateTime(formData.get("date"), formData.get("startTime"));
  let endsAt = requiredDateTime(formData.get("date"), formData.get("endTime"));
  if (endsAt <= startsAt) {
    endsAt = new Date(startsAt.getTime() + 60 * 60 * 1000);
  }
  const capacityRaw = Number(formData.get("capacity") ?? 8);
  return trainingSlotSchema.parse({
    title: String(formData.get("title") ?? "").trim() || "Séance haltéro",
    notes: String(formData.get("notes") ?? "").trim() || null,
    startsAt,
    endsAt,
    capacity: Number.isFinite(capacityRaw) ? capacityRaw : 8,
    coachName: String(formData.get("coachName") ?? "").trim(),
    openToBox: formData.get("openToBox") === "on",
  });
}

export const workoutBlockSchema = z.object({
  slotId: z.string().min(1),
  exercise: exerciseEnum,
  pctOfMax: z.number().positive().max(120),
  sets: z.number().int().min(1).max(20),
  reps: z.number().int().min(1).max(50),
  coachingTip: z.string().trim().max(200).nullable(),
});

export function parseWorkoutBlockForm(formData: FormData) {
  return workoutBlockSchema.parse({
    slotId: String(formData.get("slotId") ?? ""),
    exercise: String(formData.get("exercise")),
    pctOfMax: requiredFloat(formData.get("pctOfMax")),
    sets: requiredInt(formData.get("sets")),
    reps: requiredInt(formData.get("reps")),
    coachingTip: String(formData.get("coachingTip") ?? "").trim() || null,
  });
}

export const scoreWorkoutBlockSchema = z.object({
  workoutBlockId: z.string().min(1),
  weightKg: z.number().positive().max(500),
  sets: z.number().int().min(1).max(20).optional(),
  reps: z.number().int().min(1).max(50).optional(),
});

export function parseScoreWorkoutBlockForm(formData: FormData) {
  const setsRaw = formData.get("sets");
  const repsRaw = formData.get("reps");
  return scoreWorkoutBlockSchema.parse({
    workoutBlockId: String(formData.get("workoutBlockId") ?? ""),
    weightKg: requiredFloat(formData.get("weightKg")),
    sets:
      setsRaw != null && String(setsRaw).trim() !== ""
        ? requiredInt(setsRaw)
        : undefined,
    reps:
      repsRaw != null && String(repsRaw).trim() !== ""
        ? requiredInt(repsRaw)
        : undefined,
  });
}

export const personalRecordSchema = z.object({
  exercise: exerciseEnum.refine((value) => value !== Exercise.OTHER),
  weightKg: z.number().positive().max(500),
});

export type PersonalRecordInput = z.infer<typeof personalRecordSchema>;

export function parsePersonalRecordForm(
  formData: FormData,
): PersonalRecordInput {
  return personalRecordSchema.parse({
    exercise: String(formData.get("exercise")),
    weightKg: requiredFloat(formData.get("weightKg")),
  });
}
