export type TicketStatus =
  | "At risk"
  | "Queued"
  | "In review"
  | "Escalated"
  | "Blocked"
  | "Resolved";

export type TicketPriority = "P0" | "P1" | "P2" | "P3";

export type Ticket = {
  id: string;
  account: string;
  accountId: string;
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  owner: { name: string; initials: string; color: string };
  region: "NA" | "LATAM" | "EMEA" | "APAC";
  slaLeftMinutes: number;
  updated: string;
  updatedAt: string;
  tier: string;
  arr: string;
  channel: string;
  category: string;
  nextAction: string;
  summary: string;
  healthScore: number;
  csat: string;
};

export const initialTickets: Ticket[] = [
  {
    id: "TKT-8842",
    account: "Acme Cloud",
    accountId: "ACME-20481",
    subject: "Enterprise SSO failing for new seats",
    status: "At risk",
    priority: "P0",
    owner: { name: "Maya Chen", initials: "MC", color: "#0f766e" },
    region: "NA",
    slaLeftMinutes: 18,
    updated: "4m ago",
    updatedAt: "Jul 15, 2026 · 10:38 BRT",
    tier: "Enterprise",
    arr: "$186k",
    channel: "Slack Connect",
    category: "Authentication",
    nextAction: "Escalate to Identity Engineering and send a 30-minute customer update.",
    summary:
      "Twenty-three newly provisioned users cannot complete SAML login after this morning’s certificate rotation. Existing sessions are unaffected.",
    healthScore: 61,
    csat: "3.2 / 5",
  },
  {
    id: "TKT-8835",
    account: "Northstar Logistics",
    accountId: "NST-10922",
    subject: "Webhook delivery lag above 14 minutes",
    status: "Escalated",
    priority: "P0",
    owner: { name: "Rafael Costa", initials: "RC", color: "#1d4ed8" },
    region: "LATAM",
    slaLeftMinutes: -12,
    updated: "7m ago",
    updatedAt: "Jul 15, 2026 · 10:35 BRT",
    tier: "Enterprise",
    arr: "$142k",
    channel: "Email",
    category: "Integrations",
    nextAction: "Confirm backlog drain rate and request an incident commander update.",
    summary:
      "Shipment status events are delayed for two production endpoints. Delivery is recovering, but the queue remains above the agreed threshold.",
    healthScore: 54,
    csat: "3.6 / 5",
  },
  {
    id: "TKT-8819",
    account: "Kovo Health",
    accountId: "KOV-77204",
    subject: "Incorrect role permissions after migration",
    status: "Blocked",
    priority: "P1",
    owner: { name: "Jordan Lee", initials: "JL", color: "#7c3aed" },
    region: "NA",
    slaLeftMinutes: 43,
    updated: "12m ago",
    updatedAt: "Jul 15, 2026 · 10:30 BRT",
    tier: "Growth",
    arr: "$78k",
    channel: "Web",
    category: "Permissions",
    nextAction: "Get the customer’s role export before the 11:00 engineering handoff.",
    summary:
      "Three admin roles lost export permissions after the v3 migration. Support is waiting for a sanitized role mapping from the customer.",
    healthScore: 68,
    csat: "4.0 / 5",
  },
  {
    id: "TKT-8796",
    account: "Meridian Labs",
    accountId: "MER-33105",
    subject: "Usage report totals do not reconcile",
    status: "In review",
    priority: "P1",
    owner: { name: "Priya Shah", initials: "PS", color: "#b45309" },
    region: "EMEA",
    slaLeftMinutes: 71,
    updated: "18m ago",
    updatedAt: "Jul 15, 2026 · 10:24 BRT",
    tier: "Enterprise",
    arr: "$214k",
    channel: "Email",
    category: "Analytics",
    nextAction: "Validate the June reprocessing job against the customer’s source export.",
    summary:
      "The June seat-usage report is 4.8% higher than the customer’s warehouse total. Finance needs a reconciled number before renewal review.",
    healthScore: 72,
    csat: "3.8 / 5",
  },
  {
    id: "TKT-8788",
    account: "HelioPay",
    accountId: "HEL-88417",
    subject: "API rate-limit spikes during settlement",
    status: "At risk",
    priority: "P1",
    owner: { name: "Maya Chen", initials: "MC", color: "#0f766e" },
    region: "APAC",
    slaLeftMinutes: 86,
    updated: "24m ago",
    updatedAt: "Jul 15, 2026 · 10:18 BRT",
    tier: "Enterprise",
    arr: "$168k",
    channel: "Slack Connect",
    category: "API",
    nextAction: "Approve a temporary burst limit and schedule capacity review.",
    summary:
      "Settlement batches are hitting the burst ceiling for six to eight minutes each day. No payment data has been lost.",
    healthScore: 59,
    csat: "3.4 / 5",
  },
  {
    id: "TKT-8761",
    account: "Vertex Retail",
    accountId: "VTX-44931",
    subject: "Bulk import stalled at validation",
    status: "Queued",
    priority: "P2",
    owner: { name: "Elena Rossi", initials: "ER", color: "#be185d" },
    region: "EMEA",
    slaLeftMinutes: 126,
    updated: "31m ago",
    updatedAt: "Jul 15, 2026 · 10:11 BRT",
    tier: "Growth",
    arr: "$64k",
    channel: "Web",
    category: "Data import",
    nextAction: "Re-run validation with the duplicate SKU guard disabled.",
    summary:
      "A 42,000-row catalog import is stuck at 96%. The source file contains duplicate external IDs in one regional catalog.",
    healthScore: 77,
    csat: "4.2 / 5",
  },
  {
    id: "TKT-8744",
    account: "Brightline Energy",
    accountId: "BLE-74216",
    subject: "Scheduled export arrived incomplete",
    status: "In review",
    priority: "P2",
    owner: { name: "Noah Williams", initials: "NW", color: "#0369a1" },
    region: "NA",
    slaLeftMinutes: 164,
    updated: "43m ago",
    updatedAt: "Jul 15, 2026 · 09:59 BRT",
    tier: "Growth",
    arr: "$51k",
    channel: "Email",
    category: "Exports",
    nextAction: "Compare export row counts and regenerate the missing partition.",
    summary:
      "The overnight compliance export omitted one workspace partition. The customer has not yet consumed the file downstream.",
    healthScore: 81,
    csat: "4.4 / 5",
  },
  {
    id: "TKT-8722",
    account: "Atlas Robotics",
    accountId: "ATR-22319",
    subject: "Dashboard timezone mismatch",
    status: "Resolved",
    priority: "P3",
    owner: { name: "Rafael Costa", initials: "RC", color: "#1d4ed8" },
    region: "LATAM",
    slaLeftMinutes: 212,
    updated: "1h ago",
    updatedAt: "Jul 15, 2026 · 09:41 BRT",
    tier: "Scale",
    arr: "$39k",
    channel: "Web",
    category: "Reporting",
    nextAction: "Confirm the corrected timezone with the account administrator.",
    summary:
      "One dashboard was displaying UTC after a workspace locale change. The saved preference has been restored.",
    healthScore: 89,
    csat: "4.7 / 5",
  },
];

