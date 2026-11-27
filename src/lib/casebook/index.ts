import type { CaseFile, PublicCase } from "./types";
import { toPublicCase } from "./utils";
import { midnightBell } from "./cases/midnight-bell";

export { toPublicCase };
export type { CaseFile, PublicCase } from "./types";

export const CASES: CaseFile[] = [midnightBell];

export function getCase(id: string): CaseFile | null {
  return CASES.find((c) => c.id === id) ?? null;
}

export function listPublicCases(): PublicCase[] {
  return CASES.map(toPublicCase);
}

export function getPublicCase(id: string): PublicCase | null {
  const c = getCase(id);
  return c ? toPublicCase(c) : null;
}

/**
 * Fails loudly in CI/test if a case is internally inconsistent.
 * This is the content equivalent of a type check.
 */
export function assertCaseIntegrity(c: CaseFile): void {
  const errors: string[] = [];
  const evidenceIds = new Set<string>();
  const suspectIds = new Set<string>();
  const secretIds = new Set<string>();
  const producedFlags = new Set<string>();

  for (const e of c.evidence) {
    if (evidenceIds.has(e.id)) errors.push(`duplicate evidence id: ${e.id}`);
    evidenceIds.add(e.id);
  }

  for (const s of c.suspects) {
    if (suspectIds.has(s.id)) errors.push(`duplicate suspect id: ${s.id}`);
    suspectIds.add(s.id);
    for (const secret of s.secrets) {
      if (secretIds.has(secret.id))
        errors.push(`duplicate secret id: ${secret.id}`);
      secretIds.add(secret.id);
      for (const f of secret.flags ?? []) producedFlags.add(f);
    }
    let breakable = 0;
    for (const claim of s.claims) {
      for (const eid of claim.evidenceIds) {
        if (!evidenceIds.has(eid))
          errors.push(`${s.id}/${claim.id}: unknown evidence ${eid}`);
      }
      if (claim.evidenceIds.length > 0) breakable += 1;
      if (claim.contradiction) {
        if (claim.evidenceIds.length === 0)
          errors.push(`${s.id}/${claim.id}: contradiction without evidence`);
        for (const sid of claim.contradiction.revealsSecrets ?? []) {
          if (!secretIds.has(sid))
            errors.push(`${s.id}/${claim.id}: unknown secret ${sid}`);
        }
        for (const f of claim.contradiction.flags ?? []) producedFlags.add(f);
      }
    }
    if (breakable === 0)
      errors.push(`${s.id}: no breakable claim (unwinnable suspect)`);

    const reachable = new Set<string>();
    for (const claim of s.claims) {
      for (const sid of claim.contradiction?.revealsSecrets ?? [])
        reachable.add(sid);
    }
    for (const t of s.topics) {
      if (t.revealsSecretId) reachable.add(t.revealsSecretId);
    }
    for (const secret of s.secrets) {
      if (!reachable.has(secret.id))
        errors.push(`${s.id}: secret ${secret.id} is unreachable`);
    }
    for (const t of s.topics) {
      if (t.revealsSecretId && !secretIds.has(t.revealsSecretId)) {
        errors.push(`${s.id}/${t.id}: unknown secret ${t.revealsSecretId}`);
      }
    }
  }

  if (!suspectIds.has(c.solution.culpritId))
    errors.push("solution culprit is not a suspect");
  for (const eid of c.solution.requiredEvidence) {
    if (!evidenceIds.has(eid))
      errors.push(`solution requires unknown evidence ${eid}`);
  }
  for (const f of c.solution.requiredFlags) {
    if (!producedFlags.has(f))
      errors.push(`solution requires unproduced flag ${f}`);
  }
  const methodIds = new Set(c.deductionOptions.methods.map((m) => m.id));
  const motiveIds = new Set(c.deductionOptions.motives.map((m) => m.id));
  if (!methodIds.has(c.solution.methodId))
    errors.push("solution method not in options");
  if (!motiveIds.has(c.solution.motiveId))
    errors.push("solution motive not in options");

  if (errors.length > 0) {
    throw new Error(`Case integrity failed for ${c.id}:\n- ${errors.join("\n- ")}`);
  }
}

// Run at module load in dev/test; cheap (one small case).
if (process.env.NODE_ENV !== "production") {
  for (const c of CASES) assertCaseIntegrity(c);
}