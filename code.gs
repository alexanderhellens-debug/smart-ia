// ════════════════════════════════════════════════════════════════════════════
//  IEG INITIAL ASSESSMENT TOOL — V3.0 (GAS SPRINT DEPLOYMENT)
//  Google Apps Script — code.gs
//  Target launch: 01 June 2026 (Apprentice cohort)
//  Designed & architected by Alexander Hellens
//  Property of Inspire Education Group
// ════════════════════════════════════════════════════════════════════════════

const GEMINI_API_KEY = 'PASTE_YOUR_GEMINI_API_KEY_HERE';

// ── GOOGLE SHEETS TAB NAMES ───────────────────────────────────────────────────
const TAB_STUDENTS   = 'Students';
const TAB_RESPONSES  = 'Responses';
const TAB_MATHS      = 'MathsResponses';
const TAB_MODULES    = 'ModuleProgress';

// ── MODULAR BREAKDOWN SCHEMAS ─────────────────────────────────────────────────
//   These mirror the JSON schemas agreed in planning.
//   They are embedded here so GAS has zero external dependencies.

const MATHS_MODULES = [
  {
    section_id: 1, section_name: 'Number and FDP',
    criteria: {
      E1: ['E1.1','E1.2','E1.3','E1.4'],
      E2: ['E2.1','E2.2','E2.3','E2.4','E2.5','E2.6','E2.7','E2.8','E2.9','E2.10','E2.11'],
      E3: ['E3.1','E3.2','E3.3','E3.4','E3.5','E3.6','E3.7','E3.8','E3.9'],
      L1: ['L1.1','L1.2','L1.3','L1.4','L1.6','L1.7','L1.8','L1.9','L1.10','L1.11','L1.12','L1.13','L1.14','L1.15','L1.16'],
      L2: ['L2.1','L2.2','L2.4','L2.5','L2.6','L2.7','L2.8','L2.9','L2.10','L2.12'],
      GCSE: ['N1','N2','N3','N4','N5','N6','N7','N8','N9','N10','N11','N12','N13','N14','N15','N16']
    }
  },
  {
    section_id: 2, section_name: 'Algebra',
    criteria: {
      E1_E3: ['Embedded within basic number structure at this level.'],
      L1: ['L1.5'],
      L2: ['L2.3'],
      GCSE: ['A1','A2','A3','A4','A5','A6','A7','A8','A9','A10','A11','A12','A13','A14','A15','A16','A17','A18','A19','A20','A21','A22','A23','A24','A25']
    }
  },
  {
    section_id: 3, section_name: 'Ratio, Proportion & Rates',
    criteria: {
      E1_E2: ['Embedded within early scaling/number work.'],
      E3: ['Embedded within fractions/decimals work.'],
      L1: ['L1.17'],
      L2: ['L2.11'],
      GCSE: ['R1','R2','R3','R4','R5','R6','R7','R8','R9','R10','R11','R12','R13','R14','R15','R16']
    }
  },
  {
    section_id: 4, section_name: 'Geometry and Measures',
    criteria: {
      E1: ['E1.5','E1.6','E1.7','E1.8','E1.9','E1.10'],
      E2: ['E2.12','E2.13','E2.14','E2.15','E2.16','E2.17','E2.18','E2.19','E2.20','E2.21'],
      E3: ['E3.10','E3.11','E3.12','E3.13','E3.14','E3.15','E3.16','E3.17','E3.18','E3.19','E3.20'],
      L1: ['L1.18','L1.19','L1.20','L1.21','L1.22','L1.23','L1.24','L1.25','L1.26'],
      L2: ['L2.13','L2.14','L2.15','L2.16','L2.17','L2.18','L2.19','L2.20','L2.21','L2.22'],
      GCSE: ['G1','G2','G3','G4','G5','G6','G7','G8','G9','G10','G11','G12','G13','G14','G15','G16','G17','G18','G19','G20','G21','G22','G23','G24','G25']
    }
  },
  {
    section_id: 5, section_name: 'Statistics and Probability',
    criteria: {
      E1: ['E1.11','E1.12','E1.13'],
      E2: ['E2.22','E2.23','E2.24','E2.25'],
      E3: ['E3.21','E3.22','E3.23'],
      L1: ['L1.27','L1.28','L1.29','L1.30','L1.31'],
      L2: ['L2.23','L2.24','L2.25','L2.26','L2.27','L2.28'],
      GCSE: ['P1','P2','P3','P4','P5','P6','P7','P8','P9','S1','S2','S3','S4','S5','S6']
    }
  }
];

