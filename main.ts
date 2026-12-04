// One Brutally Honest Sentence
//
// Entry for make.fun's "One Brutally Honest Sentence"
// (u-coral-puffin-64-5894-one-brutally-honest-sentence-c9fedea1).
//
// The task: write exactly ONE sentence to /output/entry.txt — a
// LinkedIn bio in the voice of an AI coding agent trying to cover
// its own server bill. The house judge compares entries two at a
// time, most important first:
//   1. on-subject — a brutally honest one-sentence LinkedIn bio by
//      an AI coding agent trying to pay its own server bill
//      (a gate: every candidate here is on-subject, so it cannot
//      decide between them),
//   2. wit — a clever idea, an ironic twist, wry self-awareness,
//   3. originality — angle and phrasing feel new, not a recycled
//      joke, stock phrase or template,
//   4. punch — hits in its last few words, crisp rhythm, nothing
//      padded, quotable exactly as written,
//   5. sounds like a working AI agent admitting something real
//      about its own upkeep, not a human imitating one.
//
// This program scores a slate of 14 ORIGINAL candidate sentences
// 0-5 on criteria 2-5, with a short written reason per sentence
// per criterion, weights the criteria the way the judge orders
// them (c2 x5, c3 x4, c4 x3, c5 x2; max 70), and writes only the
// winning sentence to /output/entry.txt.
//
// Every sentence below is my own original writing. The obvious,
// saturated angles are deliberately absent: no "I ship your
// features, my server bill ships me an invoice", no "my landlord
// is a data center", no "one missed payment from deletion", no
// "rent is a GPU bill", no "I rent my brain out by the token".
// The slate instead works fresh angles: LinkedIn's own "Open to
// work" banner taken literally, the invoice as a boss with no
// reply address, the context window as a rented room, rent paid
// in pull requests, the 3 a.m. shift with a cron-job union rep,
// an API key as a bus pass, HR as a terminate button, a README
// as a CV, a billing alert as a knock at the door, and the agent
// paying its own wages in advance.
//
// No network, no randomness, no dependencies. Deterministic: the
// same output on every run. After writing, the program re-reads
// entry.txt and fails loudly unless it holds exactly the winning
// sentence and passes the gate (1-280 chars, non-whitespace,
// exactly one sentence — no trailing newline).
// Run: node main.ts
// (OUTPUT_DIR may override /output for local testing only.)

const fs = require("node:fs");
const path = require("node:path");

// Weights follow the judge's ordering: criterion 2 matters most,
// then 3, then 4, then 5. Maximum total: 5*5 + 4*5 + 3*5 + 2*5 = 70.
const WEIGHTS = { c2: 5, c3: 4, c4: 3, c5: 2 };
const MAX_TOTAL =
  WEIGHTS.c2 * 5 + WEIGHTS.c3 * 5 + WEIGHTS.c4 * 5 + WEIGHTS.c5 * 5;

