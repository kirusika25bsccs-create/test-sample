import React, { useMemo, useState } from 'react';
import { Bell, CheckCheck, CheckCircle2, Megaphone, Send } from 'lucide-react';
import { useApp } from '@/app/AppContext';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import type { AlertCategory, AlertSeverity } from '@/types';
import { getAlertSeverityMeta } from '@/utils/format';

export function AlertsView() {
  const { alerts, routes, markAlertRead, resolveAlert, markAllAlertsRead, sendBroadcastAlert } =
    useApp();

  const [severityFilter, setSeverityFilter] = useState<'all' | AlertSeverity>('all');
  const [showResolved, setShowResolved] = useState(true);
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [bTitle, setBTitle] = useState('');
  const [bMessage, setBMessage] = useState('');
  const [bRoute, setBRoute] = useState('ALL');
  const [bCategory, setBCategory] = useState<AlertCategory>('geofence');

  const filtered = useMemo(() => {
    return alerts.filter((a) => {
      if (!showResolved && a.resolved) return false;
      if (severityFilter !== 'all' && a.severity !== severityFilter) return false;
      return true;
    });
  }, [alerts, severityFilter, showResolved]);

  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bTitle.trim() || !bMessage.trim()) return;
    sendBroadcastAlert(bTitle.trim(), bMessage.trim(), bRoute, bCategory);
    setBTitle('');
    setBMessage('');
    setBRoute('ALL');
    setBCategory('geofence');
    setBroadcastOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'critical', 'warning', 'info'] as const).map((sev) => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                severityFilter === sev
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {sev === 'all' ? 'All Alerts' : sev}
            </button>
          ))}
          <label className="ml-2 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
            <input
              type="checkbox"
              checked={showResolved}
              onChange={(e) => setShowResolved(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-400"
            />
            Show resolved
          </label>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={markAllAlertsRead}>
            <CheckCheck className="h-3.5 w-3.5" />
            Mark All Read
          </Button>
          <Button variant="amber" size="sm" onClick={() => setBroadcastOpen(true)}>
            <Megaphone className="h-3.5 w-3.5" />
            Broadcast to Parents
          </Button>
        </div>
      </div>

      {/* Alert feed */}
      <div className="space-y-3">
        {filtered.map((alert) => {
          const sev = getAlertSeverityMeta(alert.severity);
          return (
            <Card
              key={alert.id}
              padding="md"
              className={`transition-all ${
                !alert.read && !alert.resolved ? 'border-l-4 border-l-brand-500' : ''
              } ${alert.resolved ? 'opacity-75' : ''}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${sev.bg} ${sev.text}`}
                  >
                    {alert.resolved ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Bell className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{alert.title}</h3>
                      <Badge className={`${sev.bg} ${sev.text}`} dotClassName={sev.dot}>
                        {sev.label}
                      </Badge>
                      {alert.routeCode && (
                        <Badge className="bg-slate-100 text-slate-600">{alert.routeCode}</Badge>
                      )}
                      {alert.resolved && (
                        <Badge className="bg-emerald-50 text-emerald-700">Resolved</Badge>
                      )}
                    </div>
                    <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-600">
                      {alert.message}
                    </p>
                    <p className="mt-2 text-[11px] text-slate-400">
                      {alert.timestamp} · Category: {alert.category}
                    </p>
                  </div>
                </div>

                {!alert.resolved && (
                  <div className="flex shrink-0 items-center gap-2">
                    {!alert.read && (
                      <Button variant="ghost" size="sm" onClick={() => markAlertRead(alert.id)}>
                        Mark read
                      </Button>
                    )}
                    <Button variant="secondary" size="sm" onClick={() => resolveAlert(alert.id)}>
                      Resolve
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          );
        })}

        {filtered.length === 0 && (
          <Card className="py-12 text-center">
            <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-500" />
            <p className="mt-2 text-sm font-semibold text-slate-900">No alerts to display</p>
            <p className="text-xs text-slate-500">
              Try changing your severity filter or showing resolved alerts.
            </p>
          </Card>
        )}
      </div>

      {/* Broadcast Modal */}
      <Modal
        open={broadcastOpen}
        onClose={() => setBroadcastOpen(false)}
        title="Send Parent Broadcast"
        subtitle="Create an in-app update for families on a selected route"
      >
        <form onSubmit={handleBroadcastSubmit} className="space-y-4">
          <div>
            <label htmlFor="broadcast-category" className="mb-1 block text-xs font-semibold text-slate-700">
              Update type
            </label>
            <select
              id="broadcast-category"
              value={bCategory}
              onChange={(e) => {
                const category = e.target.value;
                if (
                  category === 'geofence' ||
                  category === 'delay' ||
                  category === 'route-change' ||
                  category === 'emergency'
                ) {
                  setBCategory(category);
                }
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-400 focus:outline-none"
            >
              <option value="geofence">General update</option>
              <option value="delay">Bus delay</option>
              <option value="route-change">Route change</option>
              <option value="emergency">Emergency update</option>
            </select>
            {bCategory === 'emergency' && (
              <p className="mt-1.5 text-xs leading-5 text-rose-700">
                Emergency updates are marked critical in this app. This demo does not contact emergency services or deliver SMS/push messages.
              </p>
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Target Route</label>
            <select
              value={bRoute}
              onChange={(e) => setBRoute(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-400 focus:outline-none"
            >
              <option value="ALL">All Routes (Entire Campus)</option>
              {routes.map((r) => (
                <option key={r.id} value={r.code}>
                  {r.code} — {r.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Subject</label>
            <input
              type="text"
              required
              value={bTitle}
              onChange={(e) => setBTitle(e.target.value)}
              placeholder="e.g., Minor weather delay on Morning Shift"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Message</label>
            <textarea
              rows={3}
              required
              value={bMessage}
              onChange={(e) => setBMessage(e.target.value)}
              placeholder="Write a clear update for parents and guardians..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-brand-400 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setBroadcastOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="amber">
              <Send className="h-3.5 w-3.5" />
              Send Notice
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
