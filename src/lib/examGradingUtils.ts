export interface GradedBreakdownItem {
  question_id: string | number;
  question_text: string;
  passage_text?: string;
  user_answer: string;
  correct_answer: string;
  is_correct: boolean;
  is_unanswered: boolean;
  explanation: string;
  skill: string;
  points: number;
  earned_points: number;
}

const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

export function isSystemConfigQuestion(q: any): boolean {
  return !q || q?.type === "system_config" || q?.type === "pool_config" || q?.id === "scoring_rules_config";
}

/** exam_category is often "written", so take whichever column really holds N1–N5. */
export function examLevel(exam: any, fallback = "N4"): string {
  const found = [exam?.level, exam?.exam_category].map((v) => String(v ?? "").toUpperCase()).find((v) => /^N[1-5]$/.test(v));
  return found ?? fallback;
}

export function isAnswerProvided(val: any): boolean {
  if (val === undefined || val === null || val === "") return false;
  if (Array.isArray(val)) return val.some((v) => isAnswerProvided(v));
  if (typeof val === "object") return Object.values(val).some((v) => isAnswerProvided(v));
  return true;
}

export function normalizeShortAnswerText(txt: string): string {
  return String(txt ?? "")
    .replace(/[.,/#!$%^&*;:{}=\-_`~()。\u3001\u3002\uff0c\uff0e\uff01\uff1f\uff0f\u30fb「」『』【】（）]/g, " ")
    .replace(/[\s\u3000]+/g, " ")
    .trim()
    .toLowerCase();
}

export function getAcceptedShortAnswers(item: any): string[] {
  const rawList: string[] = [];
  if (Array.isArray(item?.accepted_answers)) {
    for (const a of item.accepted_answers) {
      if (a !== undefined && a !== null && String(a).trim()) {
        rawList.push(String(a).trim());
      }
    }
  }
  if (item?.correct_answer !== undefined && item?.correct_answer !== null && String(item.correct_answer).trim()) {
    rawList.push(String(item.correct_answer).trim());
  }
  if (item?.answer !== undefined && item?.answer !== null && String(item.answer).trim()) {
    rawList.push(String(item.answer).trim());
  }
  return Array.from(new Set(rawList));
}

/**
 * Resolve option index (0-based) from any representation:
 * - number: 0, 1, 2, 3
 * - numeric string: "0", "1", "2", "3"
 * - letter: "A", "B", "C", "D"
 * - exact option text match
 */
export function resolveOptionIndex(val: any, options: any[] = []): number | null {
  if (val === undefined || val === null || val === "") return null;
  if (typeof val === "number" && !Number.isNaN(val)) {
    return val;
  }
  const str = String(val).trim();
  if (!str) return null;

  if (/^\d+$/.test(str)) {
    const num = parseInt(str, 10);
    if (num >= 0 && (options.length === 0 || num < options.length)) {
      return num;
    }
  }

  const upper = str.toUpperCase();
  const letterIdx = LETTERS.indexOf(upper);
  if (letterIdx !== -1 && (options.length === 0 || letterIdx < options.length)) {
    return letterIdx;
  }

  if (Array.isArray(options) && options.length > 0) {
    const exactIdx = options.findIndex(
      (opt) => String(opt ?? "").trim().toLowerCase() === str.toLowerCase()
    );
    if (exactIdx !== -1) return exactIdx;
  }

  return null;
}

/**
 * Resolve the canonical correct option index (0-based) for a question or sub-question.
 */
export function resolveCorrectOptionIndex(item: any): number {
  const opts = Array.isArray(item?.options) ? item.options : [];
  if (item?.correct_index !== undefined && item?.correct_index !== null && item?.correct_index !== "") {
    const idx = resolveOptionIndex(item.correct_index, opts);
    if (idx !== null) return idx;
  }
  if (item?.correct_answer !== undefined && item?.correct_answer !== null && item?.correct_answer !== "") {
    const idx = resolveOptionIndex(item.correct_answer, opts);
    if (idx !== null) return idx;
  }
  if (item?.answer !== undefined && item?.answer !== null && item?.answer !== "") {
    const idx = resolveOptionIndex(item.answer, opts);
    if (idx !== null) return idx;
  }
  return 0;
}

/**
 * Infer 0-based correct_index from an explanation string when the explanation explicitly states
 * e.g. "Đáp án đúng: 3", "Đáp án ngôi sao: 2", "Đáp án đúng ở vị trí sao ★: 1", "Đáp án: B".
 * Returns null if no unambiguous declaration is found.
 */
export function inferCorrectIndexFromExplanation(
  explanation: string | undefined | null,
  options: string[] = []
): number | null {
  if (!explanation || typeof explanation !== "string") return null;
  const exp = explanation.trim();
  if (!exp) return null;

  const numOptions = options.length > 0 ? options.length : 4;

  // 1. Explicit Vietnamese patterns: "Đáp án đúng: 3", "Đáp án ngôi sao: 2", "Đáp án đúng ở vị trí sao ★: 1"
  const viNumMatch = exp.match(
    /(?:đáp\s*án\s*(?:đúng|ngôi\s*sao|ở\s*vị\s*trí\s*sao[^:]*)|đáp\s*án\s*là)\s*[:：]?\s*([1-8])(?:\b|[\s().:：-])/i
  );
  if (viNumMatch) {
    const idx = parseInt(viNumMatch[1], 10) - 1;
    if (idx >= 0 && idx < numOptions) return idx;
  }

  // 2. Explicit Vietnamese letter patterns: "Đáp án đúng: B", "Đáp án: C"
  const viLetMatch = exp.match(
    /(?:đáp\s*án\s*(?:đúng|ngôi\s*sao|ở\s*vị\s*trí\s*sao[^:]*)|đáp\s*án\s*là|chọn\s*đáp\s*án)\s*[:：]?\s*\(?([A-Da-d])\)?(?:\b|[\s().:：-])/i
  );
  if (viLetMatch) {
    const idx = LETTERS.indexOf(viLetMatch[1].toUpperCase());
    if (idx >= 0 && idx < numOptions) return idx;
  }

  return null;
}

/**
 * Grade a single non-passage question or passage sub-question.
 */
export function gradeSingleItem(item: any, studentAns: any): boolean {
  if (!isAnswerProvided(studentAns)) return false;

  const qType = item?.type || "multiple_choice";
  const opts = Array.isArray(item?.options) ? item.options : [];

  if (qType === "essay" || qType === "speaking" || qType === "roleplay" || qType === "audio_record") {
    return false;
  }

  if (qType === "short_answer" || qType === "fill_blank") {
    const rawAccepted = getAcceptedShortAnswers(item);
    const acceptedNorm = rawAccepted.map(normalizeShortAnswerText).filter(Boolean);
    if (acceptedNorm.length === 0) return false;

    const studentStr = String(studentAns).trim();
    if (!studentStr) return false;

    const studentNorm = normalizeShortAnswerText(studentStr);
    if (!studentNorm) return false;

    // Direct match against any accepted answer
    if (acceptedNorm.includes(studentNorm)) return true;

    // Combined match when question asks for multiple forms (e.g. "読めます / 読むことができます" or "読めます(full-width space)読むことができます")
    if (acceptedNorm.length > 1) {
      if (studentNorm === acceptedNorm.join(" ") || studentNorm === acceptedNorm.join("")) {
        return true;
      }
    }

    // Split by common multi-answer delimiters (/, ／, newline, comma, 、, semicolon, or full-width space)
    const parts = studentStr
      .split(/[/／\n,、;；\u3000]+|\s{2,}/)
      .map(normalizeShortAnswerText)
      .filter(Boolean);

    if (parts.length > 1 && parts.every((p) => acceptedNorm.includes(p))) {
      return true;
    }

    return false;
  }

  if (qType === "true_false") {
    const cIdx = resolveCorrectOptionIndex(item);
    const tfOpts = opts.length >= 2 ? opts : ["Đúng (True)", "Sai (False)"];
    const sIdx = resolveOptionIndex(studentAns, tfOpts);
    if (sIdx !== null) return sIdx === cIdx;
    const norm = String(studentAns).trim().toLowerCase();
    if (cIdx === 0) return norm === "true" || norm === "đúng" || norm === "0";
    if (cIdx === 1) return norm === "false" || norm === "sai" || norm === "1";
    return false;
  }

  if (qType === "matching") {
    const pairs = Array.isArray(item?.matching_pairs) ? item.matching_pairs : [];
    if (pairs.length === 0 || typeof studentAns !== "object") return false;
    return pairs.every((p: any, idx: number) => studentAns[idx] === p.right);
  }

  // Default: multiple_choice / listening / reading
  const cIdx = resolveCorrectOptionIndex(item);
  const sIdx = resolveOptionIndex(studentAns, opts);
  if (sIdx !== null) {
    return sIdx === cIdx;
  }
  const cText = opts[cIdx] !== undefined ? String(opts[cIdx]).trim().toLowerCase() : "";
  return cText !== "" && String(studentAns).trim().toLowerCase() === cText;
}

/**
 * Format an answer (student choice or correct answer) into human-readable form
 * e.g. "A. 言葉が出ないほどだった"
 */
export function formatItemAnswer(
  item: any,
  rawVal: any,
  fallbackEmpty = "(Chưa trả lời)"
): string {
  if (!isAnswerProvided(rawVal)) return fallbackEmpty;

  const qType = item?.type || "multiple_choice";
  const opts = Array.isArray(item?.options) ? item.options : [];

  if (qType === "true_false" && opts.length === 0) {
    const idx = resolveOptionIndex(rawVal, ["Đúng (True)", "Sai (False)"]);
    if (idx === 0) return "A. Đúng (True)";
    if (idx === 1) return "B. Sai (False)";
    return String(rawVal);
  }

  if (qType === "short_answer" || qType === "fill_blank") {
    if (Array.isArray(rawVal)) {
      const joined = rawVal.map((v) => String(v ?? "").trim()).filter(Boolean).join(" / ");
      return joined || fallbackEmpty;
    }
    return String(rawVal).trim() || fallbackEmpty;
  }

  if (qType === "matching" && typeof rawVal === "object") {
    try {
      return Object.entries(rawVal)
        .map(([k, v]) => `${Number(k) + 1} → ${v}`)
        .join(", ");
    } catch {
      return JSON.stringify(rawVal);
    }
  }

  const idx = resolveOptionIndex(rawVal, opts);
  if (idx !== null) {
    const letter = LETTERS[idx] || String(idx + 1);
    const optText = opts[idx] !== undefined ? String(opts[idx]).trim() : "";
    if (!optText) return `Đáp án ${letter}`;
    return `${letter}. ${optText}`;
  }

  return String(rawVal);
}

export function formatCorrectItemAnswer(item: any): string {
  const qType = item?.type || "multiple_choice";
  if (qType === "short_answer" || qType === "fill_blank") {
    const accepted = getAcceptedShortAnswers(item);
    return accepted.length > 0 ? accepted.join(" / ") : "N/A";
  }
  if (qType === "essay" || qType === "speaking" || qType === "roleplay" || qType === "audio_record") {
    return item?.explanation || "(Giáo viên chấm tự luận)";
  }
  const cIdx = resolveCorrectOptionIndex(item);
  return formatItemAnswer(item, cIdx, "N/A");
}

/**
 * Extract a regular (non-passage) question's answer from either:
 * - an array saved in `exam_attempts.answers` (`answers[origIdx]`)
 * - an in-memory map (`answers[qKey]`, `answers[origIdx]`, `answers[q.id]`)
 */
export function extractRegularAnswer(
  rawAnswers: any,
  origIdx: number,
  q?: any
): any {
  if (!rawAnswers || typeof rawAnswers !== "object") return undefined;

  if (Array.isArray(rawAnswers)) {
    return rawAnswers[origIdx];
  }

  const qKey = q?.id ? String(q.id) : `q_${origIdx}`;
  if (rawAnswers[qKey] !== undefined && rawAnswers[qKey] !== null) {
    return rawAnswers[qKey];
  }
  if (rawAnswers[`q_${origIdx}`] !== undefined && rawAnswers[`q_${origIdx}`] !== null) {
    return rawAnswers[`q_${origIdx}`];
  }
  if (rawAnswers[origIdx] !== undefined && rawAnswers[origIdx] !== null) {
    return rawAnswers[origIdx];
  }
  if (rawAnswers[String(origIdx)] !== undefined && rawAnswers[String(origIdx)] !== null) {
    return rawAnswers[String(origIdx)];
  }
  const qText = q?.question_text || q?.text;
  if (qText && rawAnswers[qText] !== undefined) {
    return rawAnswers[qText];
  }
  return undefined;
}

/**
 * Extract a passage sub-question's answer from either:
 * - `exam_attempts.answers[origIdx]` as an array `[sub0, sub1, ...]` or object `{ [sIdx]: val, sub_answers: [...] }`
 * - in-memory map keys: `${qKey}_sub_${sIdx}`, `q_${origIdx}_sub_${sIdx}`, `${origIdx}_sub_${sIdx}`, `${origIdx}_${sIdx}`, `sq.id`
 */
export function extractSubQuestionAnswer(
  rawAnswers: any,
  origIdx: number,
  q: any,
  sIdx: number,
  sq?: any
): any {
  if (!rawAnswers || typeof rawAnswers !== "object") return undefined;

  const qKey = q?.id ? String(q.id) : `q_${origIdx}`;
  const sqId = sq?.id ? String(sq.id) : "";

  // 1. Check direct flat keys first (used during live exam taking or flat object saves)
  // Supports formats:
  // - "q_X_sub_Y", "X_sub_Y", "X_Y", "X.Y"
  // - ID-based: sq.id, "qKey_sub_Y", "qKey_Y"
  const flatKeys = [
    sqId,
    `${qKey}_sub_${sIdx}`,
    `${qKey}_${sIdx}`,
    `q_${origIdx}_sub_${sIdx}`,
    `${origIdx}_sub_${sIdx}`,
    `${origIdx}_${sIdx}`,
    `${origIdx}.${sIdx}`,
  ].filter(Boolean);

  for (const key of flatKeys) {
    if (rawAnswers[key] !== undefined && rawAnswers[key] !== null) {
      return rawAnswers[key];
    }
  }

  // Also check if rawAnswers has keys with matching sq text or sq question
  const sqText = sq?.text || sq?.question_text || sq?.question;
  if (sqText && rawAnswers[sqText] !== undefined && rawAnswers[sqText] !== null) {
    return rawAnswers[sqText];
  }

  // 2. Check container at `rawAnswers[origIdx]` or `rawAnswers[qKey]`
  const containerCandidates = [
    Array.isArray(rawAnswers) ? rawAnswers[origIdx] : undefined,
    rawAnswers[origIdx],
    rawAnswers[String(origIdx)],
    rawAnswers[qKey],
  ];

  for (const container of containerCandidates) {
    if (container === undefined || container === null) continue;

    if (Array.isArray(container)) {
      if (container[sIdx] !== undefined && container[sIdx] !== null) {
        return container[sIdx];
      }
    } else if (typeof container === "object") {
      if (Array.isArray(container.sub_answers)) {
        if (container.sub_answers[sIdx] !== undefined && container.sub_answers[sIdx] !== null) {
          return container.sub_answers[sIdx];
        }
      }
      if (container[sIdx] !== undefined && container[sIdx] !== null) return container[sIdx];
      if (container[String(sIdx)] !== undefined && container[String(sIdx)] !== null) return container[String(sIdx)];
      if (container[sIdx + 1] !== undefined && container[sIdx + 1] !== null) return container[sIdx + 1];
      if (container[String(sIdx + 1)] !== undefined && container[String(sIdx + 1)] !== null) return container[String(sIdx + 1)];
      if (sqId && container[sqId] !== undefined && container[sqId] !== null) return container[sqId];
    } else {
      // If the container itself is a primitive (e.g. single sub-question or direct value)
      if (sIdx === 0) return container;
    }
  }

  return undefined;
}

/**
 * Count total gradable items in an exam (expanding passage `sub_questions`).
 */
export function countTotalGradableQuestions(questions: any[] = []): number {
  if (!Array.isArray(questions)) return 0;
  let total = 0;
  for (const q of questions) {
    if (isSystemConfigQuestion(q)) continue;
    if (q?.is_passage && Array.isArray(q.sub_questions) && q.sub_questions.length > 0) {
      total += q.sub_questions.length;
    } else {
      total += 1;
    }
  }
  return total;
}

/**
 * Compute total raw points across all questions in an exam.
 */
export function computeExamTotalPoints(questions: any[] = []): number {
  if (!Array.isArray(questions)) return 0;
  let total = 0;
  for (const q of questions) {
    if (isSystemConfigQuestion(q)) continue;
    if (q?.is_passage && Array.isArray(q.sub_questions) && q.sub_questions.length > 0) {
      total += q.sub_questions.reduce((s: number, sq: any) => s + Number(sq?.points ?? 2), 0);
    } else {
      total += Number(q?.points ?? 1);
    }
  }
  return total;
}

/**
 * Count how many gradable items have been answered in `rawAnswers`.
 */
export function countAnsweredGradableQuestions(
  questions: any[] = [],
  rawAnswers: any
): number {
  if (!Array.isArray(questions) || !rawAnswers) return 0;
  let count = 0;
  const validQuestions = questions.filter((q) => !isSystemConfigQuestion(q));
  validQuestions.forEach((q, idx) => {
    const origIdx = q?.origIdx !== undefined ? Number(q.origIdx) : idx;
    if (q?.is_passage && Array.isArray(q.sub_questions) && q.sub_questions.length > 0) {
      q.sub_questions.forEach((sq: any, sIdx: number) => {
        const ans = extractSubQuestionAnswer(rawAnswers, origIdx, q, sIdx, sq);
        if (isAnswerProvided(ans)) count += 1;
      });
    } else {
      const ans = extractRegularAnswer(rawAnswers, origIdx, q);
      if (isAnswerProvided(ans)) count += 1;
    }
  });
  return count;
}

/**
 * Serialize in-memory answers into the canonical `answersArr` stored in `public.exam_attempts.answers`,
 * while computing `earnedPoints`, `totalPoints`, `correctCount`, and `totalQuestions`.
 *
 * For regular questions: `answersArr[origIdx] = studentVal ?? null`
 * For passage questions: `answersArr[origIdx] = [subVal0 ?? null, subVal1 ?? null, ...]`
 */
export function gradeAndSerializeExam(
  originalQuestions: any[] = [],
  rawAnswers: any,
  orderedQuestions?: any[]
) {
  let earnedPoints = 0;
  let totalPoints = 0;
  let correctCount = 0;
  let answeredCount = 0;
  let totalQuestions = 0;

  const validQuestions = Array.isArray(originalQuestions)
    ? originalQuestions.filter((q) => !isSystemConfigQuestion(q))
    : [];

  const answersArr = validQuestions.map((origQ: any, origIdx: number) => {
    const q =
      orderedQuestions?.find(
        (oq: any) =>
          (oq?.origIdx !== undefined && Number(oq.origIdx) === origIdx) ||
          (origQ?.id && oq?.id === origQ.id)
      ) || origQ;

    if (origQ?.is_passage && Array.isArray(origQ.sub_questions) && origQ.sub_questions.length > 0) {
      const subArr = origQ.sub_questions.map((origSq: any, sIdx: number) => {
        const sq = q?.sub_questions?.[sIdx] || origSq;
        const pts = Number(origSq?.points ?? 2);
        totalPoints += pts;
        totalQuestions += 1;

        let studentVal = extractSubQuestionAnswer(rawAnswers, origIdx, q, sIdx, sq);
        if (
          studentVal !== undefined &&
          studentVal !== null &&
          Array.isArray(sq?.original_option_map) &&
          typeof studentVal === "number"
        ) {
          studentVal = sq.original_option_map[studentVal] ?? studentVal;
        }

        if (isAnswerProvided(studentVal)) {
          answeredCount += 1;
          if (gradeSingleItem(origSq, studentVal)) {
            earnedPoints += pts;
            correctCount += 1;
          }
          return studentVal;
        }
        return null;
      });
      return subArr;
    }

    const pts = Number(origQ?.points ?? 1);
    totalPoints += pts;
    totalQuestions += 1;

    let studentVal = extractRegularAnswer(rawAnswers, origIdx, q);
    if (
      studentVal !== undefined &&
      studentVal !== null &&
      Array.isArray(q?.original_option_map) &&
      typeof studentVal === "number"
    ) {
      studentVal = q.original_option_map[studentVal] ?? studentVal;
    }

    if (isAnswerProvided(studentVal)) {
      answeredCount += 1;
      if (gradeSingleItem(origQ, studentVal)) {
        earnedPoints += pts;
        correctCount += 1;
      }
      return studentVal;
    }
    return null;
  });

  return {
    answersArr,
    earnedPoints,
    totalPoints,
    correctCount,
    answeredCount,
    totalQuestions,
    wrongCount: Math.max(0, totalQuestions - correctCount),
  };
}

/**
 * Compute final displayed score, max score (outOf), and passing score for an exam.
 */
export function computeExamScore(
  rawScore: number,
  rawTotal: number,
  exam?: {
    score_mode?: string | null;
    score_rounding?: string | null;
    max_score?: number | null;
    passing_score?: number | null;
  } | null
) {
  const mode = exam?.score_mode || "raw";
  const rounding = exam?.score_rounding || "round";
  const configuredMax = Number(exam?.max_score) || 0;
  const configuredPass = Number(exam?.passing_score) || 0;

  if (mode === "scaled" && rawTotal > 0) {
    const outOf = configuredMax > 0 ? configuredMax : rawTotal;
    const scaled = (rawScore / rawTotal) * outOf;
    let display = Math.round(scaled);
    if (rounding === "floor") display = Math.floor(scaled);
    else if (rounding === "ceil") display = Math.ceil(scaled);
    else if (rounding === "none") display = Math.round(scaled * 10) / 10;

    let passing = configuredPass > 0 ? configuredPass : Math.ceil(outOf * 0.6);
    if (passing > outOf) passing = Math.ceil(outOf * 0.6);

    return {
      display,
      outOf,
      passing,
      score: display,
      total: outOf,
      passingScore: passing,
      passed: display >= passing,
      rawScore,
      rawTotal,
      mode: "scaled" as const,
    };
  }

  // Raw mode: outOf MUST match rawTotal if questions exist
  const outOf = rawTotal > 0 ? rawTotal : configuredMax > 0 ? configuredMax : 10;
  const display = rawScore;
  let passing = configuredPass > 0 ? configuredPass : Math.ceil(outOf * 0.6);
  if (passing > outOf) {
    passing =
      configuredMax > 0
        ? Math.min(outOf, Math.max(1, Math.round((configuredPass / configuredMax) * outOf)))
        : Math.ceil(outOf * 0.6);
  }

  return {
    display,
    outOf,
    passing,
    score: display,
    total: outOf,
    passingScore: passing,
    passed: display >= passing,
    rawScore,
    rawTotal,
    mode: "raw" as const,
  };
}

/**
 * Resolve consistent `{ score, total, maxScore, passingScore, passed }` for an existing attempt
 * displayed in TeacherClasses, MyClasses, TeacherSubmissions, or LearnerExams.
 */
export function resolveAttemptScoreDisplay(attempt: any, exam?: any) {
  const questions = Array.isArray(exam?.questions) ? exam.questions : [];
  const calcRawTotal = computeExamTotalPoints(questions);
  const mode = exam?.score_mode || "raw";

  const attTotal = Number(attempt?.total) || 0;
  const attRawTotal = Number(attempt?.raw_total) || 0;
  const examMax = Number(exam?.max_score) || 0;

  let maxScore =
    mode === "raw" && calcRawTotal > 0
      ? calcRawTotal
      : attTotal > 0
      ? attTotal
      : examMax > 0
      ? examMax
      : calcRawTotal > 0
      ? calcRawTotal
      : attRawTotal > 0
      ? attRawTotal
      : 100;

  const score = Number(attempt?.score ?? 0);
  // If score exceeds maxScore (e.g. raw score saved while max_score was 10), adjust maxScore to calcRawTotal or attTotal
  if (score > maxScore && calcRawTotal >= score) {
    maxScore = calcRawTotal;
  }

  let passingScore = Number(exam?.passing_score) || Math.ceil(maxScore * 0.6);
  if (passingScore > maxScore) {
    passingScore =
      examMax > 0
        ? Math.min(maxScore, Math.max(1, Math.round((passingScore / examMax) * maxScore)))
        : Math.ceil(maxScore * 0.6);
  }

  return {
    score,
    total: maxScore,
    maxScore,
    passingScore,
    passed: score >= passingScore,
    percent: maxScore > 0 ? Math.round((score / maxScore) * 100) : 0,
  };
}

/**
 * Restore saved `exam_attempts.answers` (array or object) into the flat key-value map
 * expected by `ExamRunner` and `JLPTExamRunner`.
 */
export function deserializeSavedAnswers(
  savedAnswers: any,
  questions: any[] = []
): Record<string, any> {
  const map: Record<string, any> = {};
  if (!savedAnswers || typeof savedAnswers !== "object") return map;

  const validQuestions = Array.isArray(questions)
    ? questions.filter((q) => !isSystemConfigQuestion(q))
    : [];

  if (Array.isArray(savedAnswers)) {
    savedAnswers.forEach((val: any, origIdx: number) => {
      const q = validQuestions[origIdx];
      const qKey = q?.id ? String(q.id) : `q_${origIdx}`;
      if (q?.is_passage && Array.isArray(q.sub_questions)) {
        if (Array.isArray(val)) {
          val.forEach((sVal: any, sIdx: number) => {
            if (sVal !== null && sVal !== undefined) {
              map[`${qKey}_sub_${sIdx}`] = sVal;
              map[`q_${origIdx}_sub_${sIdx}`] = sVal;
              map[`${origIdx}_sub_${sIdx}`] = sVal;
              map[`${origIdx}_${sIdx}`] = sVal;
            }
          });
        } else if (val && typeof val === "object") {
          Object.entries(val).forEach(([sKey, sVal]) => {
            if (sVal !== null && sVal !== undefined) {
              map[`${qKey}_sub_${sKey}`] = sVal;
              map[`q_${origIdx}_sub_${sKey}`] = sVal;
              map[`${origIdx}_sub_${sKey}`] = sVal;
              map[`${origIdx}_${sKey}`] = sVal;
            }
          });
        }
      } else if (val !== null && val !== undefined) {
        map[qKey] = val;
        map[`q_${origIdx}`] = val;
        map[origIdx] = val;
      }
    });
    return map;
  }

  // Object format
  Object.entries(savedAnswers).forEach(([k, v]) => {
    if (v !== null && v !== undefined) {
      map[k] = v;
    }
  });
  return map;
}

const HAND_GRADED = ["essay", "speaking", "roleplay", "audio_record"];
export const isHandGraded = (q: any) => HAND_GRADED.includes(q?.type);

/**
 * Pairs each question with its own answer for review screens: config rows skipped, passages expanded.
 * Always use this instead of `questions[i]` with `answers[i]`, which drift apart on both.
 */
export function pairAnswers(questions: any[] = [], answers: any): { q: any; answer: any; label: string; passage?: string; correct: boolean }[] {
  return (questions || [])
    .filter((q) => !isSystemConfigQuestion(q))
    .flatMap((q: any, i: number) =>
      q.is_passage && q.sub_questions?.length
        ? q.sub_questions.map((sq: any, s: number) => {
            const answer = extractSubQuestionAnswer(answers, i, q, s, sq);
            return { q: sq, answer, label: `${i + 1}.${s + 1}`, passage: s === 0 ? q.text : undefined, correct: gradeSingleItem(sq, answer) };
          })
        : [{ q, answer: extractRegularAnswer(answers, i, q), label: `${i + 1}`, correct: gradeSingleItem(q, extractRegularAnswer(answers, i, q)) }]
    );
}

/**
 * Build the flat list of `GradedBreakdownItem` for `StudentSubmissionAnalysisModal`
 * (used in TeacherClasses, MyClasses, and TeacherSubmissions).
 * Expands passage questions (`is_passage && sub_questions`) into individual sub-question rows!
 */
export function buildQuestionBreakdown(
  questions: any[] = [],
  rawAnswers: any
): GradedBreakdownItem[] {
  if (!Array.isArray(questions)) return [];
  const breakdown: GradedBreakdownItem[] = [];

  const validQuestions = questions.filter((q) => !isSystemConfigQuestion(q));

  validQuestions.forEach((q: any, qIdx: number) => {
    const origIdx = q?.origIdx !== undefined ? Number(q.origIdx) : qIdx;
    const skillLabel =
      q?.skill ||
      q?.category ||
      q?.section ||
      (q?.audio_url ? "Listening (Nghe)" : q?.is_passage ? "Reading (Đọc hiểu)" : "Quiz / Bài thi");

    if (q?.is_passage && Array.isArray(q.sub_questions) && q.sub_questions.length > 0) {
      const passageExcerpt = String(
        q?.passage_text || q?.text || q?.question_text || q?.question || ""
      ).trim();
      const passageTitle = String(q?.passage_title || `Bài đọc Câu ${origIdx + 1}`).trim();

      q.sub_questions.forEach((sq: any, sIdx: number) => {
        const studentRaw = extractSubQuestionAnswer(rawAnswers, origIdx, q, sIdx, sq);
        const unanswered = !isAnswerProvided(studentRaw);
        const isCorrect = !unanswered && gradeSingleItem(sq, studentRaw);
        const pts = Number(sq?.points ?? 2);

        const sqTitle = String(
          sq?.text || sq?.question_text || sq?.question || `Câu nhỏ ${sIdx + 1}`
        ).trim();
        // If passageExcerpt exists, format clearly: show question number and prompt, leaving passage for card view
        const displayQuestionText = passageExcerpt
          ? (sqTitle.startsWith('(') || sqTitle.startsWith('Câu')
              ? `${sqTitle}\n\n${passageExcerpt}`
              : `Câu ${origIdx + 1}.${sIdx + 1}: ${sqTitle}\n\n${passageExcerpt}`)
          : `Câu ${origIdx + 1}.${sIdx + 1}: ${sqTitle}`;

        breakdown.push({
          question_id: sq?.id || `${q?.id || origIdx}_sub_${sIdx}`,
          question_text: displayQuestionText,
          passage_text: passageExcerpt,
          user_answer: formatItemAnswer(sq, studentRaw, "(Chưa trả lời)"),
          correct_answer: formatCorrectItemAnswer(sq),
          is_correct: isCorrect,
          is_unanswered: unanswered,
          explanation: sq?.explanation || q?.explanation || "",
          skill: skillLabel,
          points: pts,
          earned_points: isCorrect ? pts : 0,
        });
      });
      return;
    }

    const studentRaw = extractRegularAnswer(rawAnswers, origIdx, q);
    const unanswered = !isAnswerProvided(studentRaw);
    const isCorrect = !unanswered && gradeSingleItem(q, studentRaw);
    const pts = Number(q?.points ?? 1);
    const qText = String(
      q?.text || q?.question_text || q?.question || `Câu ${origIdx + 1}`
    ).trim();

    breakdown.push({
      question_id: q?.id || `q_${origIdx}`,
      question_text: qText,
      user_answer: formatItemAnswer(q, studentRaw, "(Chưa trả lời)"),
      correct_answer: formatCorrectItemAnswer(q),
      is_correct: isCorrect,
      is_unanswered: unanswered,
      explanation: q?.explanation || "",
      skill: skillLabel,
      points: pts,
      earned_points: isCorrect ? pts : 0,
    });
  });

  return breakdown;
}

/**
 * JLPT mock scoring. `answers` is keyed by position among gradable questions, `${i}_${sub}` inside passages.
 * The saved score comes from private.grade_exam in the database, which must follow the same rules.
 */
export function gradeJlptExam(exam: any, answers: Record<string, any>) {
  const questions = (exam.questions || []).filter((q: any) => !isSystemConfigQuestion(q));
  const config = (exam.questions || []).find((q: any) => q?.type === "system_config")?.config;
  const passMin = config?.section_pass || {};
  const isVocab = (q: any) => q.skill === "vocabulary" || q.skill === "kanji" || (!q.skill && !q.audio_url);
  const anyVocab = questions.some(isVocab);
  const sum = { vocab: [0, 0], reading: [0, 0], listening: [0, 0] };
  const items: any[] = [];

  const answersArr = questions.map((q: any, i: number) => {
    const section =
      !anyVocab || isVocab(q) ? sum.vocab
      : q.skill === "reading" || q.skill === "grammar" ? sum.reading
      : q.skill === "listening" || (q.audio_url && q.skill !== "kaiwa") ? sum.listening
      : null;
    const grade = (item: any, answer: any) => {
      const correct = gradeSingleItem(item, answer);
      const pts = Number(item.points ?? 5);
      items.push({ level: item.jlpt_level || q.jlpt_level || exam.level || "N4", skill: item.skill || q.skill, correct });
      if (section) {
        section[1] += pts;
        if (correct) section[0] += pts;
      }
      return answer ?? null;
    };
    return q.is_passage && q.sub_questions?.length
      ? q.sub_questions.map((sq: any, s: number) => grade(sq, answers[`${i}_${s}`]))
      : grade(q, answers[i]);
  });

  const { vocab, reading, listening } = sum;
  const level = examLevel(exam);
  const knowledge = (vocab[0] + reading[0]) / Math.max(1, vocab[1] + reading[1]);
  const part = (ratio: number, max: number, min: number, name: string) => {
    const score = Math.round(ratio * max);
    return { score, max, passed: score >= min, min, name };
  };
  const breakdown: any =
    level === "N4" || level === "N5"
      ? { knowledge: part(knowledge, 120, passMin.combined || 38, "Kiến thức NN & Đọc hiểu") }
      : {
          vocab: part(vocab[0] / Math.max(1, vocab[1]), 60, passMin.language || 19, "Từ vựng/Ngữ pháp"),
          reading: part(reading[0] / Math.max(1, reading[1]), 60, passMin.reading || 19, "Đọc hiểu"),
        };
  breakdown.listening = part(listening[1] ? listening[0] / listening[1] : knowledge, 60, passMin.listening || 19, "Nghe hiểu");

  const sections: any[] = Object.values(breakdown);
  const totalScore = sections.reduce((t, x) => t + x.score, 0);
  const passed = sections.every((x) => x.passed) && totalScore >= (exam.passing_score || 90);

  const kaiwa = questions.filter((q: any) => q.skill === "kaiwa" || q.type === "audio_record");
  if (kaiwa.length > 0) {
    breakdown.kaiwa = { score: "Pending", max: kaiwa.reduce((t: number, q: any) => t + (q.points || 10), 0), passed: true, min: 0, name: "Giao tiếp (Kaiwa)" };
  }
  const predictedScore = Math.min(180, Math.max(0, Math.round(totalScore * (config?.difficulty_factor || 1))));
  return { answersArr, totalScore, passed, breakdown, predictedScore, level, items };
}
