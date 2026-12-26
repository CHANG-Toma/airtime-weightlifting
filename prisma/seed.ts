import {
  PrismaClient,
  Role,
  Exercise,
  RecordSource,
  EntryStatus,
} from "@prisma/client";

const prisma = new PrismaClient();

function daysAgo(days: number) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - days);
  return date;
}

function daysFromNow(days: number) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date;
}

type AthleteSeed = {
  email: string;
  name: string;
  birthDate: string;
  weightCategory: string;
  ffhmLicence: string;
  guardianContact?: string;
  healthAttestationType: string;
  healthInDays: number;
  membershipInDays: number;
  bodyWeightKg: number;
  records: {
    exercise: Exercise;
    weightKg: number;
    daysAgo: number;
    source?: RecordSource;
  }[];
  session?: {
    daysAgo: number;
    notes: string;
    sets: { exercise: Exercise; weightKg: number; reps: number; sets: number }[];
  };
};

const athletes: AthleteSeed[] = [
  {
    email: "adherent@airtime.local",
    name: "Léa Haltéro",
    birthDate: "1998-04-12",
    // Grille FFHM féminine SENIOR 2026/2027: 57 / 61 (plus de 59).
    weightCategory: "61",
    ffhmLicence: "FFHM-78-1001",
    healthAttestationType: "questionnaire",
    healthInDays: 220,
    membershipInDays: 280,
    bodyWeightKg: 58.2,
    records: [
      // Total club 162 kg (72+90) pour tester l'écart vs minima FFHM.
      { exercise: Exercise.SNATCH, weightKg: 72, daysAgo: 12 },
      { exercise: Exercise.CLEAN_AND_JERK, weightKg: 90, daysAgo: 12 },
      { exercise: Exercise.FRONT_SQUAT, weightKg: 105, daysAgo: 20 },
      { exercise: Exercise.BACK_SQUAT, weightKg: 120, daysAgo: 18 },
      { exercise: Exercise.POWER_SNATCH, weightKg: 58, daysAgo: 25 },
      { exercise: Exercise.POWER_CLEAN, weightKg: 78, daysAgo: 22 },
      { exercise: Exercise.OVERHEAD_SQUAT, weightKg: 62, daysAgo: 28 },
      { exercise: Exercise.SNATCH_PULL, weightKg: 90, daysAgo: 15 },
      { exercise: Exercise.CLEAN_PULL, weightKg: 110, daysAgo: 15 },
      { exercise: Exercise.DEADLIFT, weightKg: 135, daysAgo: 30 },
      { exercise: Exercise.PUSH_PRESS, weightKg: 55, daysAgo: 24 },
    ],
    session: {
      daysAgo: 2,
      notes: "Séance technique arraché",
      sets: [
        { exercise: Exercise.SNATCH, weightKg: 50, reps: 3, sets: 3 },
        { exercise: Exercise.SNATCH, weightKg: 60, reps: 2, sets: 3 },
        { exercise: Exercise.FRONT_SQUAT, weightKg: 80, reps: 5, sets: 3 },
      ],
    },
  },
  {
    email: "julien@airtime.local",
    name: "Julien Box",
    birthDate: "1995-11-03",
    weightCategory: "73",
    ffhmLicence: "FFHM-78-1002",
    healthAttestationType: "certificat",
    healthInDays: 18,
    membershipInDays: 65,
    bodyWeightKg: 71.5,
    records: [
      { exercise: Exercise.SNATCH, weightKg: 85, daysAgo: 47 },
      {
        exercise: Exercise.CLEAN_AND_JERK,
        weightKg: 105,
        daysAgo: 35,
        source: RecordSource.COMPETITION,
      },
      { exercise: Exercise.BACK_SQUAT, weightKg: 140, daysAgo: 52 },
      { exercise: Exercise.POWER_CLEAN, weightKg: 95, daysAgo: 28 },
      { exercise: Exercise.CLEAN_PULL, weightKg: 130, daysAgo: 36 },
      { exercise: Exercise.PUSH_PRESS, weightKg: 75, daysAgo: 44 },
      { exercise: Exercise.DEADLIFT, weightKg: 160, daysAgo: 50 },
    ],
    session: {
      daysAgo: 3,
      notes: "Épaulé-jeté + squats",
      sets: [
        { exercise: Exercise.CLEAN_AND_JERK, weightKg: 80, reps: 2, sets: 4 },
        { exercise: Exercise.BACK_SQUAT, weightKg: 120, reps: 3, sets: 3 },
      ],
    },
  },
  {
    email: "noah@airtime.local",
    name: "Noah Martin",
    birthDate: "2001-07-21",
    weightCategory: "81",
    ffhmLicence: "FFHM-78-1003",
    healthAttestationType: "questionnaire",
    healthInDays: 95,
    membershipInDays: 280,
    bodyWeightKg: 79.4,
    records: [
      { exercise: Exercise.SNATCH, weightKg: 98, daysAgo: 25 },
      { exercise: Exercise.CLEAN_AND_JERK, weightKg: 122, daysAgo: 18 },
      { exercise: Exercise.BACK_SQUAT, weightKg: 160, daysAgo: 42 },
    ],
    session: {
      daysAgo: 1,
      notes: "Volume arraché",
      sets: [
        { exercise: Exercise.SNATCH, weightKg: 80, reps: 2, sets: 5 },
        { exercise: Exercise.SNATCH, weightKg: 90, reps: 1, sets: 3 },
      ],
    },
  },
  {
    email: "camille@airtime.local",
    name: "Camille Roux",
    birthDate: "1999-02-14",
    weightCategory: "64",
    ffhmLicence: "FFHM-78-1004",
    healthAttestationType: "questionnaire",
    healthInDays: 9,
    membershipInDays: 280,
    bodyWeightKg: 63.1,
    records: [
      { exercise: Exercise.SNATCH, weightKg: 68, daysAgo: 29 },
      { exercise: Exercise.CLEAN_AND_JERK, weightKg: 86, daysAgo: 22 },
      { exercise: Exercise.FRONT_SQUAT, weightKg: 100, daysAgo: 58 },
    ],
    session: {
      daysAgo: 2,
      notes: "Prépa compétition",
      sets: [
        { exercise: Exercise.CLEAN_AND_JERK, weightKg: 70, reps: 2, sets: 4 },
        { exercise: Exercise.FRONT_SQUAT, weightKg: 85, reps: 3, sets: 3 },
      ],
    },
  },
  {
    email: "hugo@airtime.local",
    name: "Hugo Bernard",
    birthDate: "1993-09-08",
    weightCategory: "89",
    ffhmLicence: "FFHM-78-1005",
    healthAttestationType: "certificat",
    healthInDays: 170,
    membershipInDays: 22,
    bodyWeightKg: 87.8,
    records: [
      { exercise: Exercise.SNATCH, weightKg: 110, daysAgo: 70 },
      { exercise: Exercise.CLEAN_AND_JERK, weightKg: 135, daysAgo: 45 },
      { exercise: Exercise.BACK_SQUAT, weightKg: 185, daysAgo: 96 },
    ],
    session: {
      daysAgo: 4,
      notes: "Force squat",
      sets: [
        { exercise: Exercise.BACK_SQUAT, weightKg: 160, reps: 3, sets: 4 },
        { exercise: Exercise.CLEAN_AND_JERK, weightKg: 110, reps: 2, sets: 3 },
      ],
    },
  },
  {
    email: "ines@airtime.local",
    name: "Inès Petit",
    birthDate: "2010-05-30",
    weightCategory: "49",
    ffhmLicence: "FFHM-78-1006",
    guardianContact: "parent.petit@email.fr / 06 12 34 56 78",
    healthAttestationType: "questionnaire",
    healthInDays: 50,
    membershipInDays: 280,
    bodyWeightKg: 48.0,
    records: [
      { exercise: Exercise.SNATCH, weightKg: 42, daysAgo: 37 },
      { exercise: Exercise.CLEAN_AND_JERK, weightKg: 55, daysAgo: 24 },
    ],
    session: {
      daysAgo: 1,
      notes: "Initiation technique",
      sets: [
        { exercise: Exercise.SNATCH, weightKg: 30, reps: 3, sets: 4 },
        { exercise: Exercise.CLEAN_AND_JERK, weightKg: 40, reps: 3, sets: 3 },
      ],
    },
  },
  {
    email: "maxime@airtime.local",
    name: "Maxime Durand",
    birthDate: "1997-12-01",
    weightCategory: "73",
    ffhmLicence: "FFHM-78-1007",
    healthAttestationType: "questionnaire",
    healthInDays: 200,
    membershipInDays: 280,
    bodyWeightKg: 72.3,
    records: [
      { exercise: Exercise.SNATCH, weightKg: 92, daysAgo: 49 },
      { exercise: Exercise.CLEAN_AND_JERK, weightKg: 115, daysAgo: 32 },
      { exercise: Exercise.BACK_SQUAT, weightKg: 150, daysAgo: 74 },
    ],
    session: {
      daysAgo: 5,
      notes: "Séance totale",
      sets: [
        { exercise: Exercise.SNATCH, weightKg: 75, reps: 2, sets: 4 },
        { exercise: Exercise.CLEAN_AND_JERK, weightKg: 95, reps: 2, sets: 4 },
      ],
    },
  },
  {
    email: "sarah@airtime.local",
    name: "Sarah Lefevre",
    birthDate: "2000-03-19",
    weightCategory: "55",
    ffhmLicence: "FFHM-78-1008",
    healthAttestationType: "certificat",
    healthInDays: 4,
    membershipInDays: 90,
    bodyWeightKg: 54.6,
    records: [
      { exercise: Exercise.SNATCH, weightKg: 58, daysAgo: 63 },
      { exercise: Exercise.CLEAN_AND_JERK, weightKg: 72, daysAgo: 41 },
      { exercise: Exercise.FRONT_SQUAT, weightKg: 88, daysAgo: 88 },
    ],
    session: {
      daysAgo: 16,
      notes: "Retour après pause",
      sets: [
        { exercise: Exercise.SNATCH, weightKg: 45, reps: 3, sets: 3 },
        { exercise: Exercise.FRONT_SQUAT, weightKg: 70, reps: 5, sets: 3 },
      ],
    },
  },
  {
    email: "thomas@airtime.local",
    name: "Thomas Girard",
    birthDate: "1994-06-11",
    weightCategory: "96",
    ffhmLicence: "FFHM-78-1009",
    healthAttestationType: "questionnaire",
    healthInDays: 140,
    membershipInDays: 280,
    bodyWeightKg: 94.2,
    records: [
      { exercise: Exercise.SNATCH, weightKg: 118, daysAgo: 21 },
      { exercise: Exercise.CLEAN_AND_JERK, weightKg: 145, daysAgo: 16 },
      { exercise: Exercise.BACK_SQUAT, weightKg: 200, daysAgo: 56 },
    ],
    session: {
      daysAgo: 1,
      notes: "Charges élevées",
      sets: [
        { exercise: Exercise.SNATCH, weightKg: 100, reps: 1, sets: 4 },
        { exercise: Exercise.BACK_SQUAT, weightKg: 180, reps: 2, sets: 3 },
      ],
    },
  },
  {
    email: "emma@airtime.local",
    name: "Emma Moreau",
    birthDate: "2002-08-27",
    weightCategory: "71",
    ffhmLicence: "FFHM-78-1010",
    healthAttestationType: "questionnaire",
    healthInDays: 250,
    membershipInDays: 280,
    bodyWeightKg: 69.7,
    records: [
      { exercise: Exercise.SNATCH, weightKg: 74, daysAgo: 27 },
      { exercise: Exercise.CLEAN_AND_JERK, weightKg: 92, daysAgo: 19 },
      { exercise: Exercise.BACK_SQUAT, weightKg: 125, daysAgo: 66 },
    ],
    session: {
      daysAgo: 3,
      notes: "Technique + volume",
      sets: [
        { exercise: Exercise.SNATCH, weightKg: 55, reps: 3, sets: 4 },
        { exercise: Exercise.CLEAN_AND_JERK, weightKg: 70, reps: 2, sets: 4 },
      ],
    },
  },
];