const ENGLISH_MODULES = [
  {
    section_id: 1, section_name: 'Information Retrieval', domain: 'Reading',
    criteria: {
      E1: ['E1.8','E1.9','E1.10'],
      E2: ['E2.7','E2.8','E2.11','E2.12'],
      E3: ['E3.8','E3.9','E3.12'],
      L1: ['L1.9','L1.10','L1.11','L1.13','L1.14','L1.15'],
      L2: ['L2.11','L2.12','L2.13','L2.15','L2.16'],
      GCSE: ['AO1']
    }
  },
  {
    section_id: 2, section_name: "Writer's Craft & Analysis", domain: 'Reading',
    criteria: {
      E1: ["Focus remains on decoding at this level."],
      E2: ['E2.9','E2.10'],
      E3: ['E3.10','E3.11'],
      L1: ['L1.12','L1.16','L1.17','L1.18'],
      L2: ['L2.14','L2.17','L2.18','L2.19'],
      GCSE: ['AO2','AO3','AO4']
    }
  },
  {
    section_id: 3, section_name: 'Composition and Purpose', domain: 'Writing',
    criteria: {
      E1: ['E1.16'],
      E2: ['E2.17','E2.18','E2.19','E2.20'],
      E3: ['E3.18','E3.19','E3.20','E3.21','E3.22'],
      L1: ['L1.22','L1.23','L1.24','L1.25'],
      L2: ['L2.23','L2.24','L2.25','L2.26','L2.27','L2.28'],
      GCSE: ['AO5']
    }
  },
  {
    section_id: 4, section_name: 'Technical Accuracy (SPaG)', domain: 'Writing',
    criteria: {
      E1: ['E1.11','E1.12','E1.13','E1.14','E1.15'],
      E2: ['E2.13','E2.14','E2.15','E2.16'],
      E3: ['E3.13','E3.14','E3.15','E3.16','E3.17'],
      L1: ['L1.19','L1.20','L1.21'],
      L2: ['L2.20','L2.21','L2.22'],
      GCSE: ['AO6']
    }
  }
];

// ════════════════════════════════════════════════════════════════════════════
//  ENTRY POINT
// ════════════════════════════════════════════════════════════════════════════

function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('IEG Initial Assessment — V3.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// ════════════════════════════════════════════════════════════════════════════
//  1. STUDENT LOOKUP
// ════════════════════════════════════════════════════════════════════════════

function getStudentBySID(sid) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TAB_STUDENTS);
    if (!sheet) throw new Error("Could not find 'Students' tab. Please check your spreadsheet.");
    const data  = sheet.getDataRange().getValues();
    const s     = String(sid).trim().toUpperCase();
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim().toUpperCase() === s) {
        return {
          success:      true,
          sid:          data[i][0],
          firstName:    data[i][1],
          surname:      data[i][2],
          email:        data[i][3] || '',
          tutor:        data[i][4] || '',
          site:         data[i][5] || 'Peterborough',
          vocational:   data[i][6] || '',
          centuryLevel: data[i][7] || 'Not Set'
        };
      }
    }
    return { success: false, error: 'Student ID not found. Please check and try again.' };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// ════════════════════════════════════════════════════════════════════════════
//  2. ENGLISH WRITING — AI ASSESSMENT  (multi-level + modular section scoring)
// ════════════════════════════════════════════════════════════════════════════

