import { PrismaClient, Role, Exercise, RecordSource } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.sessionSet.deleteMany();
  await prisma.trainingSession.deleteMany();
  await prisma.personalRecord.deleteMany();
  await prisma.competitionEntry.deleteMany();
  await prisma.competition.deleteMany();
  await prisma.athleteProfile.deleteMany();
  await prisma.user.deleteMany();

  const coach = await prisma.user.create({
    data: {
      email: "coach@airtime.local",
      name: "Olwen Coach",
      role: Role.COACH,
      peppyMemberId: "peppy-demo-coach",
    },
  });

  const adherent = await prisma.user.create({
    data: {
      email: "adherent@airtime.local",
      name: "Léa Haltéro",
      role: Role.ADHERENT,
      peppyMemberId: "peppy-demo-adherent",
      profile: {
        create: {
          birthDate: new Date("1998-04-12"),
          weightCategory: "59kg",
          ffhmLicence: "FFHM-DEMO-001",
          healthAttestationType: "questionnaire",
          healthAttestationExpiresAt: new Date("2027-06-30"),
          membershipExpiresAt: new Date("2027-08-31"),
          bodyWeightKg: 58.2,
        },
      },
    },
  });

  const teammate = await prisma.user.create({
    data: {
      email: "julien@airtime.local",
      name: "Julien Box",
      role: Role.ADHERENT,
      peppyMemberId: "peppy-demo-julien",
      profile: {
        create: {
          birthDate: new Date("1995-11-03"),
          weightCategory: "73kg",
          ffhmLicence: "FFHM-DEMO-002",
          healthAttestationType: "certificat",
          healthAttestationExpiresAt: new Date("2026-12-15"),
          membershipExpiresAt: new Date("2027-01-31"),
          bodyWeightKg: 71.5,
        },
      },
    },
  });

  await prisma.personalRecord.createMany({
    data: [
      {
        userId: adherent.id,
        exercise: Exercise.SNATCH,
        weightKg: 62,
        achievedAt: new Date("2026-10-02"),
        source: RecordSource.TRAINING,
      },
      {
        userId: adherent.id,
        exercise: Exercise.CLEAN_AND_JERK,
        weightKg: 78,
        achievedAt: new Date("2026-10-18"),
        source: RecordSource.TRAINING,
      },
      {
        userId: adherent.id,
        exercise: Exercise.BACK_SQUAT,
        weightKg: 110,
        achievedAt: new Date("2026-09-20"),
        source: RecordSource.TRAINING,
      },
      {
        userId: teammate.id,
        exercise: Exercise.SNATCH,
        weightKg: 85,
        achievedAt: new Date("2026-10-10"),
        source: RecordSource.TRAINING,
      },
      {
        userId: teammate.id,
        exercise: Exercise.CLEAN_AND_JERK,
        weightKg: 105,
        achievedAt: new Date("2026-10-22"),
        source: RecordSource.COMPETITION,
      },
    ],
  });

  const session = await prisma.trainingSession.create({
    data: {
      userId: adherent.id,
      date: new Date("2026-11-12"),
      notes: "Séance technique arraché",
      sets: {
        create: [
          { exercise: Exercise.SNATCH, weightKg: 40, reps: 3, sets: 3 },
          { exercise: Exercise.SNATCH, weightKg: 50, reps: 2, sets: 3 },
          { exercise: Exercise.FRONT_SQUAT, weightKg: 70, reps: 5, sets: 3 },
        ],
      },
    },
  });

  await prisma.trainingSession.create({
    data: {
      userId: teammate.id,
      date: new Date("2026-11-13"),
      notes: "Épaulé-jeté + squats",
      sets: {
        create: [
          { exercise: Exercise.CLEAN_AND_JERK, weightKg: 80, reps: 2, sets: 4 },
          { exercise: Exercise.BACK_SQUAT, weightKg: 120, reps: 3, sets: 3 },
        ],
      },
    },
  });

  console.log("Seed OK");
  console.log({
    coach: { email: coach.email, role: coach.role },
    adherent: { email: adherent.email, role: adherent.role },
    teammate: { email: teammate.email, role: teammate.role },
    lastSessionId: session.id,
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
