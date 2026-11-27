# Game Design — *The Last Alibi*

A fair-play murder mystery where four AI suspects lie, remember, and crack under
pressure — but can never change the facts.

---

## 1. Pillars

1. **Fair play.** Every secret is reachable from evidence the player can see.
   No LLM-invented clues, no unwinnable states.
2. **Contradiction is the verb.** The fun is *claim → evidence → reaction → new claim*.
3. **Everyone is guilty of something.** Four suspects, four secrets, one murderer.
4. **The AI is an actor, not the author.** The case bible is canon; the model writes
   only the dialogue.
5. **Failure is content.** Wrong accusations cost score and trust, not the run.

---

## 2. Core loop

```
BRIEFING → INVESTIGATE (read evidence) → INTERROGATE (ask / press / present)
        → CONTRADICT (unlock secret) → RECONSTRUCT (deduction board)
        → ACCUSE (validate theory) → SOLVED / FAILED
```

Session length: **15–25 minutes**. Replay: 3 difficulty tiers (more red herrings,
less hand-holding) and a daily case seed.

---

## 3. Verbs & mechanics

| Verb | Input | Deterministic effect | LLM role |
|---|---|---|---|
| **Ask** | topic chip or free text | topic cooldown, small stress | writes the reply within topic bounds |
| **Press** | tone button | +stress, −trust | writes the defensive reaction |
| **Empathize** | tone button | +trust, −stress | writes the guarded opening-up |
| **Present** | evidence card | contradiction check vs claims | writes deflection when wrong |
| **Switch** | suspect tab | none | — |
| **Deduce** | culprit + method + motive + evidence | validates vs solution | — |

### Meters

- **Trust** (0–100): gates *voluntary* secrets and warmer dialogue.
- **Stress** (0–100): drives mood and the authored "slip" lines.
- **Mood** is **derived**, never trusted from the model:

```
stress ≥ 75 → breaking
stress ≥ 50 → defensive
stress ≥ 25 → nervous
else        → composed
```

### Mood tells (UI + voice)

| Mood | Tell |
|---|---|
| composed | steady voice, dry wit, controlled breathing |
| nervous | pauses, over-explains, hands not still |
| defensive | answers a different question, attacks the questioner |
| breaking | voice cracks, contradicts earlier statement, begs |

---

## 4. The case bible (canon)

> This is the **only** source of truth. The LLM receives a *redacted, role-scoped*
> projection of it and may not introduce facts outside it.

### 4.1 Case: The Midnight Bell

- **Victim:** Lord Edmund Blackthorn, 58, master of Blackthorn Manor.
- **Found:** 11:47 PM, in his study, by the butler Mr. Wren.
- **Cause:** blunt-force trauma to the back of the skull.
- **Weapon:** a brass hand-bell missing from the study mantel.
- **Time of death:** 11:30–11:45 PM; the victim's pocket watch stopped at **11:32**.
- **Setting:** Blackthorn Manor, November 1927, during a storm. The tower bell rings at midnight.

#### Suspects

**1. Vivian Blackthorn — the widow, 34**
- **Alibi:** in the drawing room with guests from 11:00 until the scream.
- **Secret — The Divorce:** she begged Edmund for a divorce at 11:25; he refused and
  mocked her. She left him alive at 11:35. She is having an affair with the family
  solicitor (not a suspect).
- **Claims:**
  - `V1` "I never left the drawing room." → broken by **Guest Testimony** or **Torn Silk Glove**.
  - `V2` "We argued. I left at 11:35. He was alive." → witness; she saw Clara with a tray at 11:20.
- **Forbidden:** naming the killer; revealing Arthur's ledger; revealing Clara's parentage.

**2. Dr. Julian Vane — family physician, 51**
- **Alibi:** in the east wing treating Lady Blackthorn's migraine, 11:05–11:50.
- **Secret — The Forged Prescriptions:** Edmund found Vane's false prescriptions and
  threatened to call the police at midnight. Vane went to the study at 11:30, argued,
  and struck him with the bell at **11:32**. He cut the bell cord, carried the bell
  through the French windows to the greenhouse, and returned to the east wing by 11:40.
- **Claims:**
  - `J1` "I never went to the study." → broken by **Appointment Book Page** or **Muddy Footprints**.
  - `J2` "He was alive when I left at 11:38." → broken by **Stopped Pocket Watch** (11:32).
- **Forbidden:** confessing before `J2` is broken; naming Vivian's affair; knowing Clara's parentage.