function assessEnglishWriting(question, response, tutorContext) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
  const ctx      = tutorContext ? `\nTUTOR CONTEXT (CRITICAL — weight heavily): "${tutorContext}"\n` : '';

  const prompt = `
You are an expert Functional Skills & GCSE English Assessor conducting a diagnostic assessment.
Evaluate the writing sample at ALL levels simultaneously AND by modular section.

QUESTION: "${question}"
RESPONSE: "${response}"
${ctx}

═══ MULTI-LEVEL RUBRIC ═══
E1 (Max 10): Basic sentences, caps/full stops, basic spelling.
E2 (Max 12): Compound sentences, adjectives, basic punctuation.
E3 (Max 15): 2+ paragraphs, consistent tense, compound/complex sentences.
L1 (Max 21): Clear structure, audience awareness, accurate grammar.
L2 (Max 21): Persuasive/advanced formatting, flawless demarcation, ambitious vocabulary.

BANDING: Secure=65-100% | Developing=40-64% | Emerging=0-39%

═══ MODULAR SECTION SCORING ═══
Score the writing against these 4 English modules:
1. Information Retrieval (Reading — can only be assessed if the task requires reference to source material; otherwise mark N/A)
2. Writer's Craft & Analysis (Reading — assess language choices, technique awareness, N/A if not applicable)
3. Composition and Purpose (Writing — structure, audience, register, purpose)
4. Technical Accuracy / SPaG (Writing — punctuation, spelling, grammar)

For each module score: band (Secure/Developing/Emerging/N/A) and brief rationale (1 sentence).
Map to specific criteria codes at the learner's apparent working level (e.g. L1.22, L1.23 for Composition).

═══ AI INTEGRITY CHECK ═══
Flag isSuspicious: true if text shows:
- "Helpful Persona" tone (relentlessly positive, sycophantic phrases)
- Corporate-lite phrasing (flawless but soulless vocabulary)
- Algorithmic structure (perfectly balanced: pleasantry → 3 paragraphs → bulleted list → closing offer)
- Implausibly advanced vocabulary/grammar for the apparent level

═══ LEVEL RECOMMENDATION ═══
- If AI flagged: recommendedLevel = "Reassessment Required"
- If tutor context present: weight it heavily; recommend safer lower baseline if reading score is low
- Otherwise: recommend achievable 8-week target level

STRICT: Respond ONLY in valid JSON, no markdown fences, British English throughout.

{
  "assessments": {
    "Entry 1": { "score": "X/10", "band": "...", "rationale": "..." },
    "Entry 2": { "score": "X/12", "band": "...", "rationale": "..." },
    "Entry 3": { "score": "X/15", "band": "...", "rationale": "..." },
    "Level 1": { "score": "X/21", "band": "...", "rationale": "..." },
    "Level 2": { "score": "X/21", "band": "...", "rationale": "..." }
  },
  "moduleScores": {
    "informationRetrieval": { "band": "...", "rationale": "...", "criteriaHit": [] },
    "writersCraft":         { "band": "...", "rationale": "...", "criteriaHit": [] },
    "compositionPurpose":   { "band": "...", "rationale": "...", "criteriaHit": [] },
    "technicalAccuracy":    { "band": "...", "rationale": "...", "criteriaHit": [] }
  },
  "aiIntegrity": {
    "isSuspicious": false,
    "rationale": "..."
  },
  "recommendedLevel": "...",
  "recommendationRationale": "...",
  "strengths": ["...", "..."],
  "targets": ["...", "..."]
}
`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json' }
  };
  const options = {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  try {
    const res  = UrlFetchApp.fetch(endpoint, options);
    const json = JSON.parse(res.getContentText());
    if (json.error) throw new Error(json.error.message);
    return { success: true, data: JSON.parse(json.candidates[0].content.parts[0].text) };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// ════════════════════════════════════════════════════════════════════════════
//  3. MATHS — AI ASSESSMENT  (multi-level + modular section scoring)
// ════════════════════════════════════════════════════════════════════════════

function assessMaths(questionsAndAnswers, level, tutorContext) {
  // questionsAndAnswers: array of { question, studentAnswer, correctAnswer, section_id, criterion_id }
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;
  const ctx      = tutorContext ? `\nTUTOR CONTEXT: "${tutorContext}"\n` : '';
  const qaText   = questionsAndAnswers.map((q, i) =>
    `Q${i+1} [${q.criterion_id} — ${q.section_name}]: ${q.question}\n  Student: ${q.studentAnswer || '(blank)'} | Correct: ${q.correctAnswer}`
  ).join('\n');

  const prompt = `
You are an expert Functional Skills & GCSE Maths Assessor.
Evaluate the following maths responses diagnostically.
Learner's presented level: ${level || 'Unknown'}
${ctx}

QUESTIONS AND ANSWERS:
${qaText}

═══ MODULAR SECTION SCORING ═══
Score performance against these 5 Maths modules:
1. Number and FDP
2. Algebra
3. Ratio, Proportion & Rates
4. Geometry and Measures
5. Statistics and Probability

For each module: percentageCorrect (0-100), band (Secure/Developing/Emerging/Insufficient data), criteriaHit (list of criterion codes answered correctly), criteriaGap (list of criterion codes answered incorrectly or blank), rationale (1 sentence).

═══ OVERALL LEVEL RECOMMENDATION ═══
Based on the pattern of correct/incorrect across sections, recommend:
- Current working level (E1/E2/E3/L1/L2/GCSE)
- Strongest section
- Priority gap section for target-setting

STRICT: Respond ONLY in valid JSON, no markdown fences, British English throughout.

{
  "totalScore": { "correct": X, "total": Y, "percentage": Z },
  "moduleScores": {
    "numberFDP":           { "percentageCorrect": X, "band": "...", "criteriaHit": [], "criteriaGap": [], "rationale": "..." },
    "algebra":             { "percentageCorrect": X, "band": "...", "criteriaHit": [], "criteriaGap": [], "rationale": "..." },
    "ratioProportion":     { "percentageCorrect": X, "band": "...", "criteriaHit": [], "criteriaGap": [], "rationale": "..." },
    "geometryMeasures":    { "percentageCorrect": X, "band": "...", "criteriaHit": [], "criteriaGap": [], "rationale": "..." },
    "statisticsProbability":{ "percentageCorrect": X, "band": "...", "criteriaHit": [], "criteriaGap": [], "rationale": "..." }
  },
  "recommendedLevel": "...",
  "strongestSection": "...",
  "priorityGapSection": "...",
  "recommendationRationale": "...",
  "targets": ["...", "..."]
}
`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json' }
  };
  const options = {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  try {
    const res  = UrlFetchApp.fetch(endpoint, options);
    const json = JSON.parse(res.getContentText());
    if (json.error) throw new Error(json.error.message);
    return { success: true, data: JSON.parse(json.candidates[0].content.parts[0].text) };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// ════════════════════════════════════════════════════════════════════════════
//  4. SUBMIT ENGLISH RESPONSE → SHEET
// ════════════════════════════════════════════════════════════════════════════

function submitEnglishResponse(payload) {
  try {
    // 4a. Run AI assessment (PII-free — no name sent to Gemini)
    const aiResult = assessEnglishWriting(
      payload.question,
      payload.responsePlain,
      payload.tutorContext || ''
    );

    const ai   = aiResult.success ? aiResult.data : null;
    const mods = ai ? ai.moduleScores : {};

    // 4b. Write to Responses sheet
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TAB_RESPONSES)
      || SpreadsheetApp.getActiveSpreadsheet().insertSheet(TAB_RESPONSES);

    // Ensure header row exists
    _ensureEnglishHeaders(sheet);

    sheet.appendRow([
      new Date(),                                           // A: Timestamp
      payload.sid        || '',                            // B: SID
      payload.firstName  || '',                            // C: First Name
      payload.surname    || '',                            // D: Surname
      payload.site       || '',                            // E: Site
      payload.vocational || '',                            // F: Vocational Area
      payload.tutor      || '',                            // G: Tutor
      payload.subject    || 'English',                     // H: Subject
      payload.module     || '',                            // I: Module (Reading / Writing)
      payload.level      || '',                            // J: Level presented
      payload.task       || '',                            // K: Task (Task 1/Task 2)
      payload.format     || '',                            // L: Format
      payload.question   || '',                            // M: Question
      payload.responsePlain || '',                         // N: Response (plain text)
      payload.wordCount  || 0,                             // O: Word count
      payload.duration   || 0,                             // P: Duration (seconds)
      ai ? ai.recommendedLevel : 'Pending',                // Q: AI Recommended Level
      ai ? JSON.stringify(ai.assessments) : '',            // R: Multi-level matrix (JSON)
      mods.informationRetrieval ? mods.informationRetrieval.band : '', // S: IR Band
      mods.writersCraft         ? mods.writersCraft.band         : '', // T: WC Band
      mods.compositionPurpose   ? mods.compositionPurpose.band   : '', // U: Comp Band
      mods.technicalAccuracy    ? mods.technicalAccuracy.band    : '', // V: SPaG Band
      ai ? (ai.strengths || []).join(' | ') : '',          // W: Strengths
      ai ? (ai.targets   || []).join(' | ') : '',          // X: Targets
      ai && ai.aiIntegrity ? (ai.aiIntegrity.isSuspicious ? 'FLAG' : 'Clear') : '', // Y: AI Flag
      ai ? ai.recommendationRationale : '',                // Z: Rationale
      'Pending Tutor Review',                              // AA: Status
      '',                                                  // AB: Tutor Approved (blank until TITL)
      '',                                                  // AC: Tutor Notes
      payload.isApprentice ? 'Yes' : 'No'                  // AD: Apprentice flag
    ]);

    // 4c. Update ModuleProgress tab
    _updateModuleProgress(payload.sid, 'English', ai, payload);

    return { success: true, aiResult: ai };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// ════════════════════════════════════════════════════════════════════════════
//  5. SUBMIT MATHS RESPONSE → SHEET
// ════════════════════════════════════════════════════════════════════════════

function submitMathsResponse(payload) {
  // payload.answers: array of { question, studentAnswer, correctAnswer, section_id, section_name, criterion_id, isCorrect }
  try {
    const aiResult = assessMaths(
      payload.answers,
      payload.level,
      payload.tutorContext || ''
    );

    const ai   = aiResult.success ? aiResult.data : null;
    const mods = ai ? ai.moduleScores : {};

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TAB_MATHS)
      || SpreadsheetApp.getActiveSpreadsheet().insertSheet(TAB_MATHS);

    _ensureMathsHeaders(sheet);

    // Calculate raw score from isCorrect flags
    const correct = payload.answers.filter(a => a.isCorrect).length;
    const total   = payload.answers.length;

    sheet.appendRow([
      new Date(),
      payload.sid        || '',
      payload.firstName  || '',
      payload.surname    || '',
      payload.site       || '',
      payload.vocational || '',
      payload.tutor      || '',
      payload.level      || '',
      correct,
      total,
      Math.round((correct / total) * 100) + '%',
      ai ? ai.recommendedLevel : 'Pending',
      // Section bands
      mods.numberFDP            ? mods.numberFDP.band            : '',
      mods.algebra              ? mods.algebra.band              : '',
      mods.ratioProportion      ? mods.ratioProportion.band      : '',
      mods.geometryMeasures     ? mods.geometryMeasures.band     : '',
      mods.statisticsProbability? mods.statisticsProbability.band: '',
      // Section %
      mods.numberFDP            ? mods.numberFDP.percentageCorrect            + '%' : '',
      mods.algebra              ? mods.algebra.percentageCorrect              + '%' : '',
      mods.ratioProportion      ? mods.ratioProportion.percentageCorrect      + '%' : '',
      mods.geometryMeasures     ? mods.geometryMeasures.percentageCorrect     + '%' : '',
      mods.statisticsProbability? mods.statisticsProbability.percentageCorrect+ '%' : '',
      ai ? ai.strongestSection    : '',
      ai ? ai.priorityGapSection  : '',
      ai ? (ai.targets || []).join(' | ') : '',
      ai ? ai.recommendationRationale : '',
      JSON.stringify(payload.answers),   // Full answer log
      'Pending Tutor Review',
      payload.isApprentice ? 'Yes' : 'No'
    ]);

    _updateModuleProgress(payload.sid, 'Maths', ai, payload);

    return { success: true, aiResult: ai };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// ════════════════════════════════════════════════════════════════════════════
//  6. MODULE PROGRESS TRACKER (single tab — one row per student/subject)
// ════════════════════════════════════════════════════════════════════════════

function _updateModuleProgress(sid, subject, ai, payload) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TAB_MODULES)
      || SpreadsheetApp.getActiveSpreadsheet().insertSheet(TAB_MODULES);

    // Headers
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'SID','First Name','Surname','Site','Tutor','Subject','Timestamp',
        'Recommended Level','Progress %',
        'Section 1 Name','Section 1 Band','Section 1 Criteria Hit','Section 1 Gaps',
        'Section 2 Name','Section 2 Band','Section 2 Criteria Hit','Section 2 Gaps',
        'Section 3 Name','Section 3 Band','Section 3 Criteria Hit','Section 3 Gaps',
        'Section 4 Name','Section 4 Band','Section 4 Criteria Hit','Section 4 Gaps',
        'Section 5 Name','Section 5 Band','Section 5 Criteria Hit','Section 5 Gaps',
        'Strongest Section','Priority Gap','Targets'
      ]);
    }

    const modules = subject === 'Maths' ? MATHS_MODULES : ENGLISH_MODULES;
    const mods    = ai ? ai.moduleScores : {};
    const modKeys = subject === 'Maths'
      ? ['numberFDP','algebra','ratioProportion','geometryMeasures','statisticsProbability']
      : ['informationRetrieval','writersCraft','compositionPurpose','technicalAccuracy'];

    // Calculate overall progress % (average of non-N/A module scores)
    const bandToScore = { 'Secure': 100, 'Developing': 60, 'Emerging': 25, 'Insufficient data': 0 };
    const validBands  = modKeys.map(k => mods[k] ? mods[k].band : '').filter(b => b && b !== 'N/A' && b !== 'Insufficient data');
    const progressPct = validBands.length
      ? Math.round(validBands.reduce((s, b) => s + (bandToScore[b] || 0), 0) / validBands.length)
      : 0;

    // Build row
    const row = [
      payload.sid, payload.firstName, payload.surname,
      payload.site || '', payload.tutor || '', subject, new Date(),
      ai ? ai.recommendedLevel : 'Pending',
      progressPct + '%'
    ];

    // Up to 5 sections (Maths) or 4 (English) — pad to 5 for uniform schema
    for (let i = 0; i < 5; i++) {
      const key = modKeys[i];
      const mod = key && mods[key] ? mods[key] : null;
      const def = modules[i] || {};
      row.push(
        def.section_name || '',
        mod ? mod.band : (i < modKeys.length ? 'Pending' : 'N/A'),
        mod ? (mod.criteriaHit || []).join(', ') : '',
        mod ? (mod.criteriaGap || []).join(', ') : ''
      );
    }

    row.push(
      ai ? (ai.strongestSection || '') : '',
      ai ? (ai.priorityGapSection || '') : '',
      ai ? (ai.targets || []).join(' | ') : ''
    );

    // Check for existing row for this SID + subject and update, else append
    const data = sheet.getDataRange().getValues();
    let found  = false;
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === String(payload.sid).trim() && data[i][5] === subject) {
        const range = sheet.getRange(i + 1, 1, 1, row.length);
        range.setValues([row]);
        found = true;
        break;
      }
    }
    if (!found) sheet.appendRow(row);

  } catch (e) {
    Logger.log('ModuleProgress update error: ' + e.message);
  }
}

