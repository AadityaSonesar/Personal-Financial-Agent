'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import LiquidGlass from './LiquidGlass.jsx';
import PdfImportModal from './PdfImportModal.jsx';
import WorkspaceShell, { WorkspaceEmptyState } from './WorkspaceShell.jsx';

const formatINR = (n) => `₹${Math.round(Math.abs(n)).toLocaleString('en-IN')}`;
const PAGE_LIMIT = 50;

export default function TransactionsView({ initialData, user }) {
  const router = useRouter();
  const deletingRef = useRef(false);
  const abortRef = useRef(null);
  const isFirstMountRef = useRef(true);

  const [data, setData] = useState(initialData);
  const [page, setPage] = useState(initialData?.pagination?.page ?? 1);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [loadingPage, setLoadingPage] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [importNotice, setImportNotice] = useState('');
  const [deleting, setDeleting] = useState(false);

  // Keep synced when server-rendered initialData updates via router.refresh()
  useEffect(() => {
    setData(initialData);
    setPage(initialData?.pagination?.page ?? 1);
  }, [initialData]);

  // Debounce search input to 280ms
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 280);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchTransactionsPage = useCallback(async ({ targetPage, search, category, sort }) => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setLoadingPage(true);
    setFetchError('');

    try {
      const params = new URLSearchParams({
        page: String(targetPage),
        limit: String(PAGE_LIMIT),
        search,
        category,
        sort,
      });
      const res = await fetch(`/api/transactions?${params.toString()}`, {
        signal: controller.signal,
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.message || json.error || 'Failed to load transactions.');
      }
      setData(json);
      setPage(json.pagination?.page ?? targetPage);
    } catch (err) {
      if (err?.name === 'AbortError') return;
      setFetchError(err?.message || 'Failed to load transactions.');
    } finally {
      if (abortRef.current === controller) {
        setLoadingPage(false);
      }
    }
  }, []);

  // Re-fetch when query filters change (skipping initial SSR render)
  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    fetchTransactionsPage({
      targetPage: 1,
      search: debouncedSearch,
      category: filterCat,
      sort: sortBy,
    });
  }, [debouncedSearch, filterCat, sortBy, fetchTransactionsPage]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const handlePageChange = (nextPage) => {
    if (loadingPage || nextPage < 1 || nextPage > (data?.pagination?.totalPages ?? 1)) return;
    fetchTransactionsPage({
      targetPage: nextPage,
      search: debouncedSearch,
      category: filterCat,
      sort: sortBy,
    });
  };

  const handleImported = async () => {
    await fetchTransactionsPage({
      targetPage: 1,
      search: debouncedSearch,
      category: filterCat,
      sort: sortBy,
    });
  };

  const handleDeleteAll = async () => {
    const total = data?.pagination?.totalAllCount ?? 0;
    if (!data?.hasData || deletingRef.current) return;
    if (!window.confirm(`Delete all ${total} transactions? This cannot be undone.`)) {
      return;
    }

    deletingRef.current = true;
    setDeleting(true);
    setFetchError('');

    try {
      const res = await fetch('/api/transactions', { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || 'Failed to delete transactions.');
      }
      setSearchInput('');
      setDebouncedSearch('');
      setFilterCat('All');
      await fetchTransactionsPage({
        targetPage: 1,
        search: '',
        category: 'All',
        sort: 'newest',
      });
      router.refresh();
    } catch (err) {
      setFetchError(err?.message || 'Failed to delete transactions.');
    } finally {
      deletingRef.current = false;
      setDeleting(false);
    }
  };

  const hasData = Boolean(data?.ok && data?.hasData);
  const rows = (data?.transactions ?? []).slice(0, PAGE_LIMIT);
  const categories = data?.categories ?? [];
  const pagination = data?.pagination ?? {
    page: 1,
    limit: PAGE_LIMIT,
    totalCount: 0,
    totalAllCount: 0,
    totalPages: 1,
    hasPrev: false,
    hasNext: false,
  };

  const startItem = pagination.totalCount === 0 ? 0 : (pagination.page - 1) * PAGE_LIMIT + 1;
  const endItem = Math.min(pagination.totalCount, pagination.page * PAGE_LIMIT);

  const badgeText = !data?.ok
    ? 'Neon DB offline'
    : `Top ${PAGE_LIMIT}/page · ${pagination.totalAllCount} total txns`;

  return (
    <WorkspaceShell mainId="transactions" user={user}>
      <div className="dash-overview-head">
        <div>
          <h1>Transactions</h1>
        </div>
        <div className="dash-head-actions">
          {(!data?.ok || hasData) && <span className="dash-badge">{badgeText}</span>}
          {hasData && (
            <PdfImportModal
              onImported={handleImported}
              onImportNotice={setImportNotice}
            />
          )}
          <button
            type="button"
            className="btn dash-btn-danger"
            disabled={!hasData || deleting}
            onClick={handleDeleteAll}
          >
            {deleting ? 'Deleting...' : 'Delete all'}
          </button>
          <Link href="/dashboard" className="btn">Overview</Link>
        </div>
      </div>

      {fetchError && <p className="dash-dialog-alert is-error">{fetchError}</p>}
      {importNotice && (
        <div className="dash-dialog-alert is-success dash-notice-row" role="status">
          <span>{importNotice}</span>
          <button
            type="button"
            className="dash-notice-dismiss"
            onClick={() => setImportNotice('')}
            aria-label="Dismiss notice"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="dash-bento">
        {!data?.ok || !hasData ? (
          <WorkspaceEmptyState
            data={data}
            user={user}
            onImported={handleImported}
            onImportNotice={setImportNotice}
          />
        ) : (
          <LiquidGlass
            as="section"
            className="dash-glass-card dash-activity-card"
            variant="regular"
            refractive={false}
            radius={18}
            aria-labelledby="activity-heading"
          >
            <div className="dash-card-head">
              <div className="dash-card-title">
                <h2 id="activity-heading">Ledger History</h2>
                <span className="dash-badge num">
                  Showing {startItem}–{endItem} of {pagination.totalCount}
                </span>
              </div>
              <div className="dash-toolbar">
                <input
                  type="search"
                  className="dash-input"
                  placeholder="Search description, merchant..."
                  aria-label="Search transactions"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
                <select
                  className="dash-select"
                  aria-label="Filter by category"
                  value={filterCat}
                  onChange={(e) => setFilterCat(e.target.value)}
                >
                  <option value="All">Category: All</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <select
                  className="dash-select"
                  aria-label="Sort transactions"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Sort by: Newest</option>
                  <option value="high">Sort by: Highest</option>
                  <option value="low">Sort by: Lowest</option>
                </select>
              </div>
            </div>

            <div className={`dash-table-wrap ${loadingPage ? 'is-loading' : ''}`}>
              <table className="dash-table">
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Description</th>
                    <th scope="col">Category</th>
                    <th scope="col">Type</th>
                    <th scope="col">Amount</th>
                    <th scope="col">Counterparty</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length > 0 ? (
                    rows.map((tx) => (
                      <tr key={tx.id}>
                        <td className="num">{tx.date}</td>
                        <td className="tx-desc">{tx.desc}</td>
                        <td>{tx.category}</td>
                        <td>{tx.type}</td>
                        <td className={`num ${tx.type === 'Credit' ? 'tx-amount credit' : ''}`}>
                          {tx.type === 'Credit' ? `+${formatINR(tx.amount)}` : formatINR(tx.amount)}
                        </td>
                        <td>{tx.party}</td>
                        <td>
                          <span className={`dash-status ${tx.status.toLowerCase()}`}>{tx.status}</span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7}>No matching transactions found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="dash-pagination">
              <span className="dash-pagination-info num">
                {loadingPage
                  ? 'Loading page...'
                  : `Showing ${startItem}–${endItem} of ${pagination.totalCount} matching transactions`}
              </span>
              <div className="dash-pagination-controls">
                <button
                  type="button"
                  className="btn"
                  disabled={!pagination.hasPrev || loadingPage}
                  onClick={() => handlePageChange(page - 1)}
                >
                  Previous
                </button>
                <span className="dash-pagination-page num">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  className="btn"
                  disabled={!pagination.hasNext || loadingPage}
                  onClick={() => handlePageChange(page + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </LiquidGlass>
        )}
      </div>
    </WorkspaceShell>
  );
}
