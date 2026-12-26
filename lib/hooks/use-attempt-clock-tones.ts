"use client";

import { useEffect, useRef } from "react";
import { WARNING_AT_SECONDS } from "@/lib/competitions/attempt-clock";
import {
  playBoardEndTone,
  playBoardWarningTone,
  warmBoardAudio,
} from "@/lib/competitions/board-tone";

/** Sons chrono : 30 s restantes (+ 30 s après départ si chrono > 60) et fin. */
export function useAttemptClockTones(options: {
  active: boolean;
  secondsLeft: number;
  clockSeconds: number;
  attemptKey: string;
}) {
  const { active, secondsLeft, clockSeconds, attemptKey } = options;
  const warnedAt30 = useRef(false);
  const warnedAtFirst30 = useRef(false);
  const endedTone = useRef(false);

  useEffect(() => {
    warmBoardAudio();
  }, []);

  useEffect(() => {
    warnedAt30.current = false;
    warnedAtFirst30.current = false;
    endedTone.current = false;
    warmBoardAudio();
  }, [attemptKey]);

  useEffect(() => {
    if (!active) return;

    if (
      clockSeconds > WARNING_AT_SECONDS * 2 &&
      secondsLeft === clockSeconds - WARNING_AT_SECONDS &&
      !warnedAtFirst30.current
    ) {
      warnedAtFirst30.current = true;
      playBoardWarningTone();
    }

    if (secondsLeft === WARNING_AT_SECONDS && !warnedAt30.current) {
      warnedAt30.current = true;
      playBoardWarningTone();
    }

    if (secondsLeft === 0 && !endedTone.current) {
      endedTone.current = true;
      playBoardEndTone();
    }
  }, [active, secondsLeft, clockSeconds]);
}
