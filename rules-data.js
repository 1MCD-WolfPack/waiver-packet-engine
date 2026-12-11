// Authoritative Accession Medical Standards Dataset
// Primary Source: DoWI 6130.03, Volume 1, Change 7 (Effective October 19, 2026)
// USMEPCOM Portal Source: OPS MSG (M) Update 4 - Supplemental Medical Policy Guidance (Oct 2026, ID# USMEPCOM-261013-FRM6) & UMR 40-1 / UMR 25-53

window.WAIVER_META = {
  primaryAuthority: "DoWI 6130.03, Vol. 1 (Change 7, Eff. 19 Oct 2026)",
  mepcomGuidance: "USMEPCOM OPS MSG Update 4 — Oct 2026 SMPG (USMEPCOM-261013-FRM6)",
  privacyRule: "UMR 25-53 Zero-PII / Zero-PHI Architecture (100% Client-Side)"
};

window.WAIVER_CATEGORIES = [
  "All",
  "Psych / ADHD",
  "Lungs / Airway",
  "Ortho / Spine",
  "Eyes / ENT",
  "Skin / Allergy",
  "Cardio / GI / Endo"
];

window.WAIVER_CONDITIONS = [
  {
    id: "adhd",
    name: "ADHD & Academic Accommodations (IEP / 504)",
    category: "Psych / ADHD",
    citation: "6.28.a",
    smpgFlag: false,
    keywords: ["adderall", "vyvanse", "ritalin", "concerta", "stimulant", "iep", "504", "attention", "focus"],
    summary: "Disqualifying if prescribed medication within 24 months, IEP/504 after 14th birthday, comorbid mental disorder, or adverse academic/work performance.",
    questions: [
      { id: "meds24", label: "Any ADHD medication prescribed or dispensed in the last 24 months?", opts: ["No (>24 mos or never)", "Yes (within 24 mos)"] },
      { id: "iep14", label: "Any IEP, 504 Plan, or work accommodations after the 14th birthday?", opts: ["No", "Yes"] },
      { id: "comorbid", label: "Any comorbid mental disorder or documented adverse academic/work performance?", opts: ["No", "Yes"] }
    ],
    evaluate: function (a) {
      if (a.meds24 === 1) {
        return {
          status: "waiver",
          headline: "Disqualifying (6.28.a.(3)) — Stimulant / Rx Within 24 Months",
          guidance: "MHS GENESIS pharmacy history will flag fills/prescriptions inside 24 months. Requires BUMED medical waiver consideration; strongest approvals typically show >=12-24 months off medication with stable grades/employment."
        };
      }
      if (a.iep14 === 1 || a.comorbid === 1) {
        return {
          status: "waiver",
          headline: "Disqualifying (6.28.a.(1)/(2)/(4)) — MedRead + Waiver Packet Needed",
          guidance: "Even with >24 months off medication, an IEP/504 after age 14 or comorbid/adverse history triggers MEPS disqualification under 6.28.a and requires full academic/clinical packet submission."
        };
      }
      return {
        status: "pass",
        headline: "Meets DoWI 6130.03 Standard (6.28.a) — Pre-Stage Proof for MedRead",
        guidance: "No Rx within 24 months, no IEP/504 after 14th birthday, and no adverse academic/work performance meets the accession standard. Submit pharmacy profile + transcripts up front so MEPS clears on 1st pass."
      };
    },
    docs: [
      "3-to-5 year complete pharmacy dispensing profile (all chains used) showing last fill date",
      "Official high school / college transcripts showing cumulative GPA and graduation progression",
      "Complete IEP / 504 Plan closeout or school registrar letter confirming whether accommodations existed after age 14",
      "Treating provider clinical notes documenting formal discontinuation of ADHD medication (not self-stopped)",
      "Applicant statement + employer/coach/teacher performance letter if waiver required"
    ]
  },
  {
    id: "asthma",
    name: "Asthma, Inhaler Use & Reactive Airway",
    category: "Lungs / Airway",
    citation: "6.10.e",
    smpgFlag: false,
    keywords: ["albuterol", "inhaler", "wheeze", "bronchospasm", "exercise", "breathing", "pulmonary", "pft"],
    summary: "Disqualifying if any history of asthma, reactive airway disease, exercise-induced bronchospasm, symptoms, or inhaler/steroid Rx after the 13th birthday.",
    questions: [
      { id: "after13", label: "Any symptoms (wheeze, dyspnea, exercise limitation) OR inhaler/beta-agonist/steroid prescription after the 13th birthday?", opts: ["No ( strictly before age 13 )", "Yes (after 13th birthday)"] },
      { id: "active", label: "Any rescue/controller inhaler use, urgent care visit, or symptoms within the past 36 months?", opts: ["No", "Yes"] }
    ],
    evaluate: function (a) {
      if (a.after13 === 0 && a.active === 0) {
        return {
          status: "pass",
          headline: "Meets Standard (6.10.e) — Childhood History Prior to 13th Birthday",
          guidance: "Childhood airway history strictly prior to the 13th birthday with zero prescriptions or symptoms after age 13 meets standard. Provide pharmacy log confirming zero post-13 inhaler Rx."
        };
      }
      return {
        status: "waiver",
        headline: "Disqualifying (6.10.e.(1)-(2)) — Post-Age-13 Airway / Rx History",
        guidance: "Any prescription (even a precautionary albuterol inhaler for bronchitis) or symptom after the 13th birthday is disqualifying at MEPS. Pre-order full Pre/Post-Bronchodilator Pulmonary Function Testing (PFT) now to avoid a 45-day BUMED hold."
      };
    },
    docs: [
      "Full Pulmonary Function Test (PFT / Spirometry) with Pre- and Post-Bronchodilator flow-volume loops + interpretation",
      "5-year pharmacy dispensing record showing all albuterol, corticosteroid, or Singulair/montelukast fills",
      "All primary care / pulmonology / urgent care notes referencing asthma or bronchitis since age 13",
      "Applicant athletic/physical activity statement detailing current running/PT tolerance without inhaler"
    ]
  },
  {
    id: "anxiety_depression",
    name: "Anxiety or Depressive Disorder",
    category: "Psych / ADHD",
    citation: "6.28.f / 6.28.q",
    smpgFlag: false,
    keywords: ["ssri", "zoloft", "lexapro", "prozac", "counseling", "therapy", "depression", "panic", "anxiety"],
    summary: "Disqualifying if outpatient care >12 cumulative months, symptoms/treatment within 36 months, recurrence, inpatient stay, or any suicidality.",
    questions: [
      { id: "tx36", label: "Any symptoms, counseling, or psychotropic Rx within the previous 36 months?", opts: ["No (>36 mos ago)", "Yes (within 36 mos)"] },
      { id: "cum12", label: "Did outpatient care/counseling exceed 12 cumulative months, recur, or involve inpatient/suicidality?", opts: ["No", "Yes"] }
    ],
    evaluate: function (a) {
      if (a.tx36 === 0 && a.cum12 === 0) {
        return {
          status: "pass",
          headline: "Meets Standard (6.28.f / 6.28.q / 6.28.w) — Verify >36-Month Clean Window",
          guidance: "Single resolved episode >36 months ago with <=12 cumulative months outpatient care, zero inpatient/suicidality, and >36 months off psychotropic Rx (6.28.w) meets standard with complete clinical/Rx proof."
        };
      }
      return {
        status: "waiver",
          headline: "Disqualifying (6.28.f / 6.28.q) — BUMED Behavioral Health Waiver Required",
          guidance: "Treatment/symptoms inside 36 months, >12 months cumulative care, recurrence, or hospitalization requires BUMED waiver review and likely a MEPS psychiatric consult."
      };
    },
    docs: [
      "Complete behavioral health / counseling intake, progress, and formal discharge notes",
      "5-year pharmacy dispensing history confirming exact last fill date of any SSRI/SNRI/psychotropic medication (6.28.w)",
      "Hospital / ED discharge summaries if any crisis evaluation ever occurred",
      "Current school/employer stability references and personal resilience statement"
    ]
  },
  {
    id: "adjustment",
    name: "Single Adjustment Disorder / Grief Counseling",
    category: "Psych / ADHD",
    citation: "6.28.g",
    smpgFlag: false,
    keywords: ["grief", "divorce", "counseling", "therapist", "adjustment", "situational"],
    summary: "Single adjustment disorder is disqualifying only if treated/symptomatic within previous 6 months, or if chronic (>6 mos duration) or recurrent.",
    questions: [
      { id: "recent6", label: "Any treatment or symptoms within the past 6 months?", opts: ["No (>6 mos resolved)", "Yes (within 6 mos)"] },
      { id: "chronic", label: "Did the episode last >6 months, recur, or include psychotropic Rx within 36 months (6.28.w)?", opts: ["No (brief, single, no Rx)", "Yes"] }
    ],
    evaluate: function (a) {
      if (a.recent6 === 1 && a.chronic === 0) {
        return {
          status: "wait",
          headline: "Temporary Wait Window (6.28.g) — Must Clear 6 Months Post-Treatment",
          guidance: "Single brief adjustment disorder without medication clears once 6 full months have elapsed since last symptom/session. Hold MEPS submission until the 6-month mark passes."
        };
      }
      if (a.chronic === 1) {
        return {
          status: "waiver",
          headline: "Disqualifying (6.28.g / 6.28.w) — Chronic, Recurrent, or Medicated",
          guidance: "Episodes lasting >6 months, multiple episodes, or psychotropic Rx within 36 months require full MedRead clinical records and BUMED waiver review."
        };
      }
      return {
        status: "pass",
        headline: "Meets Standard (6.28.g) — Resolved Single Situational Episode",
        guidance: "Single brief (<6 mo) situational/bereavement counseling resolved >6 months ago without medication meets DoWI 6130.03."
      };
    },
    docs: [
      "All counseling/therapist session notes clearly stating diagnosis (Adjustment Disorder), trigger, start date, and final session date",
      "3-year pharmacy record verifying no psychotropic prescriptions were dispensed"
    ]
  }
];
