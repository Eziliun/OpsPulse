import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronsUpDown,
  CircleAlert,
  Clock3,
  Command,
  ExternalLink,
  FileBarChart,
  Filter,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  ListFilter,
  LockKeyhole,
  Menu,
  MoreHorizontal,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  ShieldAlert,
  SlidersHorizontal,
  TicketCheck,
  Users,
  WifiOff,
  X,
} from "lucide-react";
import {
  initialTickets,
  priorityActions,
  timeline,
  type Ticket,
  type TicketStatus,
} from "./mock-data";

type ViewState = "live" | "loading" | "empty" | "error";

const OperationalChart = lazy(() => import("./OperationalChart"));

const navigation = [
  { label: "Overview", icon: LayoutDashboard, active: true },
  { label: "Queue", icon: Inbox, count: "1,284" },
  { label: "Accounts", icon: Building2 },
  { label: "Analysts", icon: Users },
  { label: "Reports", icon: FileBarChart },
  { label: "Settings", icon: Settings },
];

const metrics = [
  {
    label: "Open cases",
    value: "1,284",
    delta: "7.8%",
    detail: "vs last week",
    direction: "down",
    tone: "positive",
    bars: [46, 62, 57, 52, 43, 38, 34],
  },
  {
    label: "SLA breaches",
    value: "37",
    delta: "8",
    detail: "since Monday",
    direction: "up",
    tone: "critical",
    bars: [28, 31, 42, 38, 54, 67, 61],
  },
  {
    label: "Median first response",
    value: "12m",
    delta: "2m",
    detail: "faster this week",
    direction: "down",
    tone: "positive",
    bars: [72, 66, 61, 49, 53, 42, 38],
  },
  {
    label: "CSAT risk accounts",
    value: "18",
    delta: "3",
    detail: "need review",
    direction: "up",
    tone: "warning",
    bars: [31, 36, 34, 48, 44, 57, 62],
  },
  {
    label: "Team utilization",
    value: "84%",
    delta: "4 pts",
    detail: "above target",
    direction: "up",
    tone: "warning",
    bars: [43, 48, 54, 62, 67, 72, 79],
  },
];

const statusOptions: Array<"All" | TicketStatus> = [
  "All",
  "At risk",
  "Queued",
  "In review",
  "Escalated",
  "Blocked",
  "Resolved",
];

function statusClass(status: TicketStatus) {
  return status.toLowerCase().replace(" ", "-");
}

