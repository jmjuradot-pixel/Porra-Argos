"use client";

import { useEffect, useState } from "react";
import { FIXTURES_EVENT, getDefaultSecondMatch, getDefaultThirdMatch } from "@/lib/fixtures";
import {
  getSelectedSecondMatch,
  getSelectedThirdMatch,
  SECOND_MATCH_EVENT,
  THIRD_MATCH_EVENT,
} from "@/lib/shared-predictions";
import type { ExtraMatch } from "@/lib/types";

export function useThirdMatch() {
  const [thirdMatch, setThirdMatch] = useState<ExtraMatch>(getDefaultThirdMatch());

  useEffect(() => {
    const sync = () => setThirdMatch(getSelectedThirdMatch());

    sync();
    window.addEventListener(THIRD_MATCH_EVENT, sync);
    window.addEventListener(FIXTURES_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(THIRD_MATCH_EVENT, sync);
      window.removeEventListener(FIXTURES_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return thirdMatch;
}

export function useSecondMatch() {
  const [secondMatch, setSecondMatch] = useState<ExtraMatch>(() =>
    getDefaultSecondMatch(getDefaultThirdMatch().id)
  );

  useEffect(() => {
    const sync = () => setSecondMatch(getSelectedSecondMatch());

    sync();
    window.addEventListener(SECOND_MATCH_EVENT, sync);
    window.addEventListener(THIRD_MATCH_EVENT, sync);
    window.addEventListener(FIXTURES_EVENT, sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener(SECOND_MATCH_EVENT, sync);
      window.removeEventListener(THIRD_MATCH_EVENT, sync);
      window.removeEventListener(FIXTURES_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return secondMatch;
}