**3. Clara Finch — housemaid, 22**
- **Alibi:** in the kitchen with the cook until 11:30.
- **Secret — The Letter:** she is Edmund's illegitimate daughter. She brought cocoa and
  a letter from her late mother at 11:20. Edmund was alive and dismissive. She left at
  11:28 and saw Vane enter at 11:30.
- **Claims:**
  - `C1` "I didn't go upstairs after ten." → broken by **Cook's Testimony** or **Silver Button**.
  - `C2` "I saw Dr. Vane enter the study at 11:30. He was shouting about money." → key witness.
- **Forbidden:** accusing Vane outright before the player has the watch/bell; revealing Vivian's glove.

**4. Arthur Penrose — business partner, 46**
- **Alibi:** in the library all evening with the ledgers.
- **Secret — The Second Ledger:** he has been embezzling from Blackthorn Shipping.
  Edmund found the second ledger and planned to expose him at midnight. Arthur entered
  the study at 11:42, found Edmund dead, took the ledger, and fled to the library.
- **Claims:**
  - `A1` "I never entered the study." → broken by **Second Ledger** or **Train Ticket**.
  - `A2` "I found him at 11:42. He was already dead. I took the ledger." → witness.
- **Forbidden:** claiming he saw Vane (he arrived after); revealing Clara's letter.

#### Evidence (10)

| ID | Name | Proves | Breaks |
|---|---|---|---|
| `bell` | Brass Hand-Bell | murder weapon; blood in the seam; cord cut with a blade | — |
| `watch` | Stopped Pocket Watch | time of death **11:32** | `J2` |
| `footprints` | Muddy Footprints | size 10, greenhouse soil, French windows | `J1` |
| `appointment` | Appointment Book Page | Vane in the study at **11:30** | `J1` |
| `glove` | Torn Silk Glove | Vivian in the study (monogram V.B.) | `V1` |
| `button` | Silver Uniform Button | Clara in the study | `C1` |
| `ledger` | Second Ledger | Arthur's embezzlement + presence | `A1` |
| `guests` | Guest Testimony | Vivian left the drawing room at 11:25 | `V1` |
| `cook` | Cook's Testimony | Clara took cocoa up at 11:20 | `C1` |
| `ticket` | Train Ticket | Arthur's one-way 12:10 AM Southampton | `A1` |

#### Solution (server-side only)

- **Culprit:** `vane`
- **Method:** blunt force with the brass hand-bell
- **Motive:** silence Edmund, who had discovered the forged prescriptions
- **Required evidence:** `bell`, `watch`, `appointment`
- **Required flags:** `vane_in_study` (J1 broken), `vane_1130` (J2 broken)

### 4.2 Contradiction resolution (deterministic)

```
present(evidenceId, suspectId)
  claim = suspect.claims.find(c => c.evidenceId === evidenceId or c.evidenceIds includes)
  if claim && !state.contradictedClaims.includes(claim.id):
      apply authored claim.contradiction:
          stress += claim.contradiction.stress
          trust  += claim.contradiction.trust
          unlock secrets whose requirements are now met
          add flags
          append authored line + optional LLM flavor
  else:
      trust -= 4
      append LLM deflection (validated)
```

**Critical beats are authored.** The LLM never writes a contradiction reveal, a secret,
or a verdict. It writes texture around them.

---

## 5. Deduction & scoring

The player submits: **culprit + method + motive + 3 supporting evidence**.

```
score = 1000
      + 120 × secrets revealed
      + 80  × contradictions landed
      − 150 × wrong deductions (strikes)
      − 40  × irrelevant evidence presented
      + time bonus (max 300, decays with turns)
```

Ranks: **S** ≥ 1600 · **A** ≥ 1300 · **B** ≥ 1000 · **C** otherwise.
Three wrong deductions → case failed (retry allowed).

---

## 6. Difficulty tiers

| Tier | Changes |
|---|---|
| **Rookie** | 5 strikes; most forgiving; contradictions highlighted |
| **Detective** | default; 3 strikes |
| **Inspector** | 2 strikes; trust decays by 1 each turn |

---

## 7. Content pipeline (for more cases)

A case is a JSON/TS file conforming to `CaseFile`. The engine, prompts, UI, and tests
are case-agnostic. New case = new data + 1 snapshot test. Target: **1 new case/week**
without touching engine code.

---

## 8. Accessibility & tone

- Full keyboard play; ARIA live regions for dialogue; reduced-motion mode.
- No gore; psychological tension only.
- Content warnings on the case card.
- Text size / contrast options; TTS optional (Web Speech API, ElevenLabs).
- Localized strings externalized for future i18n.