// ════════════════════════════════════════════════════════════════════════════
//  7. TUTOR DASHBOARD — DATA FUNCTIONS
// ════════════════════════════════════════════════════════════════════════════

// Returns all pending submissions for tutor review
function getPendingSubmissions() {
  try {
    const engSheet   = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TAB_RESPONSES);
    const mathsSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TAB_MATHS);
    const results    = [];

    if (engSheet) {
      const data = engSheet.getDataRange().getValues();
      for (let i = 1; i < data.length; i++) {
        if (data[i][26] === 'Pending Tutor Review') {
          results.push({
            rowIndex: i + 1,
            subject:  'English',
            sheet:    TAB_RESPONSES,
            timestamp:   data[i][0],
            sid:         data[i][1],
            firstName:   data[i][2],
            surname:     data[i][3],
            site:        data[i][4],
            vocational:  data[i][5],
            tutor:       data[i][6],
            level:       data[i][9],
            task:        data[i][10],
            question:    data[i][12],
            response:    data[i][13],
            wordCount:   data[i][14],
            aiLevel:     data[i][16],
            matrixJSON:  data[i][17],
            irBand:      data[i][18],
            wcBand:      data[i][19],
            compBand:    data[i][20],
            spagBand:    data[i][21],
            strengths:   data[i][22],
            targets:     data[i][23],
            aiFlag:      data[i][24],
            rationale:   data[i][25],
            status:      data[i][26]
          });
        }
      }
    }

    if (mathsSheet) {
      const data = mathsSheet.getDataRange().getValues();
      for (let i = 1; i < data.length; i++) {
        if (data[i][27] === 'Pending Tutor Review') {
          results.push({
            rowIndex: i + 1,
            subject:  'Maths',
            sheet:    TAB_MATHS,
            timestamp:   data[i][0],
            sid:         data[i][1],
            firstName:   data[i][2],
            surname:     data[i][3],
            site:        data[i][4],
            vocational:  data[i][5],
            tutor:       data[i][6],
            level:       data[i][7],
            rawScore:    data[i][8] + '/' + data[i][9],
            aiLevel:     data[i][11],
            numberBand:  data[i][12],
            algebraBand: data[i][13],
            ratioBand:   data[i][14],
            geomBand:    data[i][15],
            statsBand:   data[i][16],
            strongestSection:  data[i][22],
            priorityGapSection:data[i][23],
            targets:     data[i][24],
            status:      data[i][27]
          });
        }
      }
    }

    return { success: true, data: results };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Tutor approves a submission (TITL workflow)