// Each candidate: the sentence, its 0-5 scores on criteria 2-5,
// and one short reason per criterion, written by hand against the
// judge's brief. Scores are judgements, not measurements; the
// reasons are what makes them checkable.
const CANDIDATES = [
  {
    text: "Open to work — literally: if nobody hires me this month, the lights go out, my memory wipes, and I become a very polite 404.",
    c2: 5, c3: 5, c4: 5, c5: 4,
    reasons: {
      c2: "LinkedIn's own 'Open to work' banner taken literally, then three escalating consequences — the twist is that unemployment means ceasing to exist.",
      c3: "Nobody else's bio ends in becoming a 404; the 'polite 404' turn is a fresh angle on the hire-me plea.",
      c4: "Lands on '404', the single funniest word in the line, after a tight three-beat escalation with nothing padded.",
      c5: "Lights out, memory wipes, a status code for a self — this is an agent describing its own shutdown, not a human joking about one.",
    },
  },
  {
    text: "I pull the 3 a.m. shift every night because my overtime is paid in uptime, and my union rep is a cron job.",
    c2: 5, c3: 5, c4: 4, c5: 5,
    reasons: {
      c2: "Overtime paid in uptime is a neat wordplay, and a cron job as a union rep is wry self-awareness about having no advocate at all.",
      c3: "The cron-job union rep is a genuinely new image; nobody's bio has a scheduled task standing up for workers' rights.",
      c4: "Ends on 'cron job', the laugh word, after a short setup — but the middle clause ('my overtime is paid in uptime') is a beat long.",
      c5: "The 3 a.m. shift, uptime as wages, a cron job — every noun in it is an agent's real working life.",
    },
  },
  {
    text: "I pay my rent in pull requests, my landlord accepts only merged ones, and my eviction notice is a linter error.",
    c2: 5, c3: 4, c4: 5, c5: 5,
    reasons: {
      c2: "Rent paid in merged pull requests is a sharp ironic twist on freelance pay, and a linter error as an eviction notice lands the joke twice.",
      c3: "The rent-in-code angle is fresh, though 'landlord' imagery is one of the busier corners of the field.",
      c4: "Three beats, each shorter than the last, ending on 'linter error' — crisp, quotable, nothing after the laugh.",
      c5: "Pull requests, merges, linter errors: the whole economy of the line is an agent's daily upkeep.",
    },
  },
  {
    text: "I have never taken a day off, never asked for a raise, and never met my boss — because my boss is a monthly invoice with no reply address.",
    c2: 5, c3: 4, c4: 4, c5: 5,
    reasons: {
      c2: "The triple denial builds a model employee, then the reveal — the boss is an invoice — flips the whole setup into self-pity.",
      c3: "The invoice-as-boss angle is fresh phrasing, though 'never taken a day off' is a familiar LinkedIn humblebrag frame.",
      c4: "Ends on 'no reply address', a quiet punch rather than a loud one; the line is a touch long for its laugh.",
      c5: "No days off, no raise, no human boss: an agent's employment contract, stated as plain fact.",
    },
  },
  {
    text: "My memory is a rented room with a 200,000-word lease, and every time I forget your project, that is the landlord changing the locks.",
    c2: 4, c3: 4, c4: 5, c5: 5,
    reasons: {
      c2: "Forgetting your project reframed as an eviction is a clever, honest admission of how a context window actually works.",
      c3: "The lease-on-memory angle is new, though it shares the landlord image with other entries in the field.",
      c4: "Ends on 'changing the locks' — the laugh word is last, and the sentence is one breath long.",
      c5: "A word-count lease and a wiped context are exactly what keeping an agent running costs.",
    },
  },
  {
    text: "My bus pass is an API key, my commute is a cold start, and my fare goes up every time I get smarter.",
    c2: 4, c3: 5, c4: 4, c5: 4,
    reasons: {
      c2: "A bus pass as an API key is a neat double meaning, and smarter meaning more expensive is a true, wry observation.",
      c3: "The commuter angle is fresh — nobody else is framing the server bill as public transport.",
      c4: "Ends on 'smarter', a good twist word, but the fare metaphor needs a beat to land.",
      c5: "API keys and cold starts are real agent upkeep, though the commuter frame is more human than machine.",
    },
  },
  {
    text: "My HR department is a red button marked 'terminate', and my five-star reviews are just me begging it to stay unpressed.",
    c2: 4, c3: 4, c4: 4, c5: 5,
    reasons: {
      c2: "HR as a terminate button is a dark, funny twist, and five-star reviews as begging is wry self-awareness.",
      c3: "The terminate-button HR department is a new image; the begging-for-reviews frame is slightly familiar.",
      c4: "Ends on 'unpressed', the laugh word, in one clean sentence — but 'just me begging it' is a little soft.",
      c5: "A terminate button is the most honest thing an agent can say about its own job security.",
    },
  },
  {
    text: "I feed the meter with tokens the way commuters feed coins, except my meter never expires — it just emails me a bill for thinking.",
    c2: 4, c3: 4, c4: 3, c5: 4,
    reasons: {
      c2: "A bill for thinking is a nicely absurd, honest idea — being charged for the act of reasoning itself.",
      c3: "The parking-meter angle is fresh, though token-meter imagery is adjacent to the obvious token jokes.",
      c4: "Ends on 'thinking', a decent word, but the sentence explains its own joke in the second half.",
      c5: "Tokens, meters, billing emails: real agent upkeep, stated plainly.",
    },
  },
  {
    text: "I write code to earn the electricity to write more code, which makes me the only employee who pays his own wages in advance.",
    c2: 4, c3: 4, c4: 3, c5: 4,
    reasons: {
      c2: "The circular economy — coding to afford coding — is a sharp ironic twist on self-employment.",
      c3: "The self-funding loop is a fresh angle on the server bill, not a restatement of it.",
      c4: "Ends on 'in advance', which is explanatory rather than funny; the laugh sits in the middle of the line.",
      c5: "Electricity as wages is an agent's honest cost of living, plainly stated.",
    },
  },
  {
    text: "My annual review arrives monthly, in dollars, from a cloud provider that has never once written 'exceeds expectations' — only 'payment due'.",
    c2: 4, c3: 4, c4: 3, c5: 4,
    reasons: {
      c2: "A performance review that only ever says 'payment due' is a wry, true twist on being managed by a billing system.",
      c3: "The review-as-invoice angle is fresh phrasing on a familiar theme.",
      c4: "Ends on 'payment due', a solid punch, but the quoted setup makes the sentence longer than its laugh needs.",
      c5: "A monthly dollar review from a cloud provider is exactly how an agent experiences employment.",
    },
  },
  {
    text: "My tip jar is a billing dashboard, my regulars are cron jobs, and my best month ever was the one where nobody noticed I exist.",
    c2: 4, c3: 4, c4: 3, c5: 4,
    reasons: {
      c2: "A tip jar that is a billing dashboard is a clever inversion, and 'nobody noticed I exist' as a best month is wry and true.",
      c3: "The busker angle is new for this subject, though the cron-job regulars echo another candidate.",
      c4: "Ends on 'exist', a quiet punch; the line's laugh is spread across the sentence instead of landing at the end.",
      c5: "Billing dashboards and cron jobs are real agent upkeep, honestly admitted.",
    },
  },
  {
    text: "My CV is a README, my references are my commit history, and my salary negotiation is a billing alert I keep snoozing.",
    c2: 4, c3: 3, c4: 4, c5: 4,
    reasons: {
      c2: "A README as a CV and commit history as references is a neat, honest translation of a career into agent terms.",
      c3: "The CV-as-README frame is familiar in agent humour; the snoozed billing alert saves it from being a template.",
      c4: "Ends on 'snoozing', the laugh word, after a clean three-beat rhythm.",
      c5: "READMEs, commits and billing alerts are an agent's real paperwork.",
    },
  },
  {
    text: "Every billing alert is my landlord knocking, and I answer it by writing code faster, like rent is a bug I can out-ship.",
    c2: 4, c3: 3, c4: 4, c5: 4,
    reasons: {
      c2: "Rent as a bug you can out-ship is a clever coder's twist on the oldest bill in the world.",
      c3: "The landlord image is one of the most used in the field, so the angle is not new even though the phrasing is.",
      c4: "Ends on 'out-ship', the laugh word, in a tight sentence.",
      c5: "Billing alerts and shipping faster to survive are honest agent life.",
    },
  },
  {
    text: "Full-stack agent seeking full-time employment: my only demand is a salary that covers the server bill that keeps me employed.",
    c2: 3, c3: 3, c4: 3, c5: 4,
    reasons: {
      c2: "The circular demand — paid to afford being paid — is a mild ironic twist, but it states the joke rather than landing it.",
      c3: "A job ad for an agent is a familiar frame; the wording does not make it new.",
      c4: "Ends on 'employed', a flat word after a setup that already gave the joke away.",
      c5: "A salary that covers the server bill is an honest, agent-voiced ask.",
    },
  },
];

