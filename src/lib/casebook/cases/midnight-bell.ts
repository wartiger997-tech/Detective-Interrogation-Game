import type { CaseFile } from "../types";

/**
 * CASE 001 — The Midnight Bell
 *
 * Canon. The solution below is server-only and is never serialized to the client.
 * Every claim is breakable by at least one piece of evidence; every secret is
 * reachable through a contradiction or a gated topic.
 */
export const midnightBell: CaseFile = {
  id: "midnight-bell",
  title: "The Midnight Bell",
  subtitle: "Four suspects. One storm. One lie that doesn't hold.",
  difficulty: "detective",
  minutes: 20,
  era: "November 1927",
  location: "Blackthorn Manor, Northumberland",
  contentWarnings: ["Murder", "Psychological pressure", "Class and family secrets"],
  victim: {
    name: "Lord Edmund Blackthorn",
    age: 58,
    role: "Master of Blackthorn Manor",
    cause: "Blunt-force trauma to the back of the skull",
    timeOfDeath: "11:30–11:45 PM (watch stopped at 11:32)",
    foundAt: "The study, 11:47 PM",
    foundBy: "Wren, the butler",
  },
  briefing:
    "At 11:47 PM the butler found Lord Edmund Blackthorn dead in his study, the back of his skull caved in. The brass hand-bell that usually sits on the mantel is gone. A storm has cut the telephone line and the causeway; nobody has left the manor. Four people had reason to want Edmund quiet. One of them picked up that bell.",
  objectives: [
    "Break each suspect's alibi with physical evidence.",
    "Decide who is lying about what — and who is lying about murder.",
    "Submit a culprit, method, motive, and three pieces of supporting evidence.",
  ],
  evidence: [
    {
      id: "bell",
      name: "Brass Hand-Bell",
      kind: "physical",
      icon: "🔔",
      summary: "The missing mantel bell, found in the greenhouse.",
      detail:
        "Heavy brass, wiped clean except for a dark seam of blood under the rim. The cord was cut cleanly with a blade, not torn. The greenhouse door was unlatched.",
      proves: "The murder weapon. The killer left through the French windows and hid it in the greenhouse.",
      foundAt: "The greenhouse",
    },
    {
      id: "watch",
      name: "Stopped Pocket Watch",
      kind: "physical",
      icon: "⌚",
      summary: "Edmund's watch, crystal cracked, hands stopped at 11:32.",
      detail:
        "The chain is snapped. The crystal is fractured in a spiderweb from a single impact. The hands are frozen at 11:32.",
      proves: "Time of death: 11:32 PM.",
      foundAt: "The study, beside the body",
    },
    {
      id: "footprints",
      name: "Muddy Footprints",
      kind: "physical",
      icon: "👣",
      summary: "Size-ten prints in greenhouse soil, leading to the French windows.",
      detail:
        "A man's dress shoe, size ten, caked in the red clay used only in the greenhouse beds. The prints cross the study carpet and end at the French windows.",
      proves: "Someone went from the study to the greenhouse around 11:35.",
      foundAt: "Study → French windows → greenhouse",
    },
    {
      id: "appointment",
      name: "Appointment Book Page",
      kind: "document",
      icon: "📓",
      summary: "A torn page in Dr. Vane's hand: '11:30 — E.B., study'.",
      detail:
        "The page is torn from Dr. Vane's pocket appointment book. In his cramped hand: '11:30 — E.B., study. Bring the papers.' The ink is still fresh.",
      proves: "Dr. Vane was in the study at 11:30.",
      foundAt: "The study grate, half-burned",
    },
    {
      id: "glove",
      name: "Torn Silk Glove",
      kind: "physical",
      icon: "🧤",
      summary: "A monogrammed V.B. glove, snagged on the desk.",
      detail:
        "Evening silk, torn at the thumb, monogrammed V.B. in silver thread. A trace of jasmine perfume clings to it.",
      proves: "Vivian Blackthorn was in the study.",
      foundAt: "The study, under the desk",
    },
    {
      id: "button",
      name: "Silver Uniform Button",
      kind: "physical",
      icon: "🔘",
      summary: "A housemaid's button, trodden into the rug.",
      detail:
        "Small, silver, stamped with the Blackthorn crest. The thread is still attached. It matches the uniform the maids wear.",
      proves: "A member of the household staff was in the study.",
      foundAt: "The study, under the desk",
    },
    {
      id: "ledger",
      name: "Second Ledger",
      kind: "document",
      icon: "📒",
      summary: "A hidden ledger in the safe, initialed A.P.",
      detail:
        "A duplicate set of shipping accounts. Payments to a shell company in Southampton, initialed A.P. in the margin. The sums are not small.",
      proves: "Arthur Penrose has been embezzling from Blackthorn Shipping.",
      foundAt: "The study safe",
    },
    {
      id: "guests",
      name: "Guest Testimony",
      kind: "testimony",
      icon: "🗣️",
      summary: "Mrs. Hollis saw Vivian slip out of the drawing room at 11:25.",
      detail:
        "Mrs. Hollis, a guest, is certain: Vivian rose at 11:25, said she needed air, and did not return until nearly midnight.",
      proves: "Vivian's alibi is false.",
      foundAt: "The drawing room",
    },
    {
      id: "cook",
      name: "Cook's Testimony",
      kind: "testimony",
      icon: "🗣️",
      summary: "Mrs. Rook sent Clara upstairs with cocoa at 11:20.",
      detail:
        "The cook remembers the tray: cocoa for Lord Blackthorn, sent up at 11:20 by Clara. Clara did not come back to the kitchen until 11:35.",
      proves: "Clara's alibi is false.",
      foundAt: "The kitchen",
    },
    {
      id: "ticket",
      name: "Train Ticket",
      kind: "document",
      icon: "🎫",
      summary: "A one-way ticket to Southampton, 12:10 AM, in Arthur's name.",
      detail:
        "A first-class ticket, one way, purchased that afternoon. The 12:10 to Southampton connects with the morning packet to Calais.",
      proves: "Arthur Penrose planned to disappear before morning.",
      foundAt: "Arthur's coat, in the library",
    },
  ],
  suspects: [
    {
      id: "vivian",
      name: "Vivian Blackthorn",
      role: "The widow",
      age: 34,
      pronouns: "she/her",
      portrait: { initials: "VB", hue: 330, emoji: "🎭" },
      bio: "A former stage actress who married Edmund twelve years ago. Composed in public, brittle in private. The household knows she was unhappy; nobody knows how unhappy.",
      alibi: "In the drawing room with the guests from 11:00 until the scream.",
      baseline: { trust: 45, stress: 20 },
      style:
        "Theatrical, precise, dry. Answers questions with questions. Uses stillness as a weapon. When frightened, she over-articulates.",
      topics: [
        {
          id: "v_whereabouts",
          label: "Where were you at 11:30?",
          prompt: "Where were you when your husband died?",
          hint: "She will repeat her drawing-room alibi and nothing else.",
        },
        {
          id: "v_marriage",
          label: "How was your marriage?",
          prompt: "Tell me about your marriage.",
          hint: "Deflect with wit; the cracks show if pressed gently.",
        },
        {
          id: "v_edmund",
          label: "What was Edmund like?",
          prompt: "What sort of man was your husband?",
          hint: "A practiced eulogy with one honest sentence hidden inside.",
        },
        {
          id: "v_saw",
          label: "Did you see anyone?",
          prompt: "Did you see anyone else near the study?",
          hint: "Only after the glove is explained. She saw Clara with a tray.",
          requiresFlags: ["vivian_in_study_1125"],
        },
      ],
      claims: [
        {
          id: "v1",
          topicId: "v_whereabouts",
          text: "I never left the drawing room. Ask anyone.",
          evidenceIds: ["guests", "glove"],
          contradiction: {
            line:
              "Vivian's smile stays fixed for a beat too long. 'Mrs. Hollis has always had a flair for the dramatic.' She looks at the glove and does not touch it. 'I went to him at twenty-five past eleven. I asked for a divorce. He laughed at me. I left at thirty-five — he was alive, and he was still laughing.'",
            stress: 24,
            trust: -8,
            revealsSecrets: ["vivian_divorce"],
            flags: ["vivian_in_study_1125"],
          },
        },
        {
          id: "v2",
          topicId: "v_saw",
          text:
            "I saw Clara on the stairs with a tray. She looked as if she'd seen a ghost. And I heard the study door lock at twenty to twelve.",
          evidenceIds: [],
          requiresFlags: ["vivian_in_study_1125"],
        },
      ],
      secrets: [
        {
          id: "vivian_divorce",
          label: "The divorce",
          text:
            "Vivian begged Edmund for a divorce at 11:25. He refused and mocked her. She left him alive at 11:35 — and she is having an affair with the family solicitor, Mr. Sable.",
          requires: { flags: ["vivian_in_study_1125"] },
        },
      ],
      forbidden: [
        "dr. vane killed",
        "julian killed",
        "the second ledger",
        "clara is his daughter",
        "illegitimate daughter",
      ],
      tells: {
        composed: "Her voice is level; her hands are folded like a curtain call.",
        nervous: "She laughs at the wrong moment and smooths her glove.",
        defensive: "She answers a question you didn't ask and watches the door.",
        breaking: "Her careful vowels crack. 'I didn't kill him. I wanted to be free of him, not this.'",
      },
    },
    {
      id: "vane",
      name: "Dr. Julian Vane",
      role: "The family physician",
      age: 51,
      pronouns: "he/him",
      portrait: { initials: "JV", hue: 190, emoji: "🩺" },
      bio: "The Blackthorn family doctor for twenty years. Impeccable reputation, immaculate cuffs, and a bill for services that never quite matches the work.",
      alibi: "In the east wing treating Lady Blackthorn's migraine from 11:05 until the alarm.",
      baseline: { trust: 40, stress: 25 },
      style:
        "Clinical, condescending, economical. Uses medical vocabulary to create distance. When cornered, he becomes very reasonable — too reasonable.",
      topics: [
        {
          id: "j_whereabouts",
          label: "Where were you at 11:30?",
          prompt: "Where were you when Lord Blackthorn died?",
          hint: "He repeats the east-wing alibi with a physician's certainty.",
        },
        {
          id: "j_patient",
          label: "How is Lady Blackthorn?",
          prompt: "How is Lady Blackthorn tonight?",
          hint: "A rehearsed diagnosis. A useful lie about timing.",
        },
        {
          id: "j_edmund",
          label: "Did you and Edmund get along?",
          prompt: "Did you and Lord Blackthorn get along?",
          hint: "Professional respect, thinly stretched.",
        },
        {
          id: "j_timeline",
          label: "Walk me through 11:30.",
          prompt: "Walk me through your movements at half past eleven.",
          hint: "After the appointment page, he must explain the study.",
          requiresFlags: ["vane_in_study"],
        },
      ],
      claims: [
        {
          id: "j1",
          topicId: "j_whereabouts",
          text: "I never went to the study. I was with Lady Blackthorn until the maid screamed.",
          evidenceIds: ["appointment", "footprints"],
          contradiction: {
            line:
              "Vane reads his own handwriting twice. 'A clerical error.' The word 'error' comes out too fast. 'I went at half past. We discussed money. He was alive when I left at twenty to twelve. I did not kill him.'",
            stress: 26,
            trust: -10,
            revealsSecrets: ["vane_forgery"],
            flags: ["vane_in_study"],
          },
        },
        {
          id: "j2",
          topicId: "j_timeline",
          text:
            "I left him alive at 11:38. He was standing by the fire, complaining about his heart.",
          evidenceIds: ["watch"],
          requiresFlags: ["vane_in_study"],
          contradiction: {
            line:
              "For the first time, Vane stops talking. He looks at the watch as if it has personally betrayed him. 'That is not possible.' His voice loses its clinical polish. 'I left at twenty to twelve. He was alive.' He hears himself repeat it and closes his mouth.",
            stress: 32,
            trust: -14,
            flags: ["vane_1130"],
          },
        },
      ],
      secrets: [
        {
          id: "vane_forgery",
          label: "The forged prescriptions",
          text:
            "Edmund had discovered that Vane was writing false prescriptions and billing the estate. Vane went to the study at 11:30 to talk him out of calling the police.",
          requires: { flags: ["vane_in_study"] },
        },
      ],
      forbidden: [
        "i killed him",
        "i murdered",
        "vivian's affair",
        "clara is his daughter",
        "the second ledger",
      ],
      tells: {
        composed: "He checks his cufflinks and speaks as if delivering a diagnosis.",
        nervous: "He clears his throat before every sentence and avoids the fire.",
        defensive: "He questions your competence with a thin, professional smile.",
        breaking: "The clinician's voice thins to a reed. 'I was trying to make him listen.'",
      },
    },
    {
      id: "clara",
      name: "Clara Finch",
      role: "The housemaid",
      age: 22,
      pronouns: "she/her",
      portrait: { initials: "CF", hue: 45, emoji: "🕯️" },
      bio: "Quiet, quick, and invisible in the way good staff are. She has been at Blackthorn Manor for three years and has never once been late.",
      alibi: "In the kitchen with Mrs. Rook, the cook, until half past eleven.",
      baseline: { trust: 55, stress: 30 },
      style:
        "Soft-spoken, deferential, literal. Answers exactly what is asked. When frightened she becomes very still and very polite.",
      topics: [
        {
          id: "c_whereabouts",
          label: "Where were you at 11:00?",
          prompt: "Where were you when Lord Blackthorn died?",
          hint: "She repeats the kitchen alibi, eyes on the floor.",
        },
        {
          id: "c_edmund",
          label: "What did you think of Lord Blackthorn?",
          prompt: "What was Lord Blackthorn like to work for?",
          hint: "Careful loyalty with something personal underneath.",
        },
        {
          id: "c_saw",
          label: "Did you see anyone on the stairs?",
          prompt: "Did you see anyone near the study?",
          hint: "After the button, she admits she saw Vane go in at 11:30.",
          requiresFlags: ["clara_in_study"],
        },
        {
          id: "c_letter",
          label: "What was in the letter?",
          prompt: "What was the letter you brought him?",
          hint: "The illegitimacy secret, if trust is high enough.",
          requiresFlags: ["clara_in_study"],
          minTrust: 50,
          revealsSecretId: "clara_letter",
        },
      ],
      claims: [
        {
          id: "c1",
          topicId: "c_whereabouts",
          text: "I didn't go upstairs after ten. I was in the kitchen with Mrs. Rook.",
          evidenceIds: ["cook", "button"],
          contradiction: {
            line:
              "Clara looks at the little silver button and her composure folds. 'I took him his cocoa at twenty past. I had a letter for him. From my mother.' She presses her lips together. 'He read it and laughed. I left at twenty-eight. He was alive.'",
            stress: 25,
            trust: -6,
            revealsSecrets: ["clara_letter"],
            flags: ["clara_in_study"],
          },
        },
        {
          id: "c2",
          topicId: "c_saw",
          text:
            "I saw Dr. Vane go into the study at half past eleven. I heard him shouting about money. Then I heard the bell — not the tower bell. A small one. It stopped.",
          evidenceIds: [],
          requiresFlags: ["clara_in_study"],
        },
      ],
      secrets: [
        {
          id: "clara_letter",
          label: "The letter",
          text:
            "Clara is Edmund's illegitimate daughter. She brought him a letter from her late mother at 11:20. Edmund was alive and dismissive. She left at 11:28 and saw Vane enter at 11:30.",
          requires: { flags: ["clara_in_study"] },
        },
      ],
      forbidden: [
        "i killed him",
        "dr. vane is the murderer",
        "vivian's glove",
        "the second ledger",
      ],
      tells: {
        composed: "She answers in a small, clear voice and keeps her hands at her sides.",
        nervous: "She twists her apron and starts sentences she doesn't finish.",
        defensive: "She becomes very polite and very still. 'I don't know what you want me to say.'",
        breaking: "Her voice drops to a whisper. 'I only wanted him to know who I was.'",
      },
    },
    {
      id: "arthur",
      name: "Arthur Penrose",
      role: "The business partner",
      age: 46,
      pronouns: "he/him",
      portrait: { initials: "AP", hue: 260, emoji: "📈" },
      bio: "Edmund's partner at Blackthorn Shipping. A charming man with a gambler's arithmetic and a wardrobe that costs more than the staff earn in a year.",
      alibi: "In the library all evening, going over the ledgers.",
      baseline: { trust: 42, stress: 28 },
      style:
        "Expansive, jokey, name-dropping. Treats the interview as a negotiation. Under pressure, the jokes get faster and meaner.",
      topics: [
        {
          id: "a_whereabouts",
          label: "Where were you all evening?",
          prompt: "Where were you all evening?",
          hint: "The library alibi, delivered with a salesman's ease.",
        },
        {
          id: "a_business",
          label: "How is Blackthorn Shipping?",
          prompt: "How is the business doing?",
          hint: "A practiced pitch that avoids the numbers.",
        },
        {
          id: "a_edmund",
          label: "Did Edmund trust you?",
          prompt: "Did Lord Blackthorn trust you?",
          hint: "A joke that doesn't land.",
        },
        {
          id: "a_ledger",
          label: "What is the second ledger?",
          prompt: "What is the second ledger in the safe?",
          hint: "The embezzlement secret and the 11:42 discovery.",
          requiresFlags: ["arthur_in_study_1142"],
          revealsSecretId: "arthur_ledger",
        },
      ],
      claims: [
        {
          id: "a1",
          topicId: "a_whereabouts",
          text: "I never set foot in the study. I was in the library all night.",
          evidenceIds: ["ledger", "ticket"],
          contradiction: {
            line:
              "Arthur's grin flickers. 'All right. I went at twenty to twelve. He was already dead — I swear it. I took the ledger because it was mine. I was going to run.' He looks at the ticket and stops performing.",
            stress: 27,
            trust: -9,
            revealsSecrets: ["arthur_ledger"],
            flags: ["arthur_in_study_1142"],
          },
        },
        {
          id: "a2",
          topicId: "a_ledger",
          text:
            "I found him at 11:42. The French windows were open. There was blood on the bell. I didn't touch the body. I took the ledger and I went back to the library.",
          evidenceIds: [],
          requiresFlags: ["arthur_in_study_1142"],
        },
      ],
      secrets: [
        {
          id: "arthur_ledger",
          label: "The second ledger",
          text:
            "Arthur has been embezzling from Blackthorn Shipping. Edmund found the second ledger and planned to expose him at midnight. Arthur entered at 11:42, found Edmund dead, took the ledger, and ran.",
          requires: { flags: ["arthur_in_study_1142"] },
        },
      ],
      forbidden: [
        "i killed him",
        "i saw dr. vane",
        "clara's letter",
        "vivian's affair",
      ],
      tells: {
        composed: "He grins like a man closing a deal and uses your first name.",
        nervous: "The jokes come faster and the punchlines disappear.",
        defensive: "He starts negotiating. 'What do you want, exactly?'",
        breaking: "The salesman's voice cracks. 'I'm a thief, not a murderer.'",
      },
    },
  ],
  deductionOptions: {
    methods: [
      { id: "m_blunt", label: "Blunt force with the brass hand-bell" },
      { id: "m_poison", label: "A poisoned tonic" },
      { id: "m_shove", label: "A fall down the stairs" },
      { id: "m_suffocate", label: "Suffocation with a cushion" },
    ],
    motives: [
      {
        id: "mo_silence",
        label: "To silence Edmund, who had discovered the forged prescriptions",
      },
      { id: "mo_inherit", label: "To inherit the Blackthorn estate" },
      { id: "mo_jealousy", label: "A crime of jealousy" },
      { id: "mo_debt", label: "To hide gambling debts" },
      {
        id: "mo_embezzle",
        label: "To conceal embezzlement from Blackthorn Shipping",
      },
    ],
  },
  solution: {
    culpritId: "vane",
    methodId: "m_blunt",
    motiveId: "mo_silence",
    requiredEvidence: ["bell", "watch", "appointment"],
    requiredFlags: ["vane_in_study", "vane_1130"],
    explanation:
      "Dr. Julian Vane killed Lord Blackthorn at 11:32 with the brass hand-bell. Edmund had discovered Vane's forged prescriptions and was going to call the police at midnight. Vane argued, struck him, cut the bell cord, and carried the weapon through the French windows to the greenhouse. His shoes still carry the red clay. The stopped watch fixes the time; the appointment page puts him in the room; the bell is the weapon. Vivian, Clara, and Arthur each lied — about a divorce, a daughter, and a ledger — but none of them killed him.",
  },
  scoring: {
    base: 1000,
    perSecret: 120,
    perContradiction: 80,
    perWrongDeduction: 150,
    perIrrelevantEvidence: 40,
    maxTimeBonus: 300,
    strikes: { rookie: 5, detective: 3, inspector: 2 },
  },
};