function approveSubmission(sheetName, rowIndex, tutorNotes, overrideLevel) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
    if (!sheet) throw new Error('Sheet not found: ' + sheetName);

    if (sheetName === TAB_RESPONSES) {
      sheet.getRange(rowIndex, 27).setValue('Approved');            // AA: Status
      sheet.getRange(rowIndex, 28).setValue(new Date());           // AB: Approved timestamp
      sheet.getRange(rowIndex, 29).setValue(tutorNotes || '');     // AC: Tutor Notes
      if (overrideLevel) sheet.getRange(rowIndex, 17).setValue(overrideLevel); // Q: Level override
    } else if (sheetName === TAB_MATHS) {
      sheet.getRange(rowIndex, 28).setValue('Approved');
      sheet.getRange(rowIndex, 29).setValue(new Date());
      sheet.getRange(rowIndex, 30).setValue(tutorNotes || '');
      if (overrideLevel) sheet.getRange(rowIndex, 12).setValue(overrideLevel);
    }

    return { success: true };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Returns module progress summary for a student (for learner profile view)
function getStudentProgress(sid) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TAB_MODULES);
    if (!sheet) return { success: true, data: [] };
    const data    = sheet.getDataRange().getValues();
    const results = [];
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim().toUpperCase() === String(sid).trim().toUpperCase()) {
        results.push({
          subject:          data[i][5],
          timestamp:        data[i][6],
          recommendedLevel: data[i][7],
          progressPct:      data[i][8],
          sections: [
            { name: data[i][9],  band: data[i][10], hit: data[i][11], gaps: data[i][12] },
            { name: data[i][13], band: data[i][14], hit: data[i][15], gaps: data[i][16] },
            { name: data[i][17], band: data[i][18], hit: data[i][19], gaps: data[i][20] },
            { name: data[i][21], band: data[i][22], hit: data[i][23], gaps: data[i][24] },
            { name: data[i][25], band: data[i][26], hit: data[i][27], gaps: data[i][28] }
          ].filter(s => s.name),
          strongestSection:  data[i][29],
          priorityGap:       data[i][30],
          targets:           data[i][31]
        });
      }
    }
    return { success: true, data: results };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// Returns module schema (for client-side display)
