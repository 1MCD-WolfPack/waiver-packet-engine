// Extended Authoritative Modules — Appends to window.WAIVER_CONDITIONS
// Grounded in DoWI 6130.03, Vol. 1 (Change 7, Eff. 19 Oct 2026) & USMEPCOM Oct 2026 SMPG (Update 4)

(function () {
  const extra = [
    {
      id: "selfharm_suicide",
      name: "Self-Harm Scarring or Past Suicidal Ideation",
      category: "Psych / ADHD",
      citation: "6.28.m / 6.28.n",
      smpgFlag: false,
      keywords: ["scar", "cutting", "scratch", "ideation", "attempt", "self-harm", "6.28.n"],
      summary: "Disqualifying if any self-harm is endorsed, documented, or clinically suspected by scarring (6.28.n), any attempt/plan ever, or ideation within 12 months (6.28.m).",
      questions: [
        { id: "attempt", label: "Any suicide attempt, gesture, plan (ever), or ideation in the past 12 months?", opts: ["No", "Yes"] },
        { id: "scars", label: "Any history of self-harm or linear/clustered scars that could raise clinical suspicion on physical exam?", opts: ["No", "Yes"] }
      ],
      evaluate: function (a) {
        if (a.attempt === 1 || a.scars === 1) {
          return {
            status: "waiver",
            headline: "Disqualifying (6.28.m / 6.28.n) — Mandatory BUMED Waiver & Psych Eval",
            guidance: "Undisclosed scars caught on the MEPS physical floor cause immediate floor disqualifications. Disclose up front, photograph/document maturity of scars, and prepare full behavioral health packet + MEPS psych consult."
          };
        }
        return {
          status: "pass",
          headline: "No 6.28.m / 6.28.n Trigger Identified",
          guidance: "Verify accidental/surgical scars have matching medical records if they resemble linear marks."
        };
      },
      docs: [
        "All historical counseling, hospital, or pediatrician records addressing the event or absence of treatment",
        "5-year pharmacy dispensing record verifying absence of psychotropic medications",
        "Signed applicant statement detailing exact age, context, coping maturity, and zero recurrence",
        "Clear clinical photo / provider skin exam note if scar was accidental (e.g., cat scratch, shop injury)"
      ]
    },
    {
      id: "shoulder",
      name: "Shoulder Dislocation, Subluxation or Labrum Repair",
      category: "Ortho / Spine",
      citation: "6.19.b",
      smpgFlag: false,
      keywords: ["shoulder", "dislocation", "subluxation", "labrum", "bankart", "slap", "instability"],
      summary: "Any history of shoulder dislocation, subluxation, or instability (surgical or non-surgical) is disqualifying under 6.19.b.",
      questions: [
        { id: "hx", label: "Any history of shoulder dislocation, subluxation, or labral instability?", opts: ["No", "Yes"] },
        { id: "recent", label: "Was surgery or the unstable episode within the last 6-12 months, or is range-of-motion limited?", opts: ["No (>12 mos, full ROM/pull-ups)", "Yes (<12 mos or residual symptoms)"] }
      ],
      evaluate: function (a) {
        if (a.hx === 0) {
          return { status: "pass", headline: "Meets Standard — No Instability History", guidance: "Minor resolved muscle strains with full painless ROM do not trigger 6.19.b." };
        }
        if (a.recent === 1) {
          return {
            status: "wait",
            headline: "Disqualifying (6.19.b) — Recovery Incomplete for Waiver Submission",
            guidance: "Shoulder instability is disqualifying; BUMED waiver approval typically requires >=6-12 months post-op/event, formal PT discharge, and full strength (pull-ups/push-ups)."
          };
        }
        return {
          status: "waiver",
          headline: "Disqualifying (6.19.b) — Strong BUMED Waiver Candidate With Operative/PT Proof",
          guidance: "Any shoulder dislocation/instability triggers 6.19.b at MEPS even after surgery, but >12 months asymptomatic with full ROM and IST/PFT capability is routinely considered for BUMED waiver."
        };
      },
      docs: [
        "Operative report (if surgically repaired) and diagnostic MRI / X-ray radiology reports",
        "Orthopedic surgeon final clearance note documenting full, symmetric, pain-free ROM and stability tests",
        "Physical therapy discharge summary",
        "Current IST/PFT pull-up / push-up capability statement"
      ]
    },
    {
      id: "knee_acl",
      name: "ACL / PCL Reconstruction or Meniscus Surgery",
      category: "Ortho / Spine",
      citation: "6.18.d",
      smpgFlag: false,
      keywords: ["acl", "pcl", "meniscus", "knee", "arthroscopy", "ligament"],
      summary: "Disqualifying if un-repaired ACL tear, ACL reconstruction within 12 months, meniscus repair within 6 months, or partial meniscectomy within 3 months.",
      questions: [
        { id: "type", label: "Select knee ligament / meniscus status:", opts: ["ACL recon >12 mos ago (or meniscus >6 mos), asymptomatic", "Surgery inside wait window (ACL <12m, Meniscus repair <6m, Meniscectomy <3m)", "Unrepaired ACL tear or current instability/locking"] }
      ],
      evaluate: function (a) {
        if (a.type === 1) {
          return {
            status: "wait",
            headline: "Temporary Post-Op Wait Window (6.18.d)",
            guidance: "Wait until exact post-op threshold passes (12 mos ACL, 6 mos meniscal repair, 3 mos partial meniscectomy) before submitting MedRead."
          };
        }
        if (a.type === 2) {
          return {
            status: "waiver",
            headline: "Disqualifying (6.18.d) — Unrepaired Tear or Symptomatic Knee",
            guidance: "Unrepaired ACL or active instability requires orthopedic evaluation and BUMED waiver review."
          };
        }
        return {
          status: "pass",
          headline: "Meets Timeframe (6.18.d) — Submit Operative & Clearance Packet",
          guidance: "Post-op window satisfied with full return to running/pivoting. Pre-stage the operative report and final ortho release for MedRead."
        };
      },
      docs: [
        "Complete surgical operative report (exact procedure date and graft/meniscus details)",
        "Post-op orthopedic follow-up note showing negative Lachman/McMurray, full ROM, and full-duty release",
        "Physical therapy discharge notes"
      ]
    },
    {
      id: "hardware_fx",
      name: "Fractures & Retained Orthopedic Hardware",
      category: "Ortho / Spine",
      citation: "6.19.e / 6.16.f.(3)",
      smpgFlag: false,
      keywords: ["plate", "screw", "pin", "rod", "fracture", "broken", " collarbone", "clavicle", "ankle", "wrist"],
      summary: "Asymptomatic retained hardware is permitted (6.19.e); disqualifying if non-union, symptomatic/rubbing under gear, or vertebral fracture within 12 months / >25% height loss.",
      questions: [
        { id: "symp", label: "Is fracture fully healed on X-ray with zero pain under pack/boots, and >12 mos if spinal?", opts: ["Yes — fully healed, asymptomatic", "No — pain with gear, non-union, or recent spinal fx (<12 mos)"] }
      ],
      evaluate: function (a) {
        if (a.symp === 1) {
          return {
            status: "waiver",
            headline: "Disqualifying (6.19.e / 6.16.f) — Symptomatic Hardware or Unhealed Fracture",
            guidance: "Hardware palpable/painful under rucksack or boots, incomplete union, or recent spinal fracture triggers disqualification."
          };
        }
        return {
          status: "pass",
          headline: "Meets Standard (6.19.e) — Asymptomatic Retained Hardware Allowed",
          guidance: "Retained plates/screws/pins are NOT disqualifying when fracture is completely united, ROM is normal, and hardware causes zero pain. Bring final X-ray + operative note to MedRead."
        };
      },
      docs: [
        "Surgical operative report (if ORIF hardware was placed)",
        "Final healing X-ray radiology report explicitly stating 'complete bony union / healed fracture'",
        "Orthopedic release to unrestricted physical activity"
      ]
    },
    {
      id: "spine_scoliosis",
      name: "Back Pain, Herniated Disc or Scoliosis",
      category: "Ortho / Spine",
      citation: "6.16.b / 6.16.c.(4)",
      smpgFlag: false,
      keywords: ["back", "spine", "scoliosis", "cobb", "disc", "sciatica", "chiropractor"],
      summary: "Disqualifying if Cobb angle >30 deg (lumbar/thoracic), kyphosis >50 deg, or back pain requiring >6 weeks treatment or limiting activity within 24 months.",
      questions: [
        { id: "curve", label: "Any scoliosis >30 deg Cobb angle, herniated disc, or spine surgery?", opts: ["No", "Yes"] },
        { id: "pain24", label: "Any back pain treated >6 weeks (incl. chiropractic/PT) or limiting daily activity in last 24 months?", opts: ["No", "Yes"] }
      ],
      evaluate: function (a) {
        if (a.curve === 1 || a.pain24 === 1) {
          return {
            status: "waiver",
            headline: "Disqualifying (6.16.b / 6.16.c) — Spine / Back Threshold Exceeded",
            guidance: "Chiropractic or PT visits inside 24 months visible in GENESIS often trigger 6.16.b. Gather standing Cobb-angle X-rays and clinical notes."
          };
        }
        return {
          status: "pass",
          headline: "Meets Spine Standard (6.16)",
          guidance: "Mild scoliosis <=30 degrees with zero functional limitation and no recent back treatment meets accession criteria."
        };
      },
      docs: [
        "Standing PA spine X-ray radiology report stating exact Cobb angle in degrees",
        "All physical therapy, chiropractic, or primary care visit notes from the past 3 years"
      ]
    },
    {
      id: "skin_eczema",
      name: "Eczema (Atopic Dermatitis), Psoriasis or Accutane",
      category: "Skin / Allergy",
      citation: "6.21.d / 6.21.o / 6.21.a",
      smpgFlag: false,
      keywords: ["eczema", "dermatitis", "triamcinolone", "steroid cream", "psoriasis", "accutane", "isotretinoin"],
      summary: "Eczema disqualifying if prescription treatment (beyond OTC) within 36 months or active lesions (6.21.d); Psoriasis disqualifying (6.21.o); Isotretinoin requires 4 weeks post-therapy (6.21.a).",
      questions: [
        { id: "cond", label: "Select skin history:", opts: ["Childhood eczema only — zero Rx creams in 36 mos & clear skin", "Prescription steroid/topical Rx filled within 36 mos, active eczema, or Psoriasis", "Isotretinoin (Accutane) completed <4 weeks ago"] }
      ],
      evaluate: function (a) {
        if (a.cond === 2) {
          return {
            status: "wait",
            headline: "4-Week Post-Isotretinoin Wait Window (6.21.a)",
            guidance: "Wait until 4 full weeks after final isotretinoin dose and normal follow-up labs/skin exam."
          };
        }
        if (a.cond === 1) {
          return {
            status: "waiver",
            headline: "Disqualifying (6.21.d / 6.21.o) — Rx Topical Within 36 Mos or Psoriasis",
            guidance: "GENESIS catches routine prescription steroid creams (e.g., triamcinolone 0.1%) filled within 36 months—confirm whether Rx was actually for contact dermatitis (poison ivy) vs atopic dermatitis!"
          };
        }
        return {
          status: "pass",
          headline: "Meets Skin Standard (6.21.d)",
          guidance: "Resolved eczema with zero non-OTC prescriptions in 36 months and clear skin exam meets standard."
        };
      },
      docs: [
        "3-year pharmacy record verifying whether any prescription topical steroids/immunomodulators were filled",
        "Dermatology / PCP clinical note clarifying exact diagnosis (e.g., acute contact dermatitis vs chronic eczema) and current clear skin exam"
      ]
    },
    {
      id: "allergy_anaphylaxis",
      name: "Food / Nut / Shellfish or Venom Anaphylaxis & EpiPen",
      category: "Skin / Allergy",
      citation: "6.23.f / 6.23.a",
      smpgFlag: false,
      keywords: ["epipen", "epinephrine", "peanut", "tree nut", "shellfish", "bee", "wasp", "allergy", "anaphylaxis"],
      summary: "Systemic allergic reaction / anaphylaxis or active EpiPen requirement is disqualifying; stinging insect allergy clears after 3 years of maintenance venom immunotherapy (6.23.f).",
      questions: [
        { id: "epi", label: "Any systemic reaction (throat/breathing/hives) or EpiPen prescribed in recent years?", opts: ["No (mild seasonal/local only)", "Yes — food/nut/shellfish or un-immunized venom reaction / EpiPen Rx"] }
      ],
      evaluate: function (a) {
        if (a.epi === 1) {
          return {
            status: "waiver",
            headline: "Disqualifying (6.23) — Requires Oral Food Challenge / Allergist Testing for Waiver",
            guidance: "Childhood EpiPen prescriptions left active on pharmacy profiles trigger immediate MedRead holds. A board-certified allergist IgE + supervised Oral Food Challenge (passing normal serving) is the gold-standard BUMED waiver key."
          };
        }
        return {
          status: "pass",
          headline: "Meets Standard — Local / Seasonal Reaction Only",
          guidance: "Large local swelling or seasonal rhinitis controlled with standard OTC antihistamines meets accession criteria."
        };
      },
      docs: [
        "Board-certified Allergist evaluation with current skin-prick and serum specific IgE panel",
        "Supervised Oral Food Challenge (OFC) clinic note showing zero reaction (if outgrown food allergy)",
        "3-year venom immunotherapy maintenance log (if stinging insect allergy under 6.23.f)"
      ]
    },
    {
      id: "vision_lasik",
      name: "Vision, Astigmatism & Corneal Surgery (LASIK / PRK)",
      category: "Eyes / ENT",
      citation: "6.4.d / 6.3.g.(3)",
      smpgFlag: true,
      keywords: ["lasik", "prk", "glasses", "contacts", "astigmatism", "diopter", "keratoconus", "vision"],
      summary: "Disqualifying if refractive error exceeds +/-8.00D spherical equivalent, astigmatism >3.00D (6.4.d), keratoconus (6.3.c.(6)), or undocumented stability after corneal surgery within 36 mos (6.3.g.(3) — Oct 2026 SMPG Update 4).",
      questions: [
        { id: "rx", label: "Does eyeglass Rx exceed +/-8.00 spherical equivalent, >3.00 astigmatism, or keratoconus?", opts: ["No", "Yes"] },
        { id: "surg", label: "Any LASIK/PRK corneal surgery within the last 6 months or unstable refraction?", opts: ["No (none, or >6 mos stable)", "Yes (<6 mos post-op or fluctuating vision)"] }
      ],
      evaluate: function (a) {
        if (a.surg === 1) {
          return {
            status: "wait",
            headline: "Post-Refractive Stability Window (6.3.g.(3) — Oct 2026 SMPG Update 4)",
            guidance: "Per DoWI 6130.03 6.3.g.(3) and USMEPCOM Oct 2026 SMPG Update 4, refractive procedures require documented post-op stability and zero visual side effects."
          };
        }
        if (a.rx === 1) {
          return {
            status: "waiver",
            headline: "Disqualifying (6.4.d / 6.3.c) — High Refractive Error or Corneal Pathology",
            guidance: "High diopters (> +/-8.00D or >3.00D cylinder) require dilated fundus exam / corneal topography for BUMED waiver consideration."
          };
        }
        return {
          status: "pass",
          headline: "Meets Vision Standard (6.4.d / 6.3.g.(3))",
          guidance: "If applicant had LASIK/PRK within 36 months, pre-stage pre-op + two stable post-op refractions per Oct 2026 SMPG Update 4."
        };
      },
      docs: [
        "Pre-operative refraction and laser operative report (if LASIK/PRK/SMILE within 36 months)",
        "Post-operative manifest refractions demonstrating stability and slit-lamp exam clearance",
        "Corneal topography / Pentacam + dilated retinal exam if Rx is near +/-8.00D or >3.00D cylinder"
      ]
    },
    {
      id: "ears_hearing",
      name: "Eardrum Perforation, Ear Tubes & Hearing Thresholds",
      category: "Eyes / ENT",
      citation: "6.5.g / 6.6.b",
      smpgFlag: false,
      keywords: ["ear", "tympanic", "perforation", "tubes", "hearing", "audiogram"],
      summary: "Disqualifying if current tympanic membrane perforation, repair within 6 months (6.5.g), or pure-tone thresholds >25dB avg (500-2000Hz), >35dB at 3000Hz, or >45dB at 4000Hz (6.6.b).",
      questions: [
        { id: "tm", label: "Any open eardrum perforation, ear surgery within 6 months, or failed audiogram?", opts: ["No (intact drum >6 mos, normal hearing)", "Yes"] }
      ],
      evaluate: function (a) {
        if (a.tm === 1) {
          return {
            status: "waiver",
            headline: "Disqualifying (6.5.g / 6.6.b) — ENT / Audiology Documentation Required",
            guidance: "Tympanoplasty within 6 months is a wait window; open perforations or elevated audiogram thresholds require ENT / audiology evaluation."
          };
        }
        return {
          status: "pass",
          headline: "Meets Ear & Hearing Standard (6.5 / 6.6)",
          guidance: "Childhood PE tubes that extruded cleanly with intact tympanic membranes meet standard. Remind applicant: NO earbuds/loud noise 24 hrs before MEPS!"
        };
      },
      docs: [
        "ENT otoscopic note confirming intact, mobile tympanic membranes (if prior perforation/surgery)",
        "Diagnostic pure-tone audiogram with speech discrimination (if hearing loss suspected)"
      ]
    },
    {
      id: "cardio_bp",
      name: "Elevated Blood Pressure, Fast Heart Rate or Syncope",
      category: "Cardio / GI / Endo",
      citation: "6.24.o.(1) / 6.11.r / 6.11.t",
      smpgFlag: false,
      keywords: ["blood pressure", "hypertension", "tachycardia", "pulse", "fainting", "syncope", "murmur"],
      summary: "Disqualifying if BP >130/85 controlled on meds or persistent >140/90, resting HR >100 bpm x3 (6.11.r), or recurrent syncope within 24 months (6.11.t).",
      questions: [
        { id: "flag", label: "Any BP medication, repeated BP >=140/90, resting HR >100 bpm, or fainting in last 24 mos?", opts: ["No", "Yes"] }
      ],
      evaluate: function (a) {
        if (a.flag === 1) {
          return {
            status: "waiver",
            headline: "Cardiovascular Flag (6.11 / 6.24.o) — Prevent MEPS 'White Coat' DQ",
            guidance: "Energy drinks/nicotine before MEPS routinely push applicants over 140/90 or 100 bpm. Have PCP complete a 3-day seated manual BP/pulse series + 12-lead ECG if persistent."
          };
        }
        return {
          status: "pass",
          headline: "Meets Cardiovascular Standard — Enforce Zero Caffeine/Nicotine Pre-MEPS",
          guidance: "Brief applicant: zero Monster/Celcius/pre-workout or Zyn/vape for 24-48 hours prior to MEPS physical."
        };
      },
      docs: [
        "3 consecutive days of manual seated blood pressure & pulse checks signed by clinic nurse/MD",
        "12-lead ECG and echocardiogram report (if murmur, tachycardia, or syncope history)"
      ]
    },
    {
      id: "renal_gi_endo",
      name: "Kidney Stones, GERD/IBS, Thyroid or Prediabetes",
      category: "Cardio / GI / Endo",
      citation: "6.15.t / 6.12 / 6.24.k / 6.24.b",
      smpgFlag: true,
      keywords: ["kidney stone", "gerd", "reflux", "ibs", "thyroid", "hypothyroid", "a1c", "prediabetes"],
      summary: "Disqualifying if kidney stone >=3mm, multiple stones, or symptomatic in 12 mos (6.15.t; see Oct 2026 SMPG 6.15.k/q); IBS symptomatic in 24 mos (6.12.c); Hypothyroid unless normal TSH in 12 mos (6.24.k); unresolved prediabetes in 24 mos (6.24.b.(2)).",
      questions: [
        { id: "issue", label: "Select active renal / GI / endocrine flag:", opts: ["Resolved (>12m stone-free on CT, normal TSH in 12m, or normal A1c)", "Current stone >=3mm, stone in <12m, IBS symptoms <24m, or abnormal TSH/A1c"] }
      ],
      evaluate: function (a) {
        if (a.issue === 1) {
          return {
            status: "waiver",
            headline: "Disqualifying (6.15 / 6.12 / 6.24) — Current Lab or Imaging Clearance Needed",
            guidance: "Obtain non-contrast renal CT/ultrasound (proving 0 retained stones), current TSH (<12 mos), or repeat fasting glucose / HbA1c before MEPS submission."
          };
        }
        return {
          status: "pass",
          headline: "Meets Standard With Lab / Imaging Proof Attached",
          guidance: "Attach the normal TSH lab (<12 mos), normal HbA1c, or stone-free CT report to the MedRead packet so MEPS clears immediately."
        };
      },
      docs: [
        "Non-contrast renal/bladder CT or ultrasound report confirming zero retained stones (for urolithiasis)",
        "Lab report within past 12 months showing normal TSH (thyroid) or HbA1c <5.7% / fasting glucose (prediabetes)",
        "GI clinic / endoscopy notes if GERD surgery or chronic GI diagnosis appears in GENESIS"
      ]
    }
  ];

  window.WAIVER_CONDITIONS = (window.WAIVER_CONDITIONS || []).concat(extra);
})();
