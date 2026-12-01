"use client";

import { ReportTable } from "./ReportPrimitives";

const TEAM = [
  ["Tr\u1ea7n Nam Anh", "ITDSIU23030", "Leader"],
  ["Nguy\u1ec5n \u0110\u1ee9c H\u1ea3i", "ITDSIU23006", "Member"],
  ["\u0110\u0103ng Minh Ph\u00e1t", "ITDSIU23017", "Member"],
  ["T\u0103ng Nghi\u1ec7p Tu\u1ea5n", "[Student ID]", "Member"],
] as const;

export function TeamTable({ id = "paper-team" }: { id?: string }) {
  return <ReportTable id={id} caption="Project team."><table className="w-full text-sm"><thead><tr className="border-b"><th className="table-head p-2 text-left">Full name</th><th className="table-head p-2 text-left">Student ID</th><th className="table-head p-2 text-left">Role</th></tr></thead><tbody>{TEAM.map((row) => <tr key={row[0]} className="border-b last:border-0">{row.map((cell) => <td key={cell} className="p-2">{cell}</td>)}</tr>)}</tbody></table></ReportTable>;
}
