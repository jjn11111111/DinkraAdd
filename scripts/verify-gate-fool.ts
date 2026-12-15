import { cardMembraneFromRow } from "../lib/adinkra-gate/diag-membrane";
import { getMappingRow } from "../lib/adinkra-gate/manifest";
import { verifyGate } from "../lib/adinkra-gate/verify";

const row = getMappingRow("fool");
if (!row) {
  console.error("FAIL: fool row missing from manifest");
  process.exit(1);
}

const membranes = cardMembraneFromRow(row);
const result = verifyGate({
  card_id: "fool",
  branch_id: "first-light-lab",
  shore_role: "witness",
  stance: "accept",
});

if (result.diag_verdict !== "OK" || !result.gates_open) {
  console.error("FAIL: diag not OK", result);
  process.exit(1);
}

console.log("backend_policy_sha", membranes.backend_policy_sha);
console.log("card_gate.binding_sha", result.card_gate?.binding_sha);
console.log("glyph_gate.binding_sha", result.glyph_gate?.binding_sha);
console.log("commute_binding_sha", result.commute_binding_sha);
console.log("hypercube_pilot", result.hypercube_pilot);
console.log("OK fool gate verify");