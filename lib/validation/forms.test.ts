import { describe, expect, it } from "vitest";
import {
  parseScoreWorkoutBlockForm,
  parseTrainingSlotForm,
} from "@/lib/validation/forms";

describe("parseTrainingSlotForm", () => {
  it("parses a valid séance without capacity or openToBox", () => {
    const formData = new FormData();
    formData.set("title", "Séance haltéro");
    formData.set("date", "2026-12-20");
    formData.set("startTime", "19:00");
    formData.set("endTime", "20:30");
    formData.set("coachName", "Olwen Coach");
    formData.set("notes", "Technique");

    const parsed = parseTrainingSlotForm(formData);
    expect(parsed.title).toBe("Séance haltéro");
    expect(parsed.coachName).toBe("Olwen Coach");
    expect(parsed.notes).toBe("Technique");
    expect(parsed.endsAt.getTime()).toBeGreaterThan(parsed.startsAt.getTime());
    expect(parsed).not.toHaveProperty("capacity");
    expect(parsed).not.toHaveProperty("openToBox");
  });

  it("extends end time when it is before start", () => {
    const formData = new FormData();
    formData.set("title", "Séance");
    formData.set("date", "2026-12-20");
    formData.set("startTime", "20:00");
    formData.set("endTime", "19:00");
    formData.set("coachName", "Coach");

    const parsed = parseTrainingSlotForm(formData);
    expect(parsed.endsAt.getTime()).toBeGreaterThan(parsed.startsAt.getTime());
  });
});

describe("parseScoreWorkoutBlockForm", () => {
  it("requires a positive weight", () => {
    const formData = new FormData();
    formData.set("workoutBlockId", "block_1");
    formData.set("weightKg", "0");
    expect(() => parseScoreWorkoutBlockForm(formData)).toThrow();
  });

  it("parses a valid score", () => {
    const formData = new FormData();
    formData.set("workoutBlockId", "block_1");
    formData.set("weightKg", "72.5");
    const parsed = parseScoreWorkoutBlockForm(formData);
    expect(parsed.workoutBlockId).toBe("block_1");
    expect(parsed.weightKg).toBe(72.5);
  });
});