export const slaTrend = [
  { time: "06:00", attainment: 96.8, atRisk: 11 },
  { time: "07:00", attainment: 96.2, atRisk: 14 },
  { time: "08:00", attainment: 95.7, atRisk: 18 },
  { time: "09:00", attainment: 94.9, atRisk: 25 },
  { time: "10:00", attainment: 95.4, atRisk: 21 },
  { time: "Now", attainment: 96.1, atRisk: 18 },
];

export const analystLoad = [
  { name: "Maya C.", active: 18, limit: 20, utilization: 92 },
  { name: "Rafael C.", active: 16, limit: 20, utilization: 84 },
  { name: "Priya S.", active: 14, limit: 20, utilization: 76 },
  { name: "Jordan L.", active: 12, limit: 20, utilization: 68 },
];

export const priorityActions = [
  {
    id: "ACT-103",
    label: "Escalate Acme SSO incident",
    meta: "TKT-8842 · 18m to breach",
    tone: "critical",
  },
  {
    id: "ACT-102",
    label: "Reassign 4 cases from Maya",
    meta: "92% workload · NA queue",
    tone: "warning",
  },
  {
    id: "ACT-101",
    label: "Review 3 declining health scores",
    meta: "Renewals within 45 days",
    tone: "info",
  },
];

export const timeline = [
  {
    title: "Incident linked",
    detail: "SLA-1093 linked this case to INC-4827.",
    time: "10:36 · 6m ago",
    tone: "critical",
  },
  {
    title: "Customer update sent",
    detail: "Maya confirmed impact scope and next update window.",
    time: "10:22 · 20m ago",
    tone: "neutral",
  },
  {
    title: "Priority raised to P0",
    detail: "Automation rule “Enterprise auth failure” matched.",
    time: "10:11 · 31m ago",
    tone: "warning",
  },
  {
    title: "Case created",
    detail: "Received through Acme Cloud’s Slack Connect channel.",
    time: "09:58 · 44m ago",
    tone: "neutral",
  },
];
