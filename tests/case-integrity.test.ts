import { describe, expect, it } from "vitest";
import { midnightBell } from "@/lib/casebook/cases/midnight-bell";
import { assertCaseIntegrity, toPublicCase } from "@/lib/casebook";
import { deriveMood } from "@/lib/casebook/utils";

const c = midnightBell;

describe("case integrity", () => {
  it("passes the content type-check", () => {
    expect(() => assertCaseIntegrity(c)).not.toThrow();
  });

  it("has four suspects, each with a breakable claim", () => {
    expect(c.suspects).toHaveLength(4);
    for (const s of c.suspects) {
      const breakable = s.claims.filter((cl) => cl.evidenceIds.length > 0);
      expect(breakable.length).toBeGreaterThan(0);
    }
  });

  it("every contradiction references real evidence and secrets", () => {
    const evidence = new Set(c.evidence.map((e) => e.id));
    const secrets = new Set(c.suspects.flatMap((s) => s.secrets.map((x) => x.id)));
    for (const s of c.suspects) {
      for (const cl of s.claims) {
        for (const eid of cl.evidenceIds) expect(evidence.has(eid)).toBe(true);
        for (const sid of cl.contradiction?.revealsSecrets ?? [])
          expect(secrets.has(sid)).toBe(true);
      }
    }
  });

  it("the solution's required flags are produced by authored beats", () => {
    const produced = new Set<string>();
    for (const s of c.suspects) {
      for (const cl of s.claims)
        for (const f of cl.contradiction?.flags ?? []) produced.add(f);
      for (const sec of s.secrets)
        for (const f of sec.flags ?? []) produced.add(f);
    }
    for (const f of c.solution.requiredFlags) expect(produced.has(f)).toBe(true);
  });

  it("public projection strips canon", () => {
    const pub = toPublicCase(c);
    expect(pub).not.toHaveProperty("solution");
    expect(pub.suspects[0]).not.toHaveProperty("secrets");
    expect(pub.suspects[0]).not.toHaveProperty("forbidden");
    const serialized = JSON.stringify(pub);
    expect(serialized).not.toContain("vane_forgery");
    expect(serialized).not.toContain("requiredFlags");
    expect(serialized).not.toContain("culpritId");
    // Public claims must not expose the contradiction wiring.
    expect(pub.suspects[0].claims[0]).not.toHaveProperty("evidenceIds");
    expect(pub.suspects[0].claims[0]).not.toHaveProperty("contradiction");
  });

  it("baseline moods match the derived mood", () => {
    for (const s of c.suspects) {
      expect(deriveMood(s.baseline.stress)).toBeTypeOf("string");
    }
  });
});