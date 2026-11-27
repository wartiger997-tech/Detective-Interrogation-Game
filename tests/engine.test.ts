import { describe, expect, it } from "vitest";
import { midnightBell } from "@/lib/casebook/cases/midnight-bell";
import { createGame, reduceGame, computeScore } from "@/lib/engine/reducer";
import { deriveMood } from "@/lib/casebook/utils";

const c = midnightBell;

function fresh() {
  return createGame(c, "Test", "detective", 1_000);
}

describe("engine invariants", () => {
  it("creates a session with four suspects and all evidence", () => {
    const s = fresh();
    expect(Object.keys(s.suspects)).toHaveLength(4);
    expect(s.evidenceFound).toHaveLength(c.evidence.length);
    expect(s.phase).toBe("briefing");
    for (const ss of Object.values(s.suspects)) {
      expect(ss.mood).toBe(deriveMood(ss.stress));
    }
  });

  it("ask advances the turn and nudges stress", async () => {
    const s = fresh();
    const r = await reduceGame(
      c,
      s,
      { type: "ask", suspectId: "vivian", topicId: "v_whereabouts" },
      { now: 1_100 },
    );
    expect(r.state.suspects.vivian.turn).toBe(1);
    expect(r.state.suspects.vivian.stress).toBeGreaterThan(s.suspects.vivian.stress);
    expect(r.state.suspects.vivian.mood).toBe(deriveMood(r.state.suspects.vivian.stress));
    expect(r.events.some((e) => e.actor === "player")).toBe(true);
    expect(r.events.some((e) => e.actor === "suspect")).toBe(true);
  });

  it("a matching exhibit lands a contradiction, flag, and secret", async () => {
    const s = fresh();
    const r = await reduceGame(
      c,
      s,
      { type: "present", suspectId: "vane", evidenceId: "appointment" },
      { now: 1_200 },
    );
    const v = r.state.suspects.vane;
    expect(v.contradictedClaims).toContain("j1");
    expect(v.flags).toContain("vane_in_study");
    expect(v.revealedSecrets).toContain("vane_forgery");
    expect(r.state.journal.some((j) => j.id === "vane_forgery")).toBe(true);
    expect(r.events.some((e) => e.kind === "contradiction")).toBe(true);
    expect(
      r.state.log.some((e) => e.kind === "secret" && e.suspectId === "vane"),
    ).toBe(true);
    expect(v.mood).toBe(deriveMood(v.stress));
  });

  it("a non-matching exhibit is a deflection, not a contradiction", async () => {
    const s = fresh();
    const r = await reduceGame(
      c,
      s,
      { type: "present", suspectId: "vane", evidenceId: "glove" },
      { now: 1_300 },
    );
    expect(r.state.suspects.vane.contradictedClaims).toHaveLength(0);
    expect(r.state.irrelevantPresents).toBe(1);
    expect(r.state.suspects.vane.trust).toBeLessThan(s.suspects.vane.trust);
  });

  it("empathy raises trust and lowers stress", async () => {
    const s = fresh();
    const before = s.suspects.clara;
    const r = await reduceGame(
      c,
      s,
      { type: "tone", suspectId: "clara", tone: "empathize" },
      { now: 1_400 },
    );
    expect(r.state.suspects.clara.trust).toBeGreaterThan(before.trust);
    expect(r.state.suspects.clara.stress).toBeLessThan(before.stress);
  });

  it("a full correct deduction wins the case", async () => {
    let s = fresh();
    s = (
      await reduceGame(
        c,
        s,
        { type: "present", suspectId: "vane", evidenceId: "appointment" },
        { now: 2_000 },
      )
    ).state;
    s = (
      await reduceGame(
        c,
        s,
        { type: "ask", suspectId: "vane", topicId: "j_timeline" },
        { now: 2_100 },
      )
    ).state;
    s = (
      await reduceGame(
        c,
        s,
        { type: "present", suspectId: "vane", evidenceId: "watch" },
        { now: 2_200 },
      )
    ).state;
    expect(s.suspects.vane.flags).toContain("vane_1130");

    const r = await reduceGame(
      c,
      s,
      {
        type: "deduce",
        culpritId: "vane",
        methodId: "m_blunt",
        motiveId: "mo_silence",
        evidenceIds: ["bell", "watch", "appointment"],
      },
      { now: 2_300 },
    );
    expect(r.state.phase).toBe("solved");
    expect(r.state.ending?.won).toBe(true);
    expect(r.state.ending?.rank).toMatch(/^[SABC]$/);
    expect(r.events.some((e) => e.kind === "ending")).toBe(true);
  });

  it("wrong deductions cost strikes and eventually fail", async () => {
    let s = fresh();
    for (let i = 0; i < 3; i++) {
      const r = await reduceGame(
        c,
        s,
        {
          type: "deduce",
          culpritId: "vivian",
          methodId: "m_poison",
          motiveId: "mo_inherit",
          evidenceIds: ["glove"],
        },
        { now: 3_000 + i },
      );
      s = r.state;
      expect(s.strikes).toBe(i + 1);
    }
    expect(s.phase).toBe("failed");
    expect(s.ending?.won).toBe(false);
  });

  it("score is a pure function of revealed state", () => {
    const s = fresh();
    const a = computeScore(c, s);
    const b = computeScore(c, s);
    expect(a).toEqual(b);
    expect(a.total).toBeGreaterThan(0);
  });
});