function formatSla(minutes: number) {
  if (minutes < 0) return `${Math.abs(minutes)}m overdue`;
  if (minutes < 60) return `${minutes}m left`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m left`;
}

function SkeletonBlock({ className = "" }: { className?: string }) {
  return <span className={`skeleton ${className}`} aria-hidden="true" />;
}

function LoadingView() {
  return (
    <div className="loading-view" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading operational data</span>
      <section className="metrics-strip skeleton-strip">
        {metrics.map((metric) => (
          <div className="kpi" key={metric.label}>
            <SkeletonBlock className="skeleton-label" />
            <SkeletonBlock className="skeleton-value" />
            <SkeletonBlock className="skeleton-detail" />
          </div>
        ))}
      </section>
      <div className="overview-grid">
        <div className="panel skeleton-panel"><SkeletonBlock className="skeleton-chart" /></div>
        <div className="panel skeleton-panel"><SkeletonBlock className="skeleton-chart" /></div>
        <div className="panel skeleton-panel"><SkeletonBlock className="skeleton-chart" /></div>
      </div>
      <div className="panel skeleton-table">
        {Array.from({ length: 6 }).map((_, index) => (
          <SkeletonBlock className="skeleton-row" key={index} />
        ))}
      </div>
    </div>
  );
}

export default function OpsPulseDashboard() {
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<(typeof statusOptions)[number]>("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [regionFilter, setRegionFilter] = useState("All regions");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [sortAscending, setSortAscending] = useState(true);
  const [viewState, setViewState] = useState<ViewState>("live");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [chartRange, setChartRange] = useState("8h");
  const [toast, setToast] = useState<string | null>(null);

  const selectedTicket = tickets.find((ticket) => ticket.id === selectedTicketId) ?? null;

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedTicketId(null);
        setNotificationsOpen(false);
        setMobileNavOpen(false);
      }
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const filteredTickets = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    const filtered = tickets.filter((ticket) => {
      const searchMatch =
        !normalized ||
        [ticket.id, ticket.account, ticket.accountId, ticket.subject, ticket.owner.name]
          .join(" ")
          .toLowerCase()
          .includes(normalized);
      const statusMatch = statusFilter === "All" || ticket.status === statusFilter;
      const priorityMatch = priorityFilter === "All" || ticket.priority === priorityFilter;
      const regionMatch = regionFilter === "All regions" || ticket.region === regionFilter;
      return searchMatch && statusMatch && priorityMatch && regionMatch;
    });
    return [...filtered].sort((a, b) =>
      sortAscending ? a.slaLeftMinutes - b.slaLeftMinutes : b.slaLeftMinutes - a.slaLeftMinutes,
    );
  }, [priorityFilter, regionFilter, search, sortAscending, statusFilter, tickets]);

  const appliedFilters = [
    statusFilter !== "All" ? { label: statusFilter, clear: () => setStatusFilter("All") } : null,
    priorityFilter !== "All" ? { label: priorityFilter, clear: () => setPriorityFilter("All") } : null,
    regionFilter !== "All regions" ? { label: regionFilter, clear: () => setRegionFilter("All regions") } : null,
  ].filter(Boolean) as Array<{ label: string; clear: () => void }>;

  const visibleTickets = viewState === "empty" ? [] : filteredTickets;
  const allVisibleSelected =
    visibleTickets.length > 0 && visibleTickets.every((ticket) => selectedIds.has(ticket.id));

  function toggleAllVisible() {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (allVisibleSelected) visibleTickets.forEach((ticket) => next.delete(ticket.id));
      else visibleTickets.forEach((ticket) => next.add(ticket.id));
      return next;
    });
  }

  function toggleTicket(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function clearFilters() {
    setSearch("");
    setStatusFilter("All");
    setPriorityFilter("All");
    setRegionFilter("All regions");
  }

  function retryData() {
    setViewState("loading");
    window.setTimeout(() => {
      setViewState("live");
      setToast("Operational data refreshed");
    }, 900);
  }

  function updateStatus(ids: string[], status: TicketStatus) {
    setTickets((current) =>
      current.map((ticket) => (ids.includes(ticket.id) ? { ...ticket, status } : ticket)),
    );
    setToast(`${ids.length} ${ids.length === 1 ? "case" : "cases"} moved to ${status}`);
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to operational overview</a>

      <aside className={`sidebar ${mobileNavOpen ? "is-open" : ""}`} aria-label="Primary navigation">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true"><span /></span>
          <span className="brand-name">OpsPulse</span>
          <span className="environment-tag">PRO</span>
        </div>
        <nav className="nav-list">
          <p className="nav-label">Workspace</p>
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                className={`nav-item ${item.active ? "active" : ""}`}
                key={item.label}
                type="button"
                aria-current={item.active ? "page" : undefined}
                onClick={() => {
                  setMobileNavOpen(false);
                  if (!item.active) setToast(`${item.label} is available in the full workspace`);
                }}
              >
                <Icon size={17} strokeWidth={1.8} />
                <span>{item.label}</span>
                {item.count && <span className="nav-count">{item.count}</span>}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <div className="coverage-status">
            <span className="coverage-dot" aria-hidden="true" />
            <div><strong>Coverage healthy</strong><span>6 queues staffed</span></div>
          </div>
          <button className="nav-item support-link" type="button" onClick={() => setToast("Support center opened") }>
            <LifeBuoy size={17} />
            <span>Help & shortcuts</span>
            <kbd>?</kbd>
          </button>
        </div>
      </aside>

      {mobileNavOpen && (
        <button className="mobile-nav-backdrop" type="button" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />
      )}

      <div className="app-stage">
        <header className="topbar">
          <button className="icon-button mobile-menu" type="button" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)}>
            <Menu size={20} />
          </button>
          <div className="global-search">
            <Search size={17} aria-hidden="true" />
            <label className="sr-only" htmlFor="global-search">Search cases, accounts, or analysts</label>
            <input
              id="global-search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search cases, accounts, analysts…"
            />
            <span className="search-shortcut"><Command size={12} />K</span>
          </div>
          <div className="topbar-actions">
            <label className="workspace-select">
              <span className="sr-only">Workspace and region</span>
              <span className="workspace-icon" aria-hidden="true">OB</span>
              <select value={regionFilter} onChange={(event) => setRegionFilter(event.target.value)}>
                <option>All regions</option>
                <option>NA</option>
                <option>LATAM</option>
                <option>EMEA</option>
                <option>APAC</option>
              </select>
              <ChevronDown size={14} aria-hidden="true" />
            </label>
            <div className="notification-wrap">
              <button
                className="icon-button notification-button"
                type="button"
                aria-label="Notifications, 3 unread"
                aria-expanded={notificationsOpen}
                onClick={() => setNotificationsOpen((open) => !open)}
              >
                <Bell size={18} />
                <span className="notification-dot" />
              </button>
              {notificationsOpen && (
                <div className="notification-popover">
                  <div className="popover-header"><strong>Notifications</strong><span>3 unread</span></div>
                  <button type="button" onClick={() => { setSelectedTicketId("TKT-8842"); setNotificationsOpen(false); }}>
                    <span className="notice-icon critical"><ShieldAlert size={15} /></span>
                    <span><strong>Acme Cloud nearing breach</strong><small>18 minutes remaining · now</small></span>
                  </button>
                  <button type="button" onClick={() => setToast("Coverage plan opened") }>
                    <span className="notice-icon warning"><Users size={15} /></span>
                    <span><strong>NA queue coverage at risk</strong><small>11:00–12:00 gap · 8m ago</small></span>
                  </button>
                </div>
              )}
            </div>
            <button className="profile-button" type="button" aria-label="Open profile menu" onClick={() => setToast("Profile menu opened") }>
              <span className="avatar manager">DM</span>
              <span className="profile-copy"><strong>Daniel Mora</strong><small>Ops Manager</small></span>
              <ChevronDown size={14} />
            </button>
          </div>
        </header>

        <main id="main-content" className="main-content">
          <div className="page-heading">
            <div>
              <div className="eyebrow"><span className="live-dot" /> Live operation · Wed, Jul 15</div>
              <h1>Operational overview</h1>
              <p>Risk, coverage, and the next decisions your team needs to make.</p>
            </div>
            <div className="heading-actions">
              <label className="demo-state-select">
                <span className="sr-only">Preview UI state</span>
                <SlidersHorizontal size={15} />
                <select value={viewState} onChange={(event) => setViewState(event.target.value as ViewState)}>
                  <option value="live">Live view</option>
                  <option value="loading">Loading state</option>
                  <option value="empty">Empty state</option>
                  <option value="error">Error state</option>
                </select>
                <ChevronDown size={14} />
              </label>
              <button className="secondary-button" type="button" onClick={() => setToast("Reporting window: Jul 8–15") }>
                <CalendarDays size={16} /> Last 7 days <ChevronDown size={14} />
              </button>
              <button className="icon-button bordered" type="button" aria-label="Refresh data" onClick={retryData}>
                <RefreshCw size={17} />
              </button>
            </div>
          </div>

          {viewState === "loading" && <LoadingView />}

          {viewState === "error" && (
            <section className="state-panel error-state" aria-live="assertive">
              <span className="state-icon error"><WifiOff size={22} /></span>
              <div><h2>We couldn’t refresh the live operation</h2><p>The last successful sync was at 10:37 BRT. Your filters are safe.</p></div>
              <button className="primary-button" type="button" onClick={retryData}><RotateCcw size={16} /> Retry connection</button>
            </section>
          )}

          {(viewState === "live" || viewState === "empty") && (
            <>
              {viewState === "live" && (
                <section className="stale-banner" aria-label="Stale data warning">
                  <AlertCircle size={17} />
                  <div><strong>Case events are delayed by ~4 minutes</strong><span>US-East connector is recovering; SLA timers remain authoritative.</span></div>
                  <button type="button" onClick={() => setToast("Connector incident INC-4827 opened")}>View incident <ArrowRight size={14} /></button>
                </section>
              )}

              <section className="metrics-strip" aria-label="Key operational metrics">
                {metrics.map((metric) => (
                  <article className="kpi" key={metric.label}>
                    <div className="kpi-label">{metric.label}</div>
                    <div className="kpi-main">
                      <strong>{viewState === "empty" ? "0" : metric.value}</strong>
                      <div className={`spark-bars ${metric.tone}`} aria-hidden="true">
                        {metric.bars.map((height, index) => <span key={index} style={{ height: `${height}%` }} />)}
                      </div>
                    </div>
                    <div className={`kpi-delta ${metric.tone}`}>
                      {metric.direction === "down" ? <ArrowDownRight size={14} /> : <ArrowUpRight size={14} />}
                      <strong>{viewState === "empty" ? "—" : metric.delta}</strong>
                      <span>{metric.detail}</span>
                    </div>
                  </article>
                ))}
              </section>

              {viewState === "empty" ? (
                <section className="state-panel empty-state">
                  <span className="state-icon success"><CheckCircle2 size={24} /></span>
                  <div><h2>Queue cleared for this workspace</h2><p>No active cases match the current reporting window. New cases will appear here automatically.</p></div>
                  <button className="secondary-button" type="button" onClick={() => setViewState("live")}>Restore demo data</button>
                </section>
              ) : (
                <>
                  <section className="overview-grid">
                    <article className="panel trend-panel">
                      <div className="panel-header">
                        <div><span className="panel-kicker">SLA health</span><h2>Attainment trend</h2></div>
                        <div className="segmented" aria-label="Chart range">
                          {["8h", "24h", "7d"].map((range) => (
                            <button key={range} type="button" aria-pressed={chartRange === range} onClick={() => setChartRange(range)}>{range}</button>
                          ))}
                        </div>
                      </div>
                      <div className="chart-summary">
                        <strong>96.1%</strong><span className="positive"><ArrowUpRight size={14} /> 1.2 pts</span><small>since 09:00</small>
                      </div>
                      <div className="chart-wrap" role="img" aria-label="SLA attainment rose from 94.9 percent at 9 AM to 96.1 percent now, below the 97 percent target.">
                        <Suspense fallback={<SkeletonBlock className="chart-module-skeleton" />}>
                          <OperationalChart variant="sla" />
                        </Suspense>
                      </div>
                      <p className="chart-insight"><CircleAlert size={14} /> 18 cases are within 90 minutes of breach.</p>
                    </article>

                    <article className="panel load-panel">
                      <div className="panel-header">
                        <div><span className="panel-kicker">Team coverage</span><h2>Analyst load</h2></div>
                        <button className="text-button" type="button" onClick={() => setToast("Analyst capacity report opened")}>View team <ArrowRight size={14} /></button>
                      </div>
                      <div className="load-legend"><span><i className="legend-active" /> Active cases</span><span>Recommended max: 80%</span></div>
                      <div className="load-chart" role="img" aria-label="Maya Chen is at 92 percent utilization, Rafael Costa 84, Priya Shah 76, and Jordan Lee 68.">
                        <Suspense fallback={<SkeletonBlock className="chart-module-skeleton" />}>
                          <OperationalChart variant="load" />
                        </Suspense>
                      </div>
                      <div className="capacity-callout"><span className="avatar small">MC</span><div><strong>Maya is above capacity</strong><span>Move 4 P2 cases before 11:00.</span></div><button type="button" onClick={() => { setStatusFilter("Queued"); setToast("Showing cases ready to reassign"); }}>Rebalance</button></div>
                    </article>

                    <article className="panel action-panel">
                      <div className="panel-header">
                        <div><span className="panel-kicker">Decision queue</span><h2>Act next</h2></div>
                        <span className="action-count">3 open</span>
                      </div>
                      <div className="priority-list">
                        {priorityActions.map((action, index) => (
                          <button key={action.id} type="button" onClick={() => index === 0 ? setSelectedTicketId("TKT-8842") : setToast(`${action.label} opened`)}>
                            <span className={`priority-rank ${action.tone}`}>{index + 1}</span>
                            <span className="priority-copy"><strong>{action.label}</strong><small>{action.meta}</small></span>
                            <ArrowRight size={15} />
                          </button>
                        ))}
                      </div>
                      <button className="all-actions-link" type="button" onClick={() => setToast("Full action queue opened")}>Open all recommended actions <ArrowRight size={14} /></button>
                    </article>
                  </section>

                  <section className="panel table-panel" aria-labelledby="priority-queue-title">
                    <div className="table-title-row">
                      <div><span className="panel-kicker">Operational queue</span><h2 id="priority-queue-title">Priority cases</h2><p>Sorted by time remaining to the next SLA target.</p></div>
                      <div className="table-title-actions">
                        <button className="secondary-button compact" type="button" onClick={() => setToast("Queue export prepared") }><ExternalLink size={14} /> Export</button>
                        <button className="primary-button compact" type="button" onClick={() => setToast("New case form opened") }><TicketCheck size={15} /> New case</button>
                      </div>
                    </div>

                    <div className="table-toolbar">
                      <label className="table-search">
                        <Search size={15} />
                        <span className="sr-only">Search priority cases</span>
                        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search queue…" />
                        {search && <button type="button" aria-label="Clear search" onClick={() => setSearch("")}><X size={14} /></button>}
                      </label>
                      <label className="filter-select">
                        <span className="sr-only">Filter by status</span><ListFilter size={15} />
                        <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as (typeof statusOptions)[number])}>
                          {statusOptions.map((status) => <option key={status}>{status === "All" ? "All statuses" : status}</option>)}
                        </select><ChevronDown size={13} />
                      </label>
                      <label className="filter-select">
                        <span className="sr-only">Filter by priority</span><Filter size={15} />
                        <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
                          <option value="All">All priorities</option><option>P0</option><option>P1</option><option>P2</option><option>P3</option>
                        </select><ChevronDown size={13} />
                      </label>
                      <div className="applied-filters" aria-label="Applied filters">
                        {appliedFilters.map((filter) => (
                          <button key={filter.label} type="button" onClick={filter.clear}>{filter.label} <X size={12} /></button>
                        ))}
                      </div>
                      <button className="icon-button bordered toolbar-more" type="button" aria-label="More filters" onClick={() => setToast("Advanced filters opened") }><SlidersHorizontal size={16} /></button>
                    </div>

                    {selectedIds.size > 0 && (
                      <div className="bulk-bar" aria-live="polite">
                        <strong>{selectedIds.size} selected</strong><span className="bulk-separator" />
                        <button type="button" onClick={() => { setToast("Assignment menu opened"); }}>Assign owner</button>
                        <button type="button" onClick={() => updateStatus([...selectedIds], "Escalated")}>Escalate selected</button>
                        <button className="bulk-clear" type="button" onClick={() => setSelectedIds(new Set())}>Clear selection</button>
                      </div>
                    )}

                    {visibleTickets.length === 0 ? (
                      <div className="no-results">
                        <span className="state-icon"><Search size={21} /></span>
                        <h3>No cases match these filters</h3>
                        <p>Try removing a filter or searching by account ID.</p>
                        <button className="secondary-button" type="button" onClick={clearFilters}>Clear all filters</button>
                      </div>
                    ) : (
                      <>
                        <div className="table-scroll">
                          <table>
                            <thead><tr>
                              <th className="checkbox-cell"><input type="checkbox" aria-label="Select all visible cases" checked={allVisibleSelected} onChange={toggleAllVisible} /></th>
                              <th>Case / account</th><th>Status</th><th>Priority</th><th>Owner</th><th>Region</th>
                              <th><button className="sort-button" type="button" onClick={() => setSortAscending((value) => !value)}>SLA target <ChevronsUpDown size={13} /><span className="sr-only">{sortAscending ? "ascending" : "descending"}</span></button></th>
                              <th>Updated</th><th><span className="sr-only">Actions</span></th>
                            </tr></thead>
                            <tbody>
                              {visibleTickets.map((ticket) => (
                                <tr key={ticket.id} className={selectedIds.has(ticket.id) ? "selected" : ""} tabIndex={0} onClick={() => setSelectedTicketId(ticket.id)} onKeyDown={(event) => { if (event.key === "Enter") setSelectedTicketId(ticket.id); }}>
                                  <td className="checkbox-cell" onClick={(event) => event.stopPropagation()}><input type="checkbox" aria-label={`Select ${ticket.id}`} checked={selectedIds.has(ticket.id)} onChange={() => toggleTicket(ticket.id)} /></td>
                                  <td><div className="case-cell"><strong>{ticket.id}</strong><span>{ticket.subject}</span><small>{ticket.account} · {ticket.accountId}</small></div></td>
                                  <td><span className={`status-badge ${statusClass(ticket.status)}`}><i />{ticket.status}</span></td>
                                  <td><span className={`priority-badge ${ticket.priority.toLowerCase()}`}>{ticket.priority}</span></td>
                                  <td><div className="owner-cell"><span className="avatar small" style={{ background: ticket.owner.color }}>{ticket.owner.initials}</span><span>{ticket.owner.name}</span></div></td>
                                  <td><span className="region-label">{ticket.region}</span></td>
                                  <td><span className={`sla-time ${ticket.slaLeftMinutes < 30 ? "critical" : ticket.slaLeftMinutes < 90 ? "warning" : ""}`}><Clock3 size={14} />{formatSla(ticket.slaLeftMinutes)}</span></td>
                                  <td><div className="updated-cell"><span>{ticket.updated}</span><small>{ticket.updatedAt.split(" · ")[1]}</small></div></td>
                                  <td onClick={(event) => event.stopPropagation()}><button className="icon-button row-action" type="button" aria-label={`Open actions for ${ticket.id}`} onClick={() => setSelectedTicketId(ticket.id)}><MoreHorizontal size={17} /></button></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <div className="mobile-case-list">
                          {visibleTickets.map((ticket) => (
                            <article key={ticket.id} className="mobile-case-card" onClick={() => setSelectedTicketId(ticket.id)}>
                              <div className="mobile-case-top"><label onClick={(event) => event.stopPropagation()}><input type="checkbox" aria-label={`Select ${ticket.id}`} checked={selectedIds.has(ticket.id)} onChange={() => toggleTicket(ticket.id)} /></label><strong>{ticket.id}</strong><span className={`priority-badge ${ticket.priority.toLowerCase()}`}>{ticket.priority}</span><span className={`status-badge ${statusClass(ticket.status)}`}><i />{ticket.status}</span></div>
                              <h3>{ticket.subject}</h3><p>{ticket.account} · {ticket.accountId} · {ticket.owner.name}</p>
                              <div className="mobile-case-meta"><span className={`sla-time ${ticket.slaLeftMinutes < 30 ? "critical" : ticket.slaLeftMinutes < 90 ? "warning" : ""}`}><Clock3 size={14} />{formatSla(ticket.slaLeftMinutes)}</span><span className="owner-cell"><span className="avatar small" style={{ background: ticket.owner.color }}>{ticket.owner.initials}</span><span>{ticket.owner.name}</span></span></div>
                              <div className="mobile-next-action"><strong>Next:</strong> {ticket.nextAction}</div>
                            </article>
                          ))}
                        </div>

                        <div className="table-footer"><span>Showing 1–{visibleTickets.length} of 1,284 cases</span><div className="pagination"><button type="button" disabled>Previous</button><button type="button" aria-current="page">1</button><button type="button">2</button><button type="button">3</button><span>…</span><button type="button">161</button><button type="button">Next</button></div></div>
                      </>
                    )}
                  </section>
                </>
              )}
            </>
          )}
        </main>
      </div>

      {selectedTicket && (
        <>
          <button className="drawer-backdrop" type="button" aria-label="Close case detail" onClick={() => setSelectedTicketId(null)} />
          <aside className="detail-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
            <div className="drawer-header">
              <div><div className="drawer-id"><span className={`priority-badge ${selectedTicket.priority.toLowerCase()}`}>{selectedTicket.priority}</span><span>{selectedTicket.id}</span><span className={`status-badge ${statusClass(selectedTicket.status)}`}><i />{selectedTicket.status}</span></div><h2 id="drawer-title">{selectedTicket.subject}</h2><p>{selectedTicket.account} · {selectedTicket.accountId}</p></div>
              <button className="icon-button bordered" type="button" aria-label="Close details" autoFocus onClick={() => setSelectedTicketId(null)}><X size={18} /></button>
            </div>
            <div className="drawer-actions">
              <button className="primary-button" type="button" disabled={selectedTicket.status === "Escalated"} onClick={() => updateStatus([selectedTicket.id], "Escalated")}><ShieldAlert size={16} />{selectedTicket.status === "Escalated" ? "Escalated" : "Escalate case"}</button>
              <button className="secondary-button" type="button" onClick={() => setToast(`Owner menu opened for ${selectedTicket.id}`)}>Reassign</button>
              <button className="icon-button bordered" type="button" aria-label="More case actions"><MoreHorizontal size={17} /></button>
            </div>
            <div className="drawer-scroll">
              <section className={`sla-callout ${selectedTicket.slaLeftMinutes < 0 ? "breached" : ""}`}>
                <div><Clock3 size={18} /><span><small>Next response SLA</small><strong>{formatSla(selectedTicket.slaLeftMinutes)}</strong></span></div><span className="sla-id">SLA-1093</span>
              </section>
              <section className="next-action-block"><span className="next-action-icon"><ArrowRight size={17} /></span><div><small>Recommended next action</small><strong>{selectedTicket.nextAction}</strong></div></section>
              <section className="drawer-section"><h3>Case summary</h3><p className="summary-copy">{selectedTicket.summary}</p><dl className="detail-grid"><div><dt>Owner</dt><dd><span className="avatar small" style={{ background: selectedTicket.owner.color }}>{selectedTicket.owner.initials}</span>{selectedTicket.owner.name}</dd></div><div><dt>Region</dt><dd>{selectedTicket.region}</dd></div><div><dt>Plan</dt><dd>{selectedTicket.tier}</dd></div><div><dt>Account ARR</dt><dd>{selectedTicket.arr}</dd></div><div><dt>Channel</dt><dd>{selectedTicket.channel}</dd></div><div><dt>Category</dt><dd>{selectedTicket.category}</dd></div><div><dt>Health score</dt><dd><span className={`health-score ${selectedTicket.healthScore < 65 ? "risk" : ""}`}>{selectedTicket.healthScore}</span> / 100</dd></div><div><dt>CSAT</dt><dd>{selectedTicket.csat}</dd></div></dl></section>
              <section className="drawer-section timeline-section"><div className="section-title-row"><h3>Activity</h3><button type="button" onClick={() => setToast("Full audit log opened")}>Full audit log <ExternalLink size={13} /></button></div><ol className="timeline">{timeline.map((event) => <li key={event.title} className={event.tone}><span className="timeline-marker" /><div><strong>{event.title}</strong><p>{event.detail}</p><time>{event.time}</time></div></li>)}</ol></section>
              <section className="restricted-action"><LockKeyhole size={17} /><div><strong>Issue service credit</strong><span>Requires Billing Admin permission</span></div><button type="button" disabled title="You need Billing Admin permission">Locked</button></section>
            </div>
          </aside>
        </>
      )}

      {toast && <div className="toast" role="status"><Check size={16} /><span>{toast}</span><button type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}><X size={14} /></button></div>}
    </div>
  );
}
