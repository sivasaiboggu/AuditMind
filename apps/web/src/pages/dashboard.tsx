import { jobStatusNotice } from '../lib/job-status';
import { averageCompletedRisk, boundedRiskScore, buildTrendData, compareRiskScores, countByRiskBucket, countHighRiskCompleted, matchesRiskFilter, riskBucket } from '../lib/dashboard';
import { workspaceGuard } from '../lib/workspace-guard';
import { reviewQueueState } from '../lib/review';
import { authenticatedFetch } from '../lib/api';
import { useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useContractStore } from '../store/contractStore';
import { useAuth } from '../lib/auth-context';
import { useToast } from '../hooks/useToast';
import { Navbar } from '../components/Navbar';
import { ReviewProgress } from '../components/ReviewProgress';
import { ToastViewport } from '../components/ToastViewport';
import { Badge, Button, EmptyState, Skeleton } from '../components/ui';
import { supabase } from '../lib/supabase';
import { Plus, Trash2, Search, X, RefreshCw, FileText } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import type { Contract } from '@auditmind/shared-types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

type RiskFilter = 'all' | 'critical' | 'high' | 'medium' | 'low';

const statuses = [['all', 'All statuses'], ['completed', 'Analyzed'], ['processing', 'Analyzing'], ['failed', 'Failed'], ['queued', 'Queued']] as const;
const riskLevels = ['Critical', 'High', 'Medium', 'Low'] as const;
const sortOptions = [['date-desc', 'Newest first'], ['date-asc', 'Oldest first'], ['risk-desc', 'Highest risk'], ['risk-asc', 'Lowest risk'], ['name-asc', 'Name A–Z']] as const;
const queues = [['all', 'All contracts'], ['to-review', 'To review'], ['reviewed', 'Decisions recorded'], ['analysis', 'Analysis status']] as const;
type Queue = typeof queues[number][0];
const riskColors = { critical: 'text-risk-critical', high: 'text-risk-high', medium: 'text-risk-medium', low: 'text-risk-low' } as const;
const number = new Intl.NumberFormat();
const dateFormat = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { contracts, setContracts, setActiveContract } = useContractStore();
  const [notification, setNotification] = useState<string | null>(null);
  const { toasts, addToast, removeToast } = useToast();

  const [refreshVersion, setRefreshVersion] = useState(0);

  // First-load state: distinguishes "no contracts yet" from "still fetching".
  const [loadStatus, setHasLoaded] = useState<'loading' | 'ready' | 'error'>('loading');
  const hasLoaded = loadStatus !== 'loading';

  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const statusFilter = statuses.find(([value]) => value === params.get('status'))?.[0] ?? 'all';
  const riskParam = params.get('risk');
  const riskFilter = riskLevels.some((level) => level.toLowerCase() === riskParam) ? riskParam as RiskFilter : 'all';
  const sortBy = sortOptions.find(([value]) => value === params.get('sort'))?.[0] ?? 'date-desc';
  const queue = queues.find(([value]) => value === params.get('queue'))?.[0] ?? 'all';

  function updateFilters(changes: Record<string, string>, replace = false) {
    // Browser history updates before the router renders the new search params.
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace, preventScrollReset: true });
  }

  // Inline delete confirmation (replaces window.confirm()).
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const listRead = useRef(0);
  const mounted = useRef(false);

  useEffect(() => {
    let disposed = false;
    mounted.current = true;
    const ownerCurrent = workspaceGuard();
    const current = () => !disposed && ownerCurrent();
    setNotification(null);
    const fetchContracts = async () => {
      const read = ++listRead.current;
      try {
        const response = await authenticatedFetch(`${API_URL}/contracts`);
        if (!current() || read !== listRead.current) return;
        if (!response.ok) throw new Error('Contract list unavailable.');
        const data = await response.json();
        if (current() && read === listRead.current) {
          setContracts(data);
          setHasLoaded('ready');
        }
      } catch {
        if (current() && read === listRead.current) {
          setHasLoaded('error');
        }
      }
    };
    void fetchContracts();
    const channel = supabase?.channel(`contracts-${user?.id || 'demo'}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'contracts',
        ...(user?.id ? { filter: `user_id=eq.${user.id}` } : {}) }, payload => {
        if (!current()) return;
        void fetchContracts();
        const doc = payload.new as any;
        if (doc?.user_id !== user?.id) return;
        if (payload.eventType === 'INSERT') setNotification(`Queued for analysis: ${doc.name}`);
        else if (payload.eventType === 'UPDATE' && doc.status === 'completed') setNotification(`${doc.name} is ready to review.`);
        else if (payload.eventType === 'UPDATE' && doc.status === 'failed') setNotification(`Analysis failed for ${doc.name}. Check the contract status.`);
      }).subscribe();
    return () => {
      disposed = true;
      mounted.current = false;
      ++listRead.current;
      if (channel) void supabase?.removeChannel(channel);
    };
  }, [user?.id, setContracts, refreshVersion]);

  // Compute stats based on active database entries
  const completedContracts = contracts.filter(c => c.status === 'completed');
  // Same buckets as the distribution chart and the risk filter: high risk
  // is high or critical (>= 50), counted among completed analyses only,
  // the card captions this "of N analysed", so a processing or failed
  // contract must never count even if it ever carries a score.
  const highRiskContracts = countHighRiskCompleted(contracts);
  const avgRiskScore = averageCompletedRisk(contracts);

  const trendData = useMemo(() => buildTrendData(contracts), [contracts]);

  const riskCounts = useMemo(() => countByRiskBucket(contracts), [contracts]);
  const queueCounts = contracts.reduce((counts, contract) => {
    counts[reviewQueueState(contract)] += 1;
    return counts;
  }, { 'to-review': 0, reviewed: 0, analysis: 0 });
  // Client-side search / filter / sort (kept below the stats block so the
  // workspace-client test harness can evaluate the fetch effect in isolation).
  const filteredContracts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = contracts.filter((c) => {
      if (queue !== 'all' && reviewQueueState(c) !== queue) return false;
      if (q && !c.name.toLowerCase().includes(q)) return false;
      if (statusFilter !== 'all') {
        if (statusFilter === 'queued') {
          if (['completed', 'processing', 'failed'].includes(c.status)) return false;
        } else if (c.status !== statusFilter) {
          return false;
        }
      }
      if (riskFilter !== 'all' && !matchesRiskFilter(c, riskFilter)) return false;
      return true;
    });
    const byDate = (a: Contract, b: Contract) =>
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    switch (sortBy) {
      case 'date-asc': return [...filtered].sort(byDate);
      case 'risk-desc': return [...filtered].sort((a, b) => compareRiskScores(a.overallRiskScore, b.overallRiskScore, 'desc'));
      case 'risk-asc': return [...filtered].sort((a, b) => compareRiskScores(a.overallRiskScore, b.overallRiskScore, 'asc'));
      case 'name-asc': return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
      case 'date-desc':
      default: return [...filtered].sort((a, b) => byDate(b, a));
    }
  }, [contracts, queue, query, statusFilter, riskFilter, sortBy]);

  const filtersActive = query.trim() !== '' || statusFilter !== 'all' || riskFilter !== 'all' || sortBy !== 'date-desc';

  const resetFilters = { q: '', status: '', risk: '', sort: '' };
  const clearFilters = () => updateFilters(resetFilters);
  const changeQueue = (next: Queue) => updateFilters({ ...resetFilters, queue: next === 'all' ? '' : next });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge tone="success">Analyzed</Badge>;
      case 'processing':
        return <Badge tone="info">Analyzing</Badge>;
      case 'failed':
        return <Badge tone="danger">Failed</Badge>;
      default:
        return <Badge tone="neutral">Queued</Badge>;
    }
  };

  const handleSelectContract = (contract: Contract) => {
    setActiveContract(contract);
    navigate(`/contract/${contract.id}`);
  };

  const handleDeleteContract = async (id: string) => {
    const ownerCurrent = workspaceGuard();
    const current = () => mounted.current && ownerCurrent();
    setDeletingId(id);
    ++listRead.current;
    try {
      const response = await authenticatedFetch(`${API_URL}/contracts/${id}`, {
        method: 'DELETE'
      });
      if (!current()) return;
      ++listRead.current;
      if (response.ok) {
        setContracts(useContractStore.getState().contracts.filter(c => c.id !== id));
        addToast('Contract deleted.', 'success');
      } else {
        const errData = await response.json().catch(() => ({}));
        if (!current()) return;
        addToast(`Delete failed: ${errData.error || 'Could not delete contract.'}`, 'error');
      }
    } catch {
      if (!current()) return;
      console.error('Contract deletion could not be confirmed.');
      addToast('Could not delete the contract. Check your connection and try again.', 'error');
    } finally {
      setDeletingId(null);
      setConfirmingDeleteId(null);
    }
  };

  const handleRefresh = () => {
    if (contracts.length === 0) setHasLoaded('loading');
    setRefreshVersion(value => value + 1);
    if (contracts.length > 0) addToast('Refreshing contracts…', 'info');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const demo = !supabase;

  return (
    <div className="min-h-screen workspace-shell">
      <Navbar onLogout={handleLogout} showUpload={false} />
      <main id="main-content" tabIndex={-1} className="frame workspace-width page-stack desk-home">
        <header className="workspace-title desk-masthead">
          <div>
            <h1 className="page-title">Contracts</h1>
            <p className="lede mt-3">Review contract findings and record a decision for each clause.</p>
          </div>
          <Link to="/upload" className="action action-primary"><Plus size={18} aria-hidden="true" /> Upload contract</Link>
        </header>

        {notification && !demo && (
          <div className="margin-note flex flex-wrap items-center justify-between gap-2 px-4">
            <p role="status" className="reading text-text-secondary">{notification}</p>
            <Button variant="ghost" onClick={() => setNotification(null)}>Dismiss</Button>
          </div>
        )}

        {loadStatus === 'error' && contracts.length > 0 && (
          <p className="margin-note reading text-text-secondary" role="alert">Could not refresh contracts. Check your connection and select Refresh.</p>
        )}

        <div className="ledger-layout">
          <section className="sheet ledger" aria-labelledby="register-title">
            <div className="ledger-header">
              <div className="ledger-heading">
                <h2 id="register-title" className="text-xl font-semibold tracking-tight">Review queue</h2>
                {hasLoaded && !demo && <p className="supporting-text tnum" role="status">{number.format(filteredContracts.length)}{filtersActive ? ` of ${number.format(contracts.length)}` : ''} contracts</p>}
              </div>
              {(loadStatus === 'ready' || contracts.length > 0) && !demo && <Button variant="ghost" size="sm" onClick={handleRefresh} aria-label="Refresh contracts"><RefreshCw size={16} aria-hidden="true" /> Refresh</Button>}
            </div>

            {hasLoaded && contracts.length > 0 && (
              <div className="queue-switch" role="group" aria-label="Review queue">
                {queues.map(([value, label]) => (
                  <button key={value} type="button" aria-pressed={queue === value} onClick={() => changeQueue(value)}>
                    {label} <span aria-hidden="true">{number.format(value === 'all' ? contracts.length : queueCounts[value])}</span>
                  </button>
                ))}
              </div>
            )}

            {hasLoaded && contracts.length > 0 && (
              <div className="ledger-filters">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} aria-hidden="true" />
                  <input type="search" value={query} onChange={(e) => updateFilters({ q: e.target.value }, true)}
                    placeholder="Search contracts by name" aria-label="Search contracts by name" className="field pl-9" />
                </div>
                <div className="filter-controls">
                  <select value={statusFilter} onChange={(e) => updateFilters({ status: e.target.value === 'all' ? '' : e.target.value })} aria-label="Filter by status" className="field">
                    {statuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                  <select value={riskFilter} onChange={(e) => updateFilters({ risk: e.target.value === 'all' ? '' : e.target.value })} aria-label="Filter by risk level" className="field">
                    <option value="all">All risk levels</option>
                    {riskLevels.map((level) => <option key={level} value={level.toLowerCase()}>{level}</option>)}
                  </select>
                  <select value={sortBy} onChange={(e) => updateFilters({ sort: e.target.value === 'date-desc' ? '' : e.target.value })} aria-label="Sort contracts" className="field">
                    {sortOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                  {filtersActive && <Button variant="ghost" size="sm" onClick={clearFilters}><X size={14} aria-hidden="true" /> Clear filters</Button>}
                </div>
              </div>
            )}

            {!hasLoaded ? (
              <div className="space-y-4 p-6" aria-busy="true" role="status">
                <p className="text-text-secondary">Loading contracts…</p>
                {[0, 1, 2].map((index) => <Skeleton key={index} className="h-8 w-full" />)}
              </div>
            ) : demo ? (
              <EmptyState icon={<FileText size={20} />} title="You’re in the local demo"
                description="This installation has no sign-in provider. Connect one to upload a contract and keep its review."
              />
            ) : contracts.length === 0 ? (
              loadStatus === 'error' ? (
                <EmptyState title="Contracts are unavailable" description="Check your connection and try again."
                  action={<Button variant="outline" onClick={handleRefresh}>Refresh</Button>} />
              ) : (
                <EmptyState icon={<FileText size={20} />} title="No contracts yet"
                  description="Upload an agreement to start your first review."
                  action={<Link className="action action-outline" to="/upload">Upload contract</Link>} />
              )
            ) : filteredContracts.length === 0 ? (
              <EmptyState icon={<Search size={20} />} title="No matching contracts"
                description="Change the search or clear the filters."
                  action={!filtersActive && <Button variant="outline" onClick={() => changeQueue('all')}>Show all contracts</Button>} />
            ) : (
              <ul className="ledger-rows" aria-label="Contracts">
                {filteredContracts.map((contract) => {
                  const completed = contract.status === 'completed';
                  const deleting = confirmingDeleteId === contract.id;
                  const notice = jobStatusNotice(contract);
                  const riskScore = boundedRiskScore(contract.overallRiskScore);
                  const risk = riskBucket(contract.overallRiskScore);
                  return (
                    <li className="ledger-row" key={contract.id}>
                      <div className="ledger-file">
                        <FileText size={18} aria-hidden="true" />
                        <div className="min-w-0">
                          {completed ? (
                            <Link to={`/contract/${contract.id}`} className="ledger-name" onClick={(event) => {
                              if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey) {
                                event.preventDefault();
                                handleSelectContract(contract);
                              }
                            }}>
                              {contract.name}
                            </Link>
                          ) : <p className="ledger-name">{contract.name}</p>}
                          <p className="mt-1 break-words text-sm text-text-muted" title={contract.id}>
                            <time dateTime={contract.createdAt}>{Number.isFinite(Date.parse(contract.createdAt)) ? dateFormat.format(new Date(contract.createdAt)) : 'Date unavailable'}</time>
                            <span className="ml-2 font-mono text-xs">{contract.id.slice(0, 8)}</span>
                          </p>
                          {notice && <p className="mt-2 text-sm text-risk-medium">{notice}</p>}
                        </div>
                      </div>
                      <div className="ledger-status">
                        {getStatusBadge(contract.status)}
                        {completed && riskScore !== null && <span className={`ledger-score tnum ${riskColors[risk]}`}><strong>{number.format(riskScore)} / 100</strong><span>{risk[0].toUpperCase()}{risk.slice(1)} risk</span></span>}
                        {contract.reviewProgress && <ReviewProgress {...contract.reviewProgress} />}
                      </div>
                      {deleting ? (
                        <div className="ledger-delete flex flex-wrap items-center gap-2" role="group" aria-label={`Confirm deletion of ${contract.name}`}>
                          <span className="text-sm text-risk-critical">Delete this contract?</span>
                          <Button size="sm" variant="danger" disabled={deletingId === contract.id} onClick={() => void handleDeleteContract(contract.id)}>
                            {deletingId === contract.id ? 'Deleting…' : 'Delete'}
                          </Button>
                          <Button size="sm" variant="ghost" disabled={deletingId === contract.id} onClick={() => setConfirmingDeleteId(null)}>Cancel</Button>
                        </div>
                      ) : (
                        <button type="button" className="icon-control hover:text-risk-critical" aria-label={`Delete ${contract.name}`}
                          onClick={() => setConfirmingDeleteId(contract.id)}><Trash2 size={17} aria-hidden="true" /></button>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {hasLoaded && contracts.length > 0 && (
            <aside className="ledger-aside" aria-label="Risk overview">
              <section aria-labelledby="totals-title">
                <h2 id="totals-title" className="text-xl font-semibold">Workspace totals</h2>
                <dl className="ledger-metrics">
                  <div><dt>Contracts</dt><dd>{number.format(contracts.length)}</dd><dd className="metric-meta">{number.format(completedContracts.length)} analyzed</dd></div>
                  <div><dt>High or critical</dt><dd>{number.format(highRiskContracts)}</dd><dd className="metric-meta">Of {number.format(completedContracts.length)} analyzed</dd></div>
                  <div><dt>In analysis</dt><dd>{number.format(contracts.filter((c) => c.status === 'processing').length)}</dd></div>
                  <div><dt>Average score</dt><dd className={avgRiskScore === null ? 'metric-unavailable' : undefined}>{avgRiskScore === null ? 'Unavailable' : number.format(avgRiskScore)}</dd>{avgRiskScore !== null && <dd className="metric-meta">Out of 100</dd>}</div>
                </dl>
              </section>
              <section aria-labelledby="distribution-title">
                <h2 id="distribution-title" className="text-xl font-semibold tracking-tight">Risk distribution</h2>
                <p className="mt-1 text-sm text-text-muted">Analyzed contracts by risk level.</p>
                <dl className="mt-4 grid gap-3">
                  {riskLevels.map((label) => {
                    const key = label.toLowerCase() as Exclude<RiskFilter, 'all'>;
                    const count = riskCounts[key];
                    return (
                      <div className="distribution-row" key={label}>
                        <dt className="text-sm font-medium">{label}</dt>
                        <dd className="risk-bar" aria-hidden="true"><span style={{ transform: `scaleX(${count / Math.max(completedContracts.length, 1)})`, background: `var(--risk-${key})` }} /></dd>
                        <dd className="font-mono text-xs tnum">{number.format(count)}</dd>
                      </div>
                    );
                  })}
                </dl>
              </section>
              <section aria-labelledby="trend-title">
                <h2 id="trend-title" className="text-xl font-semibold tracking-tight">Risk over time</h2>
                <p className="mt-1 text-sm text-text-muted">Average score by upload month.</p>
                {trendData.some((point) => point.avgRisk !== null) ? (
                  <>
                    <div className="ledger-chart mt-4 w-full" aria-hidden="true">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={trendData} margin={{ left: -28, right: 8, top: 8 }}>
                          <CartesianGrid stroke="var(--rule)" vertical={false} />
                          <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                          <YAxis stroke="var(--text-muted)" ticks={[0, 50, 100]} domain={[0, 100]} fontSize={11} tickLine={false} axisLine={false} />
                          <Tooltip formatter={(value) => [value, 'Average score']} isAnimationActive={false} contentStyle={{ background: 'var(--bg-panel)', borderColor: 'var(--rule)' }}
                            labelStyle={{ color: 'var(--text-primary)' }} itemStyle={{ color: 'var(--text-secondary)' }} />
                          <Line dataKey="avgRisk" stroke="var(--accent)" strokeWidth={2} isAnimationActive={false} connectNulls={false} dot={{ r: 3, fill: 'var(--accent)' }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <details className="mt-2 text-sm text-text-secondary">
                      <summary className="cursor-pointer">Monthly scores</summary>
                      <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
                        {trendData.map(({ name, avgRisk }) => <div className="contents" key={name}><dt>{name}</dt><dd>{avgRisk === null ? 'No reviews' : `${number.format(avgRisk)} / 100`}</dd></div>)}
                      </dl>
                    </details>
                  </>
                ) : <p className="mt-4 text-sm text-text-secondary">No completed reviews in the past six months.</p>}
              </section>
            </aside>
          )}
        </div>
      </main>
      <ToastViewport toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
