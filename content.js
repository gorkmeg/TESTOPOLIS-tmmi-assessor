/* =====================================================================
   KumbaraPay TMMi Assessor — CONTENT FILE
   ---------------------------------------------------------------------
   Everything the learner reads lives here. The engine (index.html)
   only renders it. Edit this file to change the case, evidence, tasks,
   feedback, misconceptions and the pre/post-test.

   IMPORTANT (course rule): the TMMi mapping, the evidence, the expert
   answers and the misconceptions must be the TEAM'S OWN WORK.
   Treat every text below as a DRAFT: check it against the TMMi v2.0
   framework document, rewrite it in your own words, fill in the page
   numbers (field "page"), and declare AI use on the declaration form.
   ===================================================================== */

window.CONTENT = {

  meta: {
    title: "KumbaraPay assessor",
    company: "Kumbara Teknoloji",
    product: "KumbaraPay",
    minutes: "35–45"
  },

  /* ---------------- Case ---------------- */
  case: {
    facts: [
      ["120", "employees, mobile wallet and bill payment"],
      ["410,000", "active app users"],
      ["4", "Scrum squads, 2-week sprints"],
      ["5 + 1", "testers plus a QA lead"]
    ],
    incident: "Release 3.2 (Sprint 17). When the partner bank's API answered after more than 8 seconds, the app timed out and retried the bill payment without an idempotency key. 2,340 customers paid the same bill twice. ₺1.9 million was refunded over four days, and the partner bank now asks for evidence of a managed test process.",
    request: "CEO Aylin Koç: \"TMMi Level 2 in nine months, before the bank's audit.\" First step: an informal assessment of Level 2 during release 3.3, which is you.",
    role: "You are the external assessor. For each goal, open the evidence binder, cite the documents that matter, stamp a rating (N, P, L or F) and choose the reasoning that justifies it. You rate what is done, not what is written or said."
  },

  /* ---------------- People (for the case profile) ---------------- */
  people: [
    ["Aylin Koç", "CEO"],
    ["Can Demir", "CTO"],
    ["Selin Aksoy", "Product owner, payments"],
    ["Elif Yıldız", "QA lead"],
    ["Burak Şen", "Development lead"],
    ["Deniz Arslan", "DevOps engineer"]
  ],

  /* ---------------- Evidence binder (MR5: at least 6) ----------------
     body items: "text" = paragraph, {quote:"..", by:".."} = quoted words,
     {table:[[header..],[row..],..]} = table, {note:".."} = small note,
     {list:[".."]} = bullet list                                          */
  evidence: [
    { id: "E1", kind: "Document", title: "Test policy v1.0",
      body: [
        "Confluence page · approved by Aylin Koç (CEO) on 14 March 2025.",
        { list: [
          "Purpose: testing at Kumbara protects our customers' money and our reputation.",
          "Objective: zero critical defects in production.",
          "Responsibility: testing is the responsibility of the QA team.",
          "Test effectiveness will be monitored regularly.",
          "This policy is reviewed every year."
        ]},
        { note: "Page analytics, last 90 days: 4 views, all from QA team members. No review date has been recorded since approval." }
      ]},

    { id: "E2", kind: "Document", title: "Test strategy, draft v0.4",
      body: [
        "Author: Elif Yıldız · last edited 11 months ago · status: draft.",
        { table: [
          ["Test level", "Who", "When"],
          ["Unit", "Developers", "Every commit"],
          ["API (automated)", "Developers + QA", "Every pull request"],
          ["End-to-end (manual)", "QA", "Last 3 days of a release"]
        ]},
        "Entry and exit criteria are written for end-to-end only: \"Exit: all critical defects closed; regression at least 95% executed.\"",
        "Section 4, Product risks: \"TBD\"."
      ]},

    { id: "E3", kind: "Document", title: "Release 3.3 test plan v0.2",
      body: [
        "Scope: bill payment v2, card top-up, push notifications.",
        "Approach: \"Same as release 3.2.\"",
        "Product risks: (1) card top-up limits, (2) delayed push notifications, (3) Android 15 layout, (4) currency display. Payment retries and bank timeouts are not listed.",
        "Estimates: \"Effort: TBD, same as last release.\"",
        "Schedule: regression in the last three days of Sprint 21.",
        { table: [
          ["Approval", "Name", "Signed"],
          ["Prepared and approved by", "Elif Yıldız, QA lead", "2 Sep"],
          ["Product owner", "", ""],
          ["Development lead", "", ""]
        ]}
      ]},

    { id: "E4", kind: "Email", title: "Re: Test plan 3.3 approval",
      body: [
        { quote: "I saw the plan in #release-3-3. Consider it approved, let's not slow the team down.", by: "Can Demir, CTO · 3 Sep, 09:12" },
        { quote: "Haven't had time to read it yet. Elif knows best what to test.", by: "Selin Aksoy, product owner · 3 Sep, 10:40" },
        { note: "No reply from the development lead. No review meeting appears in any calendar." }
      ]},

    { id: "E5", kind: "Interview", title: "Interview notes: Elif Yıldız, QA lead",
      body: [
        { quote: "Test work isn't in sprint planning. Story points are for development tasks; we fit testing in around them.", by: "Elif" },
        { quote: "For estimates I go by feel. If it was ten days last time, it's ten days.", by: "Elif" },
        { quote: "Every Monday I post the progress report in the channel. People react with a thumbs-up.", by: "Elif" },
        { quote: "On 3.2 release day regression was at 64%. I wrote it in the report. The release went out anyway; I don't know who decided.", by: "Elif" },
        { quote: "Can asked me to handle TMMi as well. I work on it on Friday afternoons when I can.", by: "Elif" }
      ]},

    { id: "E6", kind: "Report", title: "Weekly test progress reports, release 3.2",
      body: [
        "Posted every Monday by the QA lead, Sprints 14–17.",
        { table: [
          ["Sprint", "Planned", "Run", "Passed", "Open critical", "Action taken"],
          ["14", "120", "112 (93%)", "104", "0", ""],
          ["15", "135", "110 (81%)", "98", "1", ""],
          ["16", "150", "108 (72%)", "95", "2", ""],
          ["17", "160", "102 (64%)", "90", "2", ""]
        ]},
        { note: "The \"Action taken\" column is empty in all four reports. Effort and schedule are not tracked." }
      ]},

    { id: "E7", kind: "Tool export", title: "Defect log extract, release 3.2",
      body: [
        { table: [
          ["ID", "Title", "Severity", "Status", "Retested"],
          ["DEF-398", "Top-up limit off by one", "High", "Closed", "Yes"],
          ["DEF-405", "Notification text cut off", "P2", "Closed", "No"],
          ["DEF-409", "Android 15 button overlap", "urgent", "Closed", "No"],
          ["DEF-412", "Bill paid twice after slow bank response", "Minor", "Closed: cannot reproduce", "No"],
          ["DEF-415", "Wrong currency symbol (EUR)", "Major", "Closed", "Yes"],
          ["DEF-418", "Session expires early", "critical", "Open", ""]
        ]},
        { note: "12 defects in release 3.2. Severity values in use: High, P2, urgent, Minor, Major, critical, blocker. There are no written severity definitions. 5 of 12 were closed without a retest. No triage meeting is recorded. DEF-412 was raised in staging in Sprint 15." }
      ]},

    { id: "E8", kind: "Test design", title: "Test cases for \"Pay bill\"",
      body: [
        "46 test cases in the test management tool.",
        { table: [
          ["Bill type", "Cases"],
          ["Electricity", "12"], ["Water", "10"], ["Natural gas", "10"], ["Mobile phone", "8"], ["Internet", "6"]
        ]},
        { list: [
          "43 cases follow the same pattern: valid subscriber → pay → success message.",
          "3 negative cases: invalid subscriber number.",
          "0 cases for slow responses, timeouts or retries.",
          "\"Design technique\" field: empty in 46 of 46.",
          "Linked to a user story: 30 of 46."
        ]}
      ]},

    { id: "E9", kind: "Ticket", title: "OPS-221 \"Need staging like prod\"",
      body: [
        "Created by Elif Yıldız five months ago · status: In progress.",
        { quote: "Please make staging closer to production.", by: "Ticket description, complete" },
        { quote: "Staging is shared with development; we deploy to it several times a day.", by: "Deniz Arslan, DevOps · comment" },
        { list: [
          "In staging, the bank API is a stub that always answers \"success\" in 200 ms.",
          "The staging database is a March copy of production, with real customer names and IBANs.",
          "No document lists what the test environment or test data must provide."
        ]}
      ]},

    { id: "E10", kind: "Memo", title: "CEO memo: TMMi programme",
      body: [
        { quote: "We will reach TMMi Level 2 for the bank partnership audit within nine months. Can will lead this; Elif will handle the details.", by: "Aylin Koç, CEO" },
        "Budget: \"within existing team budgets\".",
        { note: "The org chart has no test process owner role. No steering or status meeting is scheduled. Elif's job description is unchanged." }
      ]},

    { id: "E11", kind: "Metrics", title: "\"Quality numbers\" sheet",
      body: [
        "Kept by hand by the development lead and shown at the all-hands meeting as \"automation is growing\".",
        { table: [
          ["Sprint", "Automated API tests", "Production defects", "Pipeline time"],
          ["14", "310", "2", "18 min"],
          ["15", "345", "3", "21 min"],
          ["16", "390", "3", "26 min"],
          ["17", "420", "7", "31 min"]
        ]},
        { note: "No targets. The sheet is not linked to the test policy's objectives." }
      ]},

    { id: "E12", kind: "Interview", title: "Interview notes: Burak Şen, development lead",
      body: [
        { quote: "We talked about bank timeouts in refinement: what if the bank answers after eight seconds? We assumed QA would cover it.", by: "Burak" },
        { quote: "A test policy? I didn't know we had one.", by: "Burak" },
        { quote: "Flaky tests get skipped so the pipeline stays green. Nobody owns fixing them.", by: "Burak" }
      ]}
  ],

  /* ---------------- Rating scale ---------------- */
  scale: [
    { k: "N", name: "Not achieved", range: "0–15%" },
    { k: "P", name: "Partially achieved", range: ">15–50%" },
    { k: "L", name: "Largely achieved", range: ">50–85%" },
    { k: "F", name: "Fully achieved", range: ">85%" }
  ],

  /* ---------------- Misconceptions (MR7: at least 3) ---------------- */
  misconceptions: {
    M1: { name: "A document or tool proves the practice",
          fix: "A document shows that something exists, not that it is used. Look for records showing the practice is carried out: distribution, use, reviews, results." },
    M2: { name: "A claim, signature or visibility proves commitment",
          fix: "A statement or a lone signature is only a claim. Commitment means the people affected reviewed the plan and agreed to it, and you can see that in the evidence." },
    M3: { name: "Reporting a deviation is controlling it",
          fix: "Monitoring makes a deviation visible. Control means analysing it, deciding on a corrective action and following that action to closure." },
    M4: { name: "More tests means better testing",
          fix: "A count of test cases or automated tests says nothing about whether design techniques were used or whether testing meets its goals. Indicators must be linked to test goals and have targets." },
    M5: { name: "Rate by overall impression or a bad outcome",
          fix: "Rate each goal on its own evidence. A company with a serious incident can still do some practices well, and a practice can be done well while the outcome still fails." },
    M6: { name: "Average the goal ratings",
          fix: "A process area takes the rating of its weakest goal, and it is satisfied only at L or F. Averaging hides the gap that blocks the level." },
    M7: { name: "Agile teams are exempt from planning practices",
          fix: "TMMi applies in agile too. Estimates can be story points or hours, but test work has to be in them. Here it is explicitly left out." }
  },

  /* ---------------- Tasks (MR6: at least 6 decision points) ----------------
     type "goal": cite evidence → stamp rating → choose rationale
     key = evidence that must be cited, support = may be cited without penalty
     page = page number in the TMMi v2.0 framework document (TEAM TO FILL IN) */
  tasks: [
    { id: "T1", unit: "K1", type: "goal",
      pa: "2.1 Test Policy and Strategy", goal: "G1 Establish a test policy",
      means: "The organization has a test policy that follows from its business goals, is agreed with stakeholders and is known by the people who test.",
      practices: ["Define test goals from business needs", "Define the test policy", "Distribute the test policy to stakeholders"],
      page: "",
      key: ["E1", "E12"], support: ["E5", "E10"],
      rating: "P",
      options: [
        { t: "Fully achieved: the policy is written and approved by the CEO, so the goal is met.", m: "M1",
          fb: "Approval shows the policy was defined, not that it reached anyone. Four page views, all from QA, and a dev lead who didn't know it existed mean it was never distributed." },
        { t: "Partially achieved: the policy is defined and approved, but its objective is not linked to business goals and developers have never seen it, so distribution has not happened.", ok: true,
          fb: "Correct. One of three practices is done well (define the policy), test goals are weak (\"zero critical defects\" is a slogan with no business link), and distribution is missing." },
        { t: "Not achieved: the duplicate-charge incident shows the policy failed.", m: "M5",
          fb: "The incident is an outcome, not evidence about this goal. A policy exists and was approved, which is above \"not achieved\"." }
      ],
      why: "A test policy is the starting point of Level 2: it says why the organization tests. The evidence shows a defined and approved policy (E1) that nobody outside QA has read (E1 analytics, E12). Defining is done; aligning with business goals and distributing are not."
    },

    { id: "T2", unit: "K1", type: "goal",
      pa: "2.1 Test Policy and Strategy", goal: "G3 Establish test performance indicators",
      means: "Indicators that show whether testing meets its goals are defined, collected, analysed and reported.",
      practices: ["Define test performance indicators", "Deploy test performance indicators"],
      page: "",
      key: ["E1", "E11"], support: ["E6"],
      rating: "N",
      options: [
        { t: "Largely achieved: the team tracks automated test count every sprint, which is a performance indicator.", m: "M4",
          fb: "A test count rising from 310 to 420 while production defects go from 2 to 7 shows why activity counts are not performance indicators. Nothing here is linked to a test goal or has a target." },
        { t: "Not achieved: the policy only says effectiveness \"will be monitored\". No indicators are defined or linked to the test goals, and the metrics sheet has no targets.", ok: true,
          fb: "Correct. An intention in the policy plus an unlinked spreadsheet does not meet either practice." },
        { t: "Partially achieved: the policy says testing will be monitored, which is a first step towards indicators.", m: "M1",
          fb: "A sentence of intent is not an indicator. Nothing has been defined, collected or analysed against a goal." }
      ],
      why: "Performance indicators let the organization see whether testing achieves the policy's goals. E1 promises monitoring but defines nothing. E11 counts activity with no targets and no link to the policy, and the defect trend shows the count is misleading."
    },

    { id: "T3", unit: "K1", type: "goal",
      pa: "2.6 Implementation and Habit", goal: "G1 Governance of the test process",
      means: "The test process has an owner, management sponsorship with real budget and time, and status reviews, so that it is actually lived rather than only written.",
      practices: ["Assign responsibility for the test process", "Provide resources: people, time and budget", "Review status with higher-level management"],
      page: "",
      key: ["E10", "E5"], support: ["E4"],
      rating: "N",
      options: [
        { t: "Largely achieved: the CTO and CEO publicly support TMMi and want Level 2, so sponsorship exists.", m: "M2",
          fb: "Saying \"we want Level 2\" is a claim. Sponsorship shows up as an owner, a budget, time and status reviews, and the evidence has none of these." },
        { t: "Not achieved: there is no named process owner, no budget and no allocated time. The work sits on top of the QA lead's job, with no management review.", ok: true,
          fb: "Correct. \"Within existing budgets\" and \"Friday afternoons when I can\" are the signs of a process that has no governance." },
        { t: "Not applicable: governance only matters from Level 3 onwards.", m: null,
          fb: "In TMMi v2.0, 2.6 Implementation and Habit is a Level 2 process area. It asks whether the Level 2 process is owned, resourced and really followed." }
      ],
      why: "2.6 is new in TMMi v2.0 and replaces most generic practices: is the process really lived? The memo (E10) names a sponsor but gives no budget, role or reviews, and the QA lead does TMMi work in spare time (E5)."
    },

    { id: "T4", unit: "K2", type: "goal",
      pa: "2.2 Test Planning", goal: "G3 Establish test estimates",
      means: "The test work is broken down, and the effort and cost of testing are estimated and recorded, so that a plan can be made.",
      practices: ["Establish a top-level work breakdown structure", "Define the test lifecycle", "Determine estimates for test effort and cost"],
      page: "",
      key: ["E3", "E5"], support: ["E2"],
      rating: "N",
      options: [
        { t: "Partially achieved: an estimate is written in the plan, and \"same as last release\" is a reasonable estimate.", m: "M1",
          fb: "\"TBD, same as last release\" is a placeholder, not an estimate. There is no breakdown and no effort figure, and the QA lead confirms it is a guess." },
        { t: "Not achieved: there is no work breakdown and no effort estimate. Test tasks are not in sprint planning, and the plan's estimate is a TBD copied from the last release.", ok: true,
          fb: "Correct. None of the three practices shows any evidence." },
        { t: "Fully achieved: agile teams don't need test estimates because story points cover the work.", m: "M7",
          fb: "Story points would be fine as an estimate, but test work is explicitly left out of them (E5), so testing is not estimated at all." }
      ],
      why: "Without estimates the plan cannot be checked for realism, and the monitoring in 2.3 has nothing to compare effort against. E3 says TBD, and E5 confirms there is no breakdown and testing is outside sprint planning."
    },

    { id: "T5", unit: "K2", type: "goal",
      pa: "2.2 Test Planning", goal: "G5 Obtain commitment to the test plan",
      means: "The people who must carry out or support the plan review it, reconcile it with the available resources and commit to it.",
      practices: ["Organize test plan reviews", "Reconcile work and resource levels", "Obtain test plan commitments"],
      page: "",
      key: ["E3", "E4"], support: ["E5"],
      rating: "N",
      options: [
        { t: "Fully achieved: the CTO wrote that the plan counts as approved, and the plan carries a signature.", m: "M2",
          fb: "The only signature is the author's own. The CTO's email is a claim about approval, and the product owner says she has not read the plan." },
        { t: "Not achieved: only the author signed. The product owner has not read the plan, the dev lead's field is empty, and there was no review or resource reconciliation.", ok: true,
          fb: "Correct. Commitment has to come from the people affected, and here none of them reviewed or agreed to anything." },
        { t: "Largely achieved: most people saw the plan in the team channel.", m: "M2",
          fb: "Seeing a link in a channel is not reviewing or agreeing. Visibility is not commitment." }
      ],
      why: "Commitment turns a plan into an agreement. E3 shows only the author's signature, and E4 shows the CTO declaring approval while the product owner admits she hasn't read it. No review took place."
    },

    { id: "T6", unit: "K2", type: "goal",
      pa: "2.3 Test Monitoring and Control", goal: "G1 Monitor test progress against plan",
      means: "Actual progress, effort, schedule, commitments and risks are compared with the plan regularly, and the results are reviewed.",
      practices: ["Monitor test planning parameters: progress, effort, schedule", "Monitor commitments and test project risks", "Conduct test progress reviews"],
      page: "",
      key: ["E6", "E5"], support: ["E3"],
      rating: "L",
      options: [
        { t: "Not achieved: the company had a serious incident and has no estimates, so monitoring cannot be working.", m: "M5",
          fb: "Look at the evidence for this goal alone: weekly reports compare tests run with tests planned and show open critical defects. That is real monitoring." },
        { t: "Largely achieved: every sprint has a report comparing tests run with tests planned, plus open critical defects, posted weekly. Effort and schedule can't be tracked without estimates, and risks are not monitored.", ok: true,
          fb: "Correct. Progress monitoring works and is consistent, but part of what should be monitored is missing." },
        { t: "Fully achieved: a report is published every week, so monitoring is complete.", m: null,
          fb: "Regular reports are a strong sign, but effort, schedule and risks are not monitored, so it is not over 85%." }
      ],
      why: "This is the goal the company does best. E6 shows consistent weekly comparisons against the plan, and E5 confirms the reports are published. Effort and schedule tracking is impossible without estimates (T4), so the rating is L, not F."
    },

    { id: "T7", unit: "K2", type: "goal",
      pa: "2.3 Test Monitoring and Control", goal: "G3 Manage corrective actions to closure",
      means: "When progress or quality deviates from the plan, the issue is analysed, a corrective action is decided and it is tracked until closed.",
      practices: ["Analyze issues", "Take corrective action", "Manage corrective actions to closure"],
      page: "",
      key: ["E6", "E5"], support: ["E7"],
      rating: "N",
      options: [
        { t: "Largely achieved: the QA lead flagged 64% regression in the report, so the deviation was handled.", m: "M3",
          fb: "Flagging is monitoring (G1). Nobody analysed the 64%, decided what to do or recorded a decision, and the release just went out." },
        { t: "Not achieved: deviations are reported but never analysed or acted on. The \"Action taken\" column is empty in every sprint, and the release went out with no recorded decision.", ok: true,
          fb: "Correct. The trend went 93% → 81% → 72% → 64% with no action at any point." },
        { t: "Partially achieved: someone probably decided verbally to release, and that counts as an action.", m: "M2",
          fb: "An assumed, unrecorded decision is not evidence. If nobody can say who decided, no corrective action was managed." }
      ],
      why: "Monitoring without control is the classic Level 2 gap. E6 shows a falling execution trend with an empty action column, and E5 confirms the release went out with nobody knowing who decided. Compare this with T6: the same reports, but a different goal."
    },

    { id: "T8", unit: "K3", type: "goal",
      pa: "2.4 Test Design and Execution", goal: "G1 Perform test analysis and design using test design techniques",
      means: "Test conditions are identified and prioritized from the test basis, and test cases are derived with test design techniques and traced to requirements.",
      practices: ["Identify and prioritize test conditions", "Identify and prioritize test cases using design techniques", "Identify the specific test data needed", "Maintain traceability with requirements"],
      page: "",
      key: ["E8", "E12"], support: ["E3", "E9"],
      rating: "P",
      options: [
        { t: "Fully achieved: 46 test cases for one feature is very thorough.", m: "M4",
          fb: "43 of the 46 are the same happy path with a different bill type. Volume is not design: no technique was applied and the risky condition was never derived." },
        { t: "Partially achieved: test cases exist and 30 of 46 trace to stories, but no technique is used. They are mostly happy-path variants, so the timeout and retry condition the developers discussed never became a test condition.", ok: true,
          fb: "Correct. Some practices are partly done (cases, traceability), but test conditions and techniques are missing." },
        { t: "Not achieved: the duplicate-charge defect escaped, so test design failed.", m: "M5",
          fb: "Rate the practices, not the outcome. Test cases and partial traceability do exist, which puts this above N." }
      ],
      why: "A boundary-value or state-transition analysis of \"bank response time\" would have produced a test for slow answers and retries. E8 shows no technique and no timeout case, and E12 shows the condition was known in refinement but never became a test condition."
    },

    { id: "T9", unit: "K3", type: "goal",
      pa: "2.4 Test Design and Execution", goal: "G4 Manage test incidents to closure",
      means: "Incidents are logged, their disposition is decided by the right people, they are fixed and retested, and their status is tracked until closure.",
      practices: ["Decide the disposition of incidents (for example, in a triage board)", "Perform the appropriate action to fix the incident", "Track the status of incidents"],
      page: "",
      key: ["E7"], support: ["E5", "E12"],
      rating: "P",
      options: [
        { t: "Fully achieved: every defect is in the tracker with a status.", m: "M1",
          fb: "Having a tracker is not managing incidents. There are no severity definitions, no triage, and 5 of 12 incidents were closed without a retest." },
        { t: "Partially achieved: incidents are logged and tracked, but severity has no agreed definitions, 5 of 12 were closed without a retest, and DEF-412 was closed as \"cannot reproduce\" without any disposition review.", ok: true,
          fb: "Correct. Status tracking works. Disposition and fix-and-retest are weak, and DEF-412 is the incident that came back in production." },
        { t: "Not achieved: the tracker is messy, so none of it counts.", m: "M5",
          fb: "Messy is not absent. Logging and status tracking are clearly happening, so this is above N." }
      ],
      why: "DEF-412 described the production incident two sprints early. It was rated Minor and closed as \"cannot reproduce\", partly because the staging stub could never be slow (E9). Without severity rules or triage, nobody challenged that decision."
    },

    { id: "T10", unit: "K3", type: "goal",
      pa: "2.5 Test Environment", goal: "G1 Develop test environment requirements",
      means: "The needs of the test environment, including test data and stubs or simulators, are elicited, written down and analysed before it is built.",
      practices: ["Elicit test environment needs", "Develop the test environment requirements", "Analyze the test environment requirements"],
      page: "",
      key: ["E9"], support: ["E7", "E8"],
      rating: "N",
      options: [
        { t: "Partially achieved: there is a ticket asking for \"staging like prod\", which is a requirement.", m: "M1",
          fb: "One vague line is a wish, not a requirement. It says nothing about the bank stub, timeouts, data masking or isolation." },
        { t: "Not achieved: no environment needs were elicited or written. The ticket is one vague line, nobody specified that the bank stub must be able to simulate timeouts, and there are no test data rules.", ok: true,
          fb: "Correct. And because the stub always answers in 200 ms, the duplicate-charge defect could not be reproduced (DEF-412)." },
        { t: "Largely achieved: staging exists and the team uses it every day.", m: null,
          fb: "A working environment is about implementation (G2) and control (G3). G1 asks whether its requirements were written down first, and they were not." }
      ],
      why: "Requirements for the environment would have said: \"the bank stub must be able to answer slowly or time out\" and \"test data must not contain real customer data\". Neither exists (E9), which links this goal directly to the incident and to a legal risk."
    },

    { id: "T11", unit: "ALL", type: "rollup",
      pa: "From goals to a maturity level", goal: "Roll the ratings up",
      means: "Your co-assessor has rated the remaining goals. Use the full table to rate two process areas and decide whether Level 2 is reached.",
      page: "",
      table: [
        ["2.1 Test Policy and Strategy", [["G1", "P"], ["G2", "P"], ["G3", "N"]]],
        ["2.2 Test Planning", [["G1", "P"], ["G2", "L"], ["G3", "N"], ["G4", "L"], ["G5", "N"]]],
        ["2.3 Test Monitoring and Control", [["G1", "L"], ["G2", "P"], ["G3", "N"]]],
        ["2.4 Test Design and Execution", [["G1", "P"], ["G2", "L"], ["G3", "L"], ["G4", "P"]]],
        ["2.5 Test Environment", [["G1", "N"], ["G2", "P"], ["G3", "P"]]],
        ["2.6 Implementation and Habit", [["G1", "N"]]]
      ],
      ask: [
        { id: "pa23", label: "Rating of 2.3 Test Monitoring and Control", answer: "N" },
        { id: "pa24", label: "Rating of 2.4 Test Design and Execution", answer: "P" }
      ],
      level: { label: "Maturity level for Kumbara", options: ["Level 1: Level 2 not reached", "Level 2", "Level 2 with exceptions"], answer: 0 },
      options: [
        { t: "Take the average of the goal ratings: 2.3 comes out around P and 2.4 around L, so Level 2 is nearly reached.", m: "M6",
          fb: "Averaging hides the gaps. 2.3 has an N goal (corrective actions), so the area is N." },
        { t: "The weakest goal sets each area's rating. An area is satisfied only at L or F, and every Level 2 area must be satisfied, so Kumbara is at Level 1.", ok: true,
          fb: "Correct. No Level 2 area is satisfied. The improvement plan should start where the N goals are." },
        { t: "Level 2 is reached because the company does plan, monitor and test; it just needs to do these better.", m: "M5",
          fb: "The level follows from the rules, not an overall impression. All six areas are below L." }
      ],
      why: "Ratings roll up in three steps: practices → goal (judgment), goals → area (the weakest goal decides), areas → level (every area must be at L or F). 2.3 = N because of G3, and 2.4 = P because of G1 and G4. Kumbara is at Level 1: an informal assessment gives an indicative result, not an official rating."
    }
  ],

  /* ---------------- Pre-/post-test (MR8: at least 8, mapped to outcomes) ---------------- */
  outcomes: {
    LO1: "Explain the purpose of the Level 2 process areas and the goals of 2.1–2.6 in scope.",
    LO2: "Distinguish a claim or document from evidence that a practice is performed.",
    LO3: "Rate a TMMi goal N, P, L or F from a set of evidence and justify the rating.",
    LO4: "Derive process-area ratings and the maturity level with the weakest-goal rule.",
    LO5: "Distinguish monitoring from control, and test volume from test design quality."
  },

  test: [
    { lo: "LO1", q: "Which Level 2 process area is new in TMMi v2.0 and asks whether the test process is really owned, resourced and followed?",
      a: ["2.1 Test Policy and Strategy", "2.3 Test Monitoring and Control", "2.6 Implementation and Habit", "3.1 Test Organization"], k: 2,
      ex: "2.6 Implementation and Habit replaces most generic practices of older versions." },
    { lo: "LO1", q: "A team compares tests run with tests planned every week and publishes the result. Which goal does this evidence mainly support?",
      a: ["2.2 G5 Obtain commitment to the test plan", "2.3 G1 Monitor test progress against plan", "2.3 G3 Manage corrective actions to closure", "2.4 G3 Perform test execution"], k: 1,
      ex: "Comparing actual progress with the plan is monitoring (2.3 G1). Acting on a deviation would be G3." },
    { lo: "LO2", q: "A manager says \"all test plans are approved\". The plan you sampled carries only its author's signature. What is the best conclusion?",
      a: ["Commitment is achieved, because a manager confirmed it", "The claim is not corroborated, so this evidence does not show commitment", "The goal is not applicable to small teams", "Commitment is largely achieved, because one signature exists"], k: 1,
      ex: "A statement is only a claim until artifacts corroborate it. The author signing their own plan is not stakeholder commitment." },
    { lo: "LO2", q: "Which is the strongest evidence that a test policy has been distributed?",
      a: ["The CEO approved it", "It is stored on the company wiki", "Developers and product owners can explain it, and test plans refer to it", "It was written using a standard template"], k: 2,
      ex: "Distribution is shown by use: people know it and the work refers to it. Approval and storage only show that it exists." },
    { lo: "LO3", q: "In a sample, 9 of 40 user stories have test cases derived with a design technique. How would you rate this practice?",
      a: ["N: Not achieved", "P: Partially achieved", "L: Largely achieved", "F: Fully achieved"], k: 1,
      ex: "9 of 40 is 22.5%, which falls in the >15–50% band, so P." },
    { lo: "LO3", q: "17 of 18 sampled test progress reports use the agreed template. How would you rate this practice?",
      a: ["N: Not achieved", "P: Partially achieved", "L: Largely achieved", "F: Fully achieved"], k: 3,
      ex: "17 of 18 is about 94%, over 85%, so F." },
    { lo: "LO4", q: "A process area's goals are rated F, L, L and P. What is the area's rating, and is it satisfied?",
      a: ["L, satisfied", "L, not satisfied", "P, not satisfied", "F, satisfied"], k: 2,
      ex: "The weakest goal decides: P. An area is satisfied only at L or F." },
    { lo: "LO4", q: "Five Level 2 process areas are rated F and 2.5 Test Environment is rated P. What is the result?",
      a: ["Level 2 is reached", "Level 2 with exceptions", "Level 2 is not reached; the organization is at Level 1", "Level 3 can be assessed instead"], k: 2,
      ex: "Every Level 2 area must be L or F. One P keeps the organization at Level 1." },
    { lo: "LO5", q: "The progress report shows regression at 64% on release day. The QA lead flagged it, the release went out, and no decision was recorded. Which goal is weakest?",
      a: ["2.3 G1 Monitor test progress against plan", "2.3 G3 Manage corrective actions to closure", "2.2 G3 Establish test estimates", "2.1 G1 Establish a test policy"], k: 1,
      ex: "The deviation was seen (monitoring worked) but never analysed or acted on (control failed)." },
    { lo: "LO5", q: "Automated tests grew from 310 to 420 while production defects rose from 2 to 7. What does this mainly show?",
      a: ["Test design is improving", "A test count is not a performance indicator unless it is linked to test goals and targets", "2.1 G3 is fully achieved", "Automation causes defects"], k: 1,
      ex: "Activity counts can grow while effectiveness falls. Indicators must answer whether testing meets its goals." }
  ]
};
