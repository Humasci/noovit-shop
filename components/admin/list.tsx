import Link from 'next/link';
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from 'lucide-react';
import { btnSm, inputCls } from '@/components/admin/ui';

// Shared search + sort for admin lists (4 Dec, owner: "the same sort and search everywhere it's needed").
// Everything lives in the URL (?q=…&sort=…&dir=…, plus each page's own filters), so views can be bookmarked and server
// pages need no client code. Clicking a column header sorts by it; clicking again reverses.

export type ListParams = Record<string, string | undefined>;
const NOT_KEPT = ['msg', 'page'];

export function listHref(base: string, params: ListParams, over: ListParams = {}) {
  const next: ListParams = { ...params, msg: undefined, page: undefined, ...over };
  const qs = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]).toString();
  return `${base}${qs ? `?${qs}` : ''}`;
}

export function sortState<K extends string>(params: ListParams, keys: readonly K[], fallback?: { sort: K; dir: 'asc' | 'desc' }) {
  const sort = keys.find((k) => k === params.sort);
  if (!sort) return { sort: fallback?.sort, dir: fallback?.dir ?? 'asc', explicit: false };
  return { sort, dir: params.dir === 'desc' ? ('desc' as const) : ('asc' as const), explicit: true };
}

export function SortHead({ base, params, k, label, current, dir, first = 'asc' }: { base: string; params: ListParams; k: string; label: string; current?: string; dir: 'asc' | 'desc'; first?: 'asc' | 'desc' }) {
  const on = current === k;
  const Icon = on ? (dir === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown;
  const nextDir = on ? (dir === 'asc' ? 'desc' : 'asc') : first;
  return (
    <Link href={listHref(base, params, { sort: k, dir: nextDir })} className={`inline-flex items-center gap-1 hover:text-[var(--color-navy)] ${on ? 'text-[var(--color-navy)]' : ''}`}>
      {label} <Icon className={`h-3 w-3 ${on ? '' : 'opacity-40'}`} />
    </Link>
  );
}

// In-memory sort for lists that are already loaded (customers, reviews, discounts, affiliates).
export function sortRows<T>(rows: T[], value: (r: T) => string | number | null | undefined, dir: 'asc' | 'desc') {
  return [...rows].sort((a, b) => {
    const x = value(a), y = value(b);
    if (x == null && y == null) return 0;
    if (x == null) return 1; // blanks last either way
    if (y == null) return -1;
    const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), 'en', { numeric: true, sensitivity: 'base' });
    return dir === 'asc' ? c : -c;
  });
}

// Search box + optional filter selects. Params not rendered as fields are carried as hidden inputs, so a search keeps the
// current filter pills and sort. `fields` = names of the select fields passed as children.
export function ListSearch({ base, params, placeholder, fields = [], count, children }: { base: string; params: ListParams; placeholder: string; fields?: string[]; count?: string; children?: React.ReactNode }) {
  const own = new Set(['q', ...fields, ...NOT_KEPT]);
  const keep = Object.entries(params).filter(([k, v]) => v && !own.has(k));
  const filtered = Boolean(params.q || fields.some((f) => params[f]));
  return (
    <form method="get" action={base} className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-white p-3 text-sm" role="search">
      {keep.map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <label className="relative">
        <span className="sr-only">Search</span>
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-muted)]" />
        <input name="q" defaultValue={params.q ?? ''} placeholder={placeholder} className={`${inputCls} pl-8`} data-testid="list-search" />
      </label>
      {children}
      <button className={btnSm}>{fields.length ? 'Filter' : 'Search'}</button>
      {filtered ? <Link href={listHref(base, params, Object.fromEntries(['q', ...fields].map((f) => [f, undefined])))} className="text-xs font-semibold text-[var(--color-muted)] underline">Clear</Link> : null}
      {count ? <span className="ml-auto text-xs text-[var(--color-muted)]">{count}</span> : null}
    </form>
  );
}