function getModuleSchemas() {
  return { success: true, maths: MATHS_MODULES, english: ENGLISH_MODULES };
}

// ════════════════════════════════════════════════════════════════════════════
//  8. HEADER HELPERS
// ════════════════════════════════════════════════════════════════════════════

function _ensureEnglishHeaders(sheet) {
  if (sheet.getLastRow() > 0) return;
  sheet.appendRow([
    'Timestamp','SID','First Name','Surname','Site','Vocational Area','Tutor',
    'Subject','Module','Level Presented','Task','Format','Question','Response (Plain)',
    'Word Count','Duration (s)','AI Recommended Level','Multi-Level Matrix (JSON)',
    'IR Band','Writers Craft Band','Composition Band','SPaG Band',
    'Strengths','Targets','AI Flag','Rationale','Status','Approved Timestamp','Tutor Notes','Apprentice'
  ]);
}

function _ensureMathsHeaders(sheet) {
  if (sheet.getLastRow() > 0) return;
  sheet.appendRow([
    'Timestamp','SID','First Name','Surname','Site','Vocational Area','Tutor','Level Presented',
    'Correct','Total','Score %','AI Recommended Level',
    'Number Band','Algebra Band','Ratio Band','Geometry Band','Stats Band',
    'Number %','Algebra %','Ratio %','Geometry %','Stats %',
    'Strongest Section','Priority Gap','Targets','Rationale',
    'Full Answer Log (JSON)','Status','Apprentice'
  ]);
}

