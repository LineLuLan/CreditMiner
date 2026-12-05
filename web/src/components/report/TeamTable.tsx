"use client";

import { ReportTable } from "./ReportPrimitives";

const TEAM = [
  ["Tr\u1ea7n Nam Anh", "ITDSIU23030", "100%", "Leader"],
  ["Nguy\u1ec5n \u0110\u1ee9c H\u1ea3i", "ITDSIU23006", "100%", "Member"],
  ["\u0110\u0103ng Minh Ph\u00e1t", "ITDSIU23017", "100%", "Member"],
  ["T\u0103ng Nghi\u1ec7p Tu\u1ea5n", "ITCSIU23044", "65%", "Member"],
  ["\u0110\u00e0o H\u1eefu Ho\u00e0i", "ITCSIU23054", "100%", "Member"],
] as const;

export function TeamTable({ id = "paper-team" }: { id?: string }) {
  return (
    <ReportTable id={id} caption="Project team.">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="table-head p-2 text-left">Full name</th>
            <th className="table-head p-2 text-left">Student ID</th>
            <th className="table-head p-2 text-right">Contribution</th>
            <th className="table-head p-2 text-left">Role</th>
          </tr>
        </thead>
        <tbody>
          {TEAM.map(([name, studentId, contribution, role]) => (
            <tr key={studentId} className="border-b last:border-0">
              <td className="p-2">{name}</td>
              <td className="p-2 [overflow-wrap:anywhere]">{studentId}</td>
              <td className="p-2 text-right tabular-nums">{contribution}</td>
              <td className="p-2">{role}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        {"Contribution records the share of each member's assigned work that was delivered, as agreed by the whole team and confirmed by the leader. 100% means the member completed every task assigned to them within the project schedule; 65% means that part of the assigned tasks was delivered. The percentages describe each member's delivery against their own assignment, not a share of the whole project, so they do not add up to 100%."}
      </p>
    </ReportTable>
  );
}