async function main() {
  await prisma.reservation.deleteMany();
  await prisma.trainingSlot.deleteMany();
  await prisma.publicResult.deleteMany();
  await prisma.bodyWeightLog.deleteMany();
  await prisma.sessionSet.deleteMany();
  await prisma.trainingSession.deleteMany();
  await prisma.personalRecord.deleteMany();
  await prisma.competitionJudgeVote.deleteMany();
  await prisma.competitionEntry.deleteMany();
  await prisma.competition.deleteMany();
  await prisma.athleteProfile.deleteMany();
  await prisma.user.deleteMany();

  const coach = await prisma.user.create({
    data: {
      email: "coach@airtime.local",
      name: "Olwen Coach",
      role: Role.COACH,
    },
  });

  const createdAthletes = [];
  for (const athlete of athletes) {
    const user = await prisma.user.create({
      data: {
        email: athlete.email,
        name: athlete.name,
        role: Role.ADHERENT,
        firstLoginAt: new Date(),
        profile: {
          create: {
            birthDate: new Date(athlete.birthDate),
            weightCategory: athlete.weightCategory,
            ffhmLicence: athlete.ffhmLicence,
            guardianContact: athlete.guardianContact,
            healthAttestationType: athlete.healthAttestationType,
            healthAttestationExpiresAt: daysFromNow(athlete.healthInDays),
            membershipExpiresAt: daysFromNow(athlete.membershipInDays),
            membershipPaid: athlete.membershipInDays > 60,
            bodyWeightKg: athlete.bodyWeightKg,
          },
        },
      },
    });

    await prisma.personalRecord.createMany({
      data: athlete.records.map((record) => ({
        userId: user.id,
        exercise: record.exercise,
        weightKg: record.weightKg,
        achievedAt: daysAgo(record.daysAgo),
        source: record.source ?? RecordSource.TRAINING,
      })),
    });

    if (athlete.session) {
      await prisma.trainingSession.create({
        data: {
          userId: user.id,
          date: daysAgo(athlete.session.daysAgo),
          notes: athlete.session.notes,
          sets: { create: athlete.session.sets },
        },
      });
    }

    createdAthletes.push(user);
  }

  const byEmail = Object.fromEntries(
    createdAthletes.map((user) => [user.email, user]),
  );


  function slotRange(days: number, hour: number, durationHours = 1.5) {
    const startsAt = days >= 0 ? daysFromNow(days) : daysAgo(Math.abs(days));
    startsAt.setHours(hour, 0, 0, 0);
    const endsAt = new Date(startsAt.getTime() + durationHours * 60 * 60 * 1000);
    return { startsAt, endsAt };
  }

  const clubToday = await prisma.trainingSlot.create({
    data: {
      title: "Séance du jour",
      notes: "Technique + force — charges en % du max",
      ...slotRange(0, 19),
      coachName: "Olwen Coach",
      workoutBlocks: {
        create: [
          {
            order: 0,
            exercise: Exercise.SNATCH,
            pctOfMax: 70,
            sets: 3,
            reps: 2,
            coachingTip: "Vitesse sous la barre, réception stable.",
          },
          {
            order: 1,
            exercise: Exercise.SNATCH,
            pctOfMax: 80,
            sets: 2,
            reps: 1,
            coachingTip: "Un seul focus technique par série.",
          },
          {
            order: 2,
            exercise: Exercise.CLEAN_AND_JERK,
            pctOfMax: 75,
            sets: 3,
            reps: 2,
          },
          {
            order: 3,
            exercise: Exercise.FRONT_SQUAT,
            pctOfMax: 80,
            sets: 3,
            reps: 3,
            coachingTip: "Coudes hauts, descente contrôlée.",
          },
        ],
      },
    },
  });

  const clubUpcoming = await prisma.trainingSlot.create({
    data: {
      title: "Technique arraché",
      notes: "Travail des positions + pulls",
      ...slotRange(1, 19),
      coachName: "Olwen Coach",
      workoutBlocks: {
        create: [
          {
            order: 0,
            exercise: Exercise.SNATCH_PULL,
            pctOfMax: 90,
            sets: 4,
            reps: 3,
          },
          {
            order: 1,
            exercise: Exercise.POWER_SNATCH,
            pctOfMax: 70,
            sets: 3,
            reps: 2,
          },
          {
            order: 2,
            exercise: Exercise.BACK_SQUAT,
            pctOfMax: 75,
            sets: 4,
            reps: 3,
          },
        ],
      },
    },
  });

  const clubOpen = await prisma.trainingSlot.create({
    data: {
      title: "Séance technique",
      notes: "Positions + vitesse",
      ...slotRange(3, 18),
      coachName: "Olwen Coach",
    },
  });

  await prisma.trainingSlot.create({
    data: {
      title: "Force squats",
      ...slotRange(-4, 19),
      coachName: "Olwen Coach",
    },
  });

  await prisma.reservation.createMany({
    data: [
      { slotId: clubToday.id, userId: byEmail["adherent@airtime.local"].id },
      { slotId: clubToday.id, userId: byEmail["julien@airtime.local"].id },
      { slotId: clubUpcoming.id, userId: byEmail["adherent@airtime.local"].id },
      { slotId: clubUpcoming.id, userId: byEmail["camille@airtime.local"].id },
      { slotId: clubOpen.id, userId: byEmail["julien@airtime.local"].id },
    ],
  });

  await prisma.publicResult.createMany({
    data: [
      {
        externalKey: "ffhm-demo-1",
        federation: "FFHM",
        meetName: "Open national démo",
        meetDate: daysAgo(20),
        athleteAlias: "athlète-a7f3",
        sex: "F",
        weightClass: "59",
        snatchKg: 70,
        cleanJerkKg: 88,
        totalKg: 158,
        clubMatchedId: byEmail["adherent@airtime.local"].id,
      },
      {
        externalKey: "ffhm-demo-2",
        federation: "FFHM",
        meetName: "Open national démo",
        meetDate: daysAgo(20),
        athleteAlias: "athlète-b2c1",
        sex: "M",
        weightClass: "81",
        snatchKg: 115,
        cleanJerkKg: 140,
        totalKg: 255,
      },
      {
        externalKey: "iwrf-demo-1",
        federation: "IWF",
        meetName: "International sample",
        meetDate: daysAgo(40),
        athleteAlias: "athlète-c9e0",
        sex: "M",
        weightClass: "73",
        snatchKg: 130,
        cleanJerkKg: 160,
        totalKg: 290,
      },
    ],
  });

  const yvelines = await prisma.competition.create({
    data: {
      name: "Championnat des Yvelines",
      date: daysFromNow(18),
      location: "Versailles",
      entryDeadline: daysFromNow(11),
    },
  });

  const openAirtime = await prisma.competition.create({
    data: {
      name: "Open AirTime décembre",
      date: daysFromNow(10),
      location: "Bois-d'Arcy",
      entryDeadline: daysFromNow(3),
    },
  });

  /** Compétition du jour : arraché en cours, ordre par charge à tester. */
  const liveOpen = await prisma.competition.create({
    data: {
      name: "Open AirTime (live)",
      date: daysFromNow(0),
      location: "Bois-d'Arcy",
      entryDeadline: daysAgo(1),
      barFloorKg: 55,
      liveEntryId: null,
      liveClockStartedAt: null,
    },
  });

  const idf = await prisma.competition.create({
    data: {
      name: "Critérium Île-de-France",
      date: daysAgo(45),
      location: "Saint-Denis",
      entryDeadline: daysAgo(52),
    },
  });

  const interclubs = await prisma.competition.create({
    data: {
      name: "Interclubs AirTime",
      date: daysAgo(90),
      location: "Bois-d'Arcy",
      entryDeadline: daysAgo(97),
    },
  });

  await prisma.competitionEntry.createMany({
    data: [
      {
        competitionId: yvelines.id,
        userId: byEmail["adherent@airtime.local"].id,
        category: "59kg",
        declaredTotal: 140,
        status: EntryStatus.REGISTERED,
      },
      {
        competitionId: yvelines.id,
        userId: byEmail["camille@airtime.local"].id,
        category: "64kg",
        declaredTotal: 155,
        status: EntryStatus.REGISTERED,
      },
      {
        competitionId: yvelines.id,
        userId: byEmail["noah@airtime.local"].id,
        category: "81kg",
        declaredTotal: 220,
        status: EntryStatus.DRAFT,
      },
      {
        competitionId: openAirtime.id,
        userId: byEmail["julien@airtime.local"].id,
        category: "73kg",
        declaredTotal: 190,
        status: EntryStatus.REGISTERED,
      },
      {
        competitionId: openAirtime.id,
        userId: byEmail["maxime@airtime.local"].id,
        category: "73kg",
        declaredTotal: 205,
        status: EntryStatus.REGISTERED,
      },
      {
        competitionId: openAirtime.id,
        userId: byEmail["thomas@airtime.local"].id,
        category: "96kg",
        declaredTotal: 260,
        status: EntryStatus.REGISTERED,
      },
      {
        competitionId: openAirtime.id,
        userId: byEmail["emma@airtime.local"].id,
        category: "71kg",
        declaredTotal: 165,
        status: EntryStatus.DRAFT,
      },
      // --- LIVE : passages simulés (arraché) ---
      // Phase 1 (F arraché) : Léa 55 E1 puis Camille 55 E2 ; phase 2 (H arraché) : Maxime 58 E1 puis Julien 63 E2
      {
        competitionId: liveOpen.id,
        userId: byEmail["adherent@airtime.local"].id,
        category: "61kg",
        declaredTotal: 162,
        status: EntryStatus.REGISTERED,
        present: true,
        lotNumber: 3,
        progression: 0,
        snatch1: 55,
        snatch2: 58,
        snatch3: 60,
        cleanJerk1: 70,
        cleanJerk2: 73,
        cleanJerk3: 75,
      },
      {
        competitionId: liveOpen.id,
        userId: byEmail["camille@airtime.local"].id,
        category: "64kg",
        declaredTotal: 155,
        status: EntryStatus.REGISTERED,
        present: true,
        lotNumber: 4,
        progression: 1,
        snatch1: 52,
        snatch2: 55,
        snatch3: 57,
        snatch1Ok: true,
        cleanJerk1: 68,
        cleanJerk2: 71,
        cleanJerk3: 73,
      },
      {
        competitionId: liveOpen.id,
        userId: byEmail["maxime@airtime.local"].id,
        category: "73kg",
        declaredTotal: 205,
        status: EntryStatus.REGISTERED,
        present: true,
        lotNumber: 2,
        progression: 0,
        snatch1: 58,
        snatch2: 61,
        snatch3: 63,
        cleanJerk1: 78,
        cleanJerk2: 81,
        cleanJerk3: 84,
      },
      {
        competitionId: liveOpen.id,
        userId: byEmail["julien@airtime.local"].id,
        category: "73kg",
        declaredTotal: 190,
        status: EntryStatus.REGISTERED,
        present: true,
        lotNumber: 1,
        progression: 1,
        snatch1: 60,
        snatch2: 63,
        snatch3: 65,
        snatch1Ok: true,
        cleanJerk1: 75,
        cleanJerk2: 78,
        cleanJerk3: 80,
      },
      {
        competitionId: idf.id,
        userId: byEmail["adherent@airtime.local"].id,
        category: "59kg",
        declaredTotal: 135,
        status: EntryStatus.COMPLETED,
        present: true,
        snatch1: 62,
        snatch2: 65,
        snatch3: 67,
        cleanJerk1: 78,
        cleanJerk2: 82,
        cleanJerk3: 84,
        snatch1Ok: true,
        snatch2Ok: true,
        snatch3Ok: true,
        cleanJerk1Ok: true,
        cleanJerk2Ok: true,
        cleanJerk3Ok: true,
        resultTotal: 151,
      },
      {
        competitionId: idf.id,
        userId: byEmail["camille@airtime.local"].id,
        category: "64kg",
        declaredTotal: 148,
        status: EntryStatus.COMPLETED,
        present: true,
        snatch1: 68,
        snatch2: 71,
        snatch3: 73,
        cleanJerk1: 85,
        cleanJerk2: 88,
        cleanJerk3: 90,
        snatch1Ok: true,
        snatch2Ok: true,
        snatch3Ok: true,
        cleanJerk1Ok: true,
        cleanJerk2Ok: true,
        cleanJerk3Ok: true,
        resultTotal: 163,
      },
      {
        competitionId: idf.id,
        userId: byEmail["julien@airtime.local"].id,
        category: "73kg",
        declaredTotal: 182,
        status: EntryStatus.COMPLETED,
        present: true,
        snatch1: 85,
        snatch2: 88,
        snatch3: 90,
        cleanJerk1: 105,
        cleanJerk2: 108,
        cleanJerk3: 110,
        snatch1Ok: true,
        snatch2Ok: true,
        snatch3Ok: true,
        cleanJerk1Ok: true,
        cleanJerk2Ok: true,
        cleanJerk3Ok: true,
        resultTotal: 200,
      },
      {
        competitionId: idf.id,
        userId: byEmail["thomas@airtime.local"].id,
        category: "96kg",
        declaredTotal: 255,
        status: EntryStatus.COMPLETED,
        present: true,
        snatch1: 115,
        snatch2: 120,
        snatch3: 122,
        cleanJerk1: 145,
        cleanJerk2: 150,
        cleanJerk3: 152,
        snatch1Ok: true,
        snatch2Ok: true,
        snatch3Ok: true,
        cleanJerk1Ok: true,
        cleanJerk2Ok: true,
        cleanJerk3Ok: true,
        resultTotal: 274,
      },
      {
        competitionId: interclubs.id,
        userId: byEmail["noah@airtime.local"].id,
        category: "81kg",
        declaredTotal: 210,
        status: EntryStatus.COMPLETED,
        present: true,
        snatch1: 95,
        snatch2: 98,
        snatch3: 100,
        cleanJerk1: 120,
        cleanJerk2: 124,
        cleanJerk3: 126,
        snatch1Ok: true,
        snatch2Ok: true,
        snatch3Ok: true,
        cleanJerk1Ok: true,
        cleanJerk2Ok: true,
        cleanJerk3Ok: true,
        resultTotal: 226,
      },
      {
        competitionId: interclubs.id,
        userId: byEmail["maxime@airtime.local"].id,
        category: "73kg",
        declaredTotal: 198,
        status: EntryStatus.COMPLETED,
        present: true,
        snatch1: 90,
        snatch2: 93,
        snatch3: 95,
        cleanJerk1: 112,
        cleanJerk2: 115,
        cleanJerk3: 118,
        snatch1Ok: true,
        snatch2Ok: true,
        snatch3Ok: true,
        cleanJerk1Ok: true,
        cleanJerk2Ok: true,
        cleanJerk3Ok: true,
        resultTotal: 213,
      },
      {
        competitionId: interclubs.id,
        userId: byEmail["emma@airtime.local"].id,
        category: "71kg",
        declaredTotal: 158,
        status: EntryStatus.COMPLETED,
        present: true,
        snatch1: 70,
        snatch2: 72,
        snatch3: 74,
        cleanJerk1: 88,
        cleanJerk2: 90,
        cleanJerk3: 92,
        snatch1Ok: true,
        snatch2Ok: true,
        snatch3Ok: true,
        cleanJerk1Ok: true,
        cleanJerk2Ok: true,
        cleanJerk3Ok: true,
        resultTotal: 166,
      },
      {
        competitionId: interclubs.id,
        userId: byEmail["hugo@airtime.local"].id,
        category: "89kg",
        declaredTotal: 238,
        status: EntryStatus.COMPLETED,
        present: true,
        snatch1: 105,
        snatch2: 108,
        snatch3: 110,
        cleanJerk1: 130,
        cleanJerk2: 134,
        cleanJerk3: 136,
        snatch1Ok: true,
        snatch2Ok: true,
        snatch3Ok: true,
        cleanJerk1Ok: true,
        cleanJerk2Ok: true,
        cleanJerk3Ok: true,
        resultTotal: 246,
      },
    ],
  });

  await prisma.bodyWeightLog.createMany({
    data: createdAthletes.slice(0, 5).map((athlete, index) => ({
      userId: athlete.id,
      weightKg: athletes[index]?.bodyWeightKg ?? 70,
      loggedAt: daysAgo(index + 1),
    })),
  });

  console.log("Seed OK");
  console.log({
    coach: { email: coach.email, role: coach.role },
    athletes: createdAthletes.length,
    competitions: 5,
    liveCompetition: liveOpen.name,
    publicResults: 3,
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
