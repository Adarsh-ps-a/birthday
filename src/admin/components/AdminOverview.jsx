import { useCallback, useEffect, useState } from 'react';
import {
  Download,
  Eye,
  Laptop,
  Smartphone,
  Tablet,
  Trash2,
  Users,
} from 'lucide-react';
import { clearLocalAnalytics, getLocalAnalytics } from '../../services/analytics';

export function AdminOverview() {
  const [stats, setStats] = useState({
    totalSessions: 0,
    totalPageViews: 0,
    devices: { mobile: 0, tablet: 0, desktop: 0 },
    topPages: [],
    rawPageViews: [],
  });

  const loadAnalytics = useCallback(() => {
    const { sessions, pageViews } = getLocalAnalytics();

    const devices = { mobile: 0, tablet: 0, desktop: 0 };
    sessions.forEach((s) => {
      if (devices[s.device_category] !== undefined) {
        devices[s.device_category] += 1;
      }
    });

    const pageCounts = {};
    pageViews.forEach((v) => {
      pageCounts[v.page_path] = (pageCounts[v.page_path] || 0) + 1;
    });

    const topPages = Object.entries(pageCounts)
      .map(([path, count]) => ({ path, count }))
      .sort((a, b) => b.count - a.count);

    setStats({
      totalSessions: sessions.length,
      totalPageViews: pageViews.length,
      devices,
      topPages,
      rawPageViews: pageViews,
    });
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const exportCsv = () => {
    const header = 'page_path,visited_at\n';
    const rows = stats.rawPageViews
      .map((r) => `"${(r.page_path || '').replace(/"/g, '""')}","${r.visited_at}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `birthday-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleClearAnalytics = () => {
    clearLocalAnalytics();
    loadAnalytics();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl text-burgundy">Overview & Local Analytics</h2>
          <p className="text-xs text-ink-muted">
            Browser-local metrics recorded from real navigation visits in this browser.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportCsv} className="btn-champagne py-2 text-xs">
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={handleClearAnalytics}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-dusty/40 px-4 py-2 text-xs text-burgundy hover:bg-blush-soft"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Stats
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-champagne/25 bg-white p-5">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs uppercase tracking-wider">Sessions</span>
            <Users className="h-4 w-4 text-burgundy" />
          </div>
          <p className="mt-2 font-serif text-3xl text-burgundy">{stats.totalSessions}</p>
        </div>

        <div className="rounded-2xl border border-champagne/25 bg-white p-5">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-xs uppercase tracking-wider">Page Views</span>
            <Eye className="h-4 w-4 text-burgundy" />
          </div>
          <p className="mt-2 font-serif text-3xl text-burgundy">{stats.totalPageViews}</p>
        </div>

        <div className="rounded-2xl border border-champagne/25 bg-white p-5">
          <span className="text-xs uppercase tracking-wider text-ink-muted">
            Device Breakdown
          </span>
          <div className="mt-3 space-y-1.5 text-xs text-ink">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5">
                <Smartphone className="h-3.5 w-3.5 text-rose-deep" /> Mobile
              </span>
              <strong>{stats.devices.mobile}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5">
                <Tablet className="h-3.5 w-3.5 text-rose-deep" /> Tablet
              </span>
              <strong>{stats.devices.tablet}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5">
                <Laptop className="h-3.5 w-3.5 text-rose-deep" /> Desktop
              </span>
              <strong>{stats.devices.desktop}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-champagne/25 bg-white p-6">
        <h3 className="font-serif text-lg text-burgundy">Most Visited Pages</h3>
        {stats.topPages.length === 0 ? (
          <p className="mt-3 text-sm text-ink-muted">
            No page visits recorded yet. Visits to public pages will appear here automatically.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {stats.topPages.map((item) => {
              const pct =
                stats.totalPageViews > 0
                  ? Math.round((item.count / stats.totalPageViews) * 100)
                  : 0;
              return (
                <div key={item.path} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-ink">{item.path}</span>
                    <span className="text-ink-muted">
                      {item.count} views ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-cream">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-rose-dusty to-burgundy"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