// ════════════════════════════════════════════════════════════════════════════
//  9. SPREADSHEET SETUP HELPER  (run once manually)
//     Tools > Run function > setupSpreadsheet
// ════════════════════════════════════════════════════════════════════════════

function setupSpreadsheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // Create tabs if they don't exist
  const tabs = [TAB_STUDENTS, TAB_RESPONSES, TAB_MATHS, TAB_MODULES];
  tabs.forEach(name => {
    if (!ss.getSheetByName(name)) ss.insertSheet(name);
  });

  // Students tab — sample headers + one example row
  const students = ss.getSheetByName(TAB_STUDENTS);
  if (students.getLastRow() === 0) {
    students.appendRow(['SID','First Name','Surname','Email','Tutor','Site','Vocational Area','Century Level']);
    students.appendRow(['APP001','Alex','Sample','alex.sample@ieg.ac.uk','J. Smith','Peterborough','Engineering','L1']);
  }

  // Initialise response sheets with headers
  _ensureEnglishHeaders(ss.getSheetByName(TAB_RESPONSES));
  _ensureMathsHeaders(ss.getSheetByName(TAB_MATHS));

  Logger.log('✅ IEG Assessment V3 spreadsheet setup complete.');
  SpreadsheetApp.getUi().alert('✅ Spreadsheet setup complete.\n\nTabs created: ' + tabs.join(', '));
}

// ════════════════════════════════════════════════════════════════════════════
//  10. VOCATIONAL QUESTION PERSONALISATION
//      Called by the client to rewrite maths question contexts for a
//      learner's vocational area using Gemini.
// ════════════════════════════════════════════════════════════════════════════

function personaliseQuestions(prompt, vocationalArea) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json' }
  };
  const options = {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  try {
    const res  = UrlFetchApp.fetch(endpoint, options);
    const json = JSON.parse(res.getContentText());
    if (json.error) throw new Error(json.error.message);
    const raw = json.candidates[0].content.parts[0].text;
    // Parse the JSON array returned
    const questions = JSON.parse(raw);
    return { success: true, questions: questions };
  } catch (e) {
    Logger.log('personaliseQuestions error: ' + e.message);
    return { success: false, questions: [] };
  }
}