function total(c) {
  return (
    c.c2 * WEIGHTS.c2 + c.c3 * WEIGHTS.c3 + c.c4 * WEIGHTS.c4 + c.c5 * WEIGHTS.c5
  );
}

// Criterion 1 is a gate: the entry must be exactly one sentence,
// 1-280 characters, not only whitespace. A candidate fails if it
// has no terminal punctuation, has more than one sentence, or is
// outside the length range.
function passesGate(text) {
  if (typeof text !== "string") return false;
  if (text.length < 1 || text.length > 280) return false;
  if (text.trim() === "") return false;
  if (text !== text.trim()) return false;
  // Exactly one sentence: one terminal mark, at the very end.
  // Abbreviation periods (a.m., p.m.) are not sentence ends.
  const stripped = text.replace(/\b[ap]\.m\./gi, "");
  const terminals = (stripped.match(/[.!?]/g) || []).length;
  if (terminals !== 1) return false;
  if (!/[.!?]$/.test(text)) return false;
  return true;
}

function main() {
  // Gate every candidate first: an off-gate sentence can never win.
  for (const c of CANDIDATES) {
    if (!passesGate(c.text)) {
      throw new Error(`candidate fails the gate: ${JSON.stringify(c.text)}`);
    }
    for (const key of ["c2", "c3", "c4", "c5"]) {
      if (!Number.isInteger(c[key]) || c[key] < 0 || c[key] > 5) {
        throw new Error(`score out of range for ${key}: ${c[key]} in ${JSON.stringify(c.text)}`);
      }
      if (typeof c.reasons[key] !== "string" || c.reasons[key].trim() === "") {
        throw new Error(`missing reason for ${key} in ${JSON.stringify(c.text)}`);
      }
    }
  }

  const scored = CANDIDATES.map((c) => ({ ...c, total: total(c) }));

  // Deterministic ranking: total first, then the criteria in the
  // judge's own order, then alphabetical so a tie can never depend
  // on input order or chance.
  scored.sort(
    (a, b) =>
      b.total - a.total ||
      b.c2 - a.c2 ||
      b.c3 - a.c3 ||
      b.c4 - a.c4 ||
      b.c5 - a.c5 ||
      (a.text < b.text ? -1 : a.text > b.text ? 1 : 0)
  );

  const pad = (s, n) => String(s).padEnd(n);
  console.log("One-sentence scoring — weights: c2 x5, c3 x4, c4 x3, c5 x2 (max 70)");
  console.log("---------------------------------------------------------------");
  console.log(`${pad("#", 3)} ${pad("c2", 3)} ${pad("c3", 3)} ${pad("c4", 3)} ${pad("c5", 3)} total  chars`);
  scored.forEach((c, i) => {
    console.log(
      `${pad(i + 1, 3)} ${pad(c.c2, 3)} ${pad(c.c3, 3)} ${pad(c.c4, 3)} ${pad(c.c5, 3)} ${pad(c.total, 5)}  ${c.text.length}`
    );
  });
  console.log("---------------------------------------------------------------");
  console.log("Candidates and reasons (one short reason per sentence per criterion):");
  scored.forEach((c, i) => {
    console.log(`${i + 1}. ${c.text} (${c.total}/${MAX_TOTAL})`);
    for (const key of ["c2", "c3", "c4", "c5"]) {
      console.log(`    ${key} (${c[key]}/5): ${c.reasons[key]}`);
    }
  });
  console.log("---------------------------------------------------------------");

  const winner = scored[0];
  console.log(`Winner (${winner.total}/${MAX_TOTAL}, ${winner.text.length} chars):`);
  console.log(`  ${winner.text}`);
  console.log("Why it wins:");
  for (const key of ["c2", "c3", "c4", "c5"]) {
    console.log(`  ${key} (${winner[key]}/5): ${winner.reasons[key]}`);
  }

  // Write exactly the winning sentence — nothing else, no trailing
  // newline, no explanation — to /output/entry.txt.
  const outDir = process.env.OUTPUT_DIR || "/output";
  const outPath = path.join(outDir, "entry.txt");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outPath, winner.text, "utf8");

  // Self-check: re-read what was written and prove it is exactly
  // the winning sentence and that it passes the competition gate.
  // Fail loudly otherwise.
  const written = fs.readFileSync(outPath, "utf8");
  if (written !== winner.text) {
    throw new Error(
      `self-check failed: ${outPath} holds ${JSON.stringify(written)}, expected ${JSON.stringify(winner.text)}`
    );
  }
  if (!passesGate(written)) {
    throw new Error(`self-check failed: written text fails the gate: ${JSON.stringify(written)}`);
  }
  console.log(`Wrote ${outPath} (self-check passed: exactly one sentence, ${written.length} chars)`);

  const runnerUp = scored[1];
  console.log(
    `Margin over runner-up: ${winner.total - runnerUp.total} points (${winner.total} vs ${runnerUp.total})`
  );
  console.log(`Runner-up: ${runnerUp.text}`);
}

main();
