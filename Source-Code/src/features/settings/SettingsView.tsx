import React, { useState } from 'react';
import { Check, RotateCcw, Save } from 'lucide-react';
import { useApp } from '@/app/AppContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export function SettingsView() {
  const { settings, updateSettings, resetDemoData } = useApp();
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <form onSubmit={handleSave} className="max-w-3xl space-y-6">
      <Card padding="lg">
        <h2 className="text-base font-bold text-slate-900">Campus Profile</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Displayed on dispatch dashboards, route maps, and parent notifications
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">School Name</label>
            <input
              type="text"
              value={settings.schoolName}
              onChange={(e) => updateSettings({ schoolName: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-400/20"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Campus Address
            </label>
            <input
              type="text"
              value={settings.campusAddress}
              onChange={(e) => updateSettings({ campusAddress: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-400/20"
            />
          </div>
        </div>
      </Card>

      <Card padding="lg">
        <h2 className="text-base font-bold text-slate-900">Safety & Telemetry Thresholds</h2>
        <p className="mt-0.5 text-xs text-slate-500">
          Automatic alerts trigger when live fleet telemetry crosses these limits
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Delay Warning (mins)
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={settings.delayThresholdMin}
              onChange={(e) =>
                updateSettings({ delayThresholdMin: Math.max(1, Number(e.target.value)) })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 tabular-nums focus:border-brand-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Speed Alert Limit (km/h)
            </label>
            <input
              type="number"
              min={25}
              max={90}
              value={settings.speedLimitKmh}
              onChange={(e) =>
                updateSettings({ speedLimitKmh: Math.max(25, Number(e.target.value)) })
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 tabular-nums focus:border-brand-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Map Simulation Speed
            </label>
            <select
              value={settings.simulationSpeed}
              onChange={(e) =>
                updateSettings({ simulationSpeed: Number(e.target.value) as 1 | 2 | 4 })
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-brand-400 focus:outline-none"
            >
              <option value={1}>1x (Real-time feel)</option>
              <option value={2}>2x (Fast preview)</option>
              <option value={4}>4x (Turbo demo)</option>
            </select>
          </div>
        </div>

        <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
          {[
            {
              key: 'geofenceAlerts' as const,
              title: 'Geofence Stop Check-In Alerts',
              desc: 'Notify dispatch automatically when a bus enters or exits a stop zone.',
            },
            {
              key: 'parentSmsNotifications' as const,
              title: 'Automated Parent SMS Updates',
              desc: 'Send arrival reminders when a bus is 5 minutes from a student stop.',
            },
            {
              key: 'soundAlerts' as const,
              title: 'Audible Critical Alert Chime',
              desc: 'Play a subtle chime in dispatch console for critical safety events.',
            },
          ].map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-500">{item.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={settings[item.key]}
                onChange={(e) => updateSettings({ [item.key]: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-400"
              />
            </label>
          ))}
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="danger" onClick={resetDemoData}>
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Demo Data
        </Button>

        <div className="flex items-center gap-3">
          {savedBanner && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <Check className="h-4 w-4" /> Preferences saved
            </span>
          )}
          <Button type="submit" variant="primary">
            <Save className="h-3.5 w-3.5" />
            Save Preferences
          </Button>
        </div>
      </div>
    </form>
  );
}
