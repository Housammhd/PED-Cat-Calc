import React, { useRef, useState } from 'react';
import {
  Download,
  KeyRound,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';
import { DEFAULT_CONFIG } from '../data/defaults';
import {
  AppConfig,
  FluidGroup,
  FluidState,
  HeaderMaterial,
  JointType,
} from '../types/ped';

interface AdminSettingsViewProps {
  config: AppConfig;
  onUpdateConfig: (nextConfig: AppConfig) => void;
  onShowToast: (message: string) => void;
}

export const AdminSettingsView: React.FC<AdminSettingsViewProps> = ({
  config,
  onUpdateConfig,
  onShowToast,
}) => {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // New application form state
  const [newAppLabel, setNewAppLabel] = useState('');
  const [newAppState, setNewAppState] = useState<FluidState>('GAS');
  const [newAppPiping, setNewAppPiping] = useState(true);

  // New refrigerant form state
  const [newRefLabel, setNewRefLabel] = useState('');
  const [newRefGroup, setNewRefGroup] = useState<FluidGroup>(2);
  const [newRefClass, setNewRefClass] = useState('A1');

  // Change PIN state
  const [newPin, setNewPin] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === config.adminPin) {
      setIsUnlocked(true);
      setPinError('');
      setPinInput('');
    } else {
      setPinError('Incorrect PIN. Default PIN is admin123.');
    }
  };

  const handleAddApplication = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newAppLabel.trim();
    if (!label) return;
    const id = `app-${Date.now()}`;
    onUpdateConfig({
      ...config,
      applications: [
        ...config.applications,
        {
          id,
          label,
          fluidState: newAppState,
          pipingEligible: newAppPiping,
          notes: 'Custom engineering application',
        },
      ],
    });
    setNewAppLabel('');
    onShowToast(`Added application "${label}".`);
  };

  const handleDeleteApplication = (id: string) => {
    if (config.applications.length <= 1) {
      onShowToast('At least one application must remain.');
      return;
    }
    const nextApps = config.applications.filter((a) => a.id !== id);
    const nextDefaultApp =
      config.defaults.applicationId === id ? nextApps[0].id : config.defaults.applicationId;
    onUpdateConfig({
      ...config,
      applications: nextApps,
      defaults: { ...config.defaults, applicationId: nextDefaultApp },
    });
    onShowToast('Removed application from dropdown list.');
  };

  const handleAddRefrigerant = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newRefLabel.trim();
    if (!label) return;
    const id = `ref-${Date.now()}`;
    onUpdateConfig({
      ...config,
      refrigerants: [
        ...config.refrigerants,
        {
          id,
          label,
          group: newRefGroup,
          safetyClass: newRefClass.trim() || (newRefGroup === 1 ? 'A2L' : 'A1'),
          hazardNote:
            newRefGroup === 1
              ? 'Group 1 — Flammable/Toxic fluid'
              : 'Group 2 — Non-flammable/Non-toxic fluid',
        },
      ],
    });
    setNewRefLabel('');
    onShowToast(`Added refrigerant "${label}".`);
  };

  const handleDeleteRefrigerant = (id: string) => {
    if (config.refrigerants.length <= 1) {
      onShowToast('At least one refrigerant must remain.');
      return;
    }
    const nextRefs = config.refrigerants.filter((r) => r.id !== id);
    const nextDefaultRef =
      config.defaults.refrigerantId === id ? nextRefs[0].id : config.defaults.refrigerantId;
    onUpdateConfig({
      ...config,
      refrigerants: nextRefs,
      defaults: { ...config.defaults, refrigerantId: nextDefaultRef },
    });
    onShowToast('Removed refrigerant from dropdown list.');
  };

  const handleExportConfig = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ped-calculator-config-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Configuration JSON exported.');
  };

  const handleImportConfig = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppConfig;
        if (
          !parsed ||
          !Array.isArray(parsed.applications) ||
          !Array.isArray(parsed.refrigerants) ||
          !parsed.defaults
        ) {
          onShowToast('Invalid configuration JSON structure.');
          return;
        }
        onUpdateConfig({
          ...DEFAULT_CONFIG,
          ...parsed,
          defaults: { ...DEFAULT_CONFIG.defaults, ...parsed.defaults },
        });
        onShowToast('Configuration imported successfully.');
      } catch {
        onShowToast('Could not parse JSON file. Check formatting.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  if (!isUnlocked) {
    return (
      <div className="max-w-md mx-auto my-8 bg-white border border-slate-200 rounded-xl shadow-xs p-6">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
          <div className="w-10 h-10 rounded-lg bg-[#e6eef7] text-[#003366] flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-[#003366]">Admin Settings Locked</h1>
            <p className="text-xs text-slate-500">
              Enter the administrator PIN to manage dropdown lists and default parameters.
            </p>
          </div>
        </div>

        <form onSubmit={handleUnlock} className="space-y-4 pt-4">
          <div>
            <label
              htmlFor="admin-pin-input"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Administrator PIN
            </label>
            <input
              id="admin-pin-input"
              type="password"
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value);
                if (pinError) setPinError('');
              }}
              placeholder="Enter PIN (default: admin123)"
              className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#003366] focus:ring-1 focus:ring-[#003366]"
              autoFocus
            />
            {pinError && <p className="text-xs text-red-600 mt-1.5">{pinError}</p>}
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#003366] hover:bg-[#0b3d70] rounded-lg transition-colors cursor-pointer"
          >
            <Unlock className="w-4 h-4" />
            Unlock Admin Settings
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header & JSON Import/Export Bar */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold text-[#003366]">
              Admin Configuration &amp; Dropdown Lists
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Changes take effect immediately across the calculator and persist in local browser storage.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportConfig}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#003366] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Config JSON
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportConfig}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#003366] bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Import Config JSON
            </button>

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Factory Defaults
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-50 border border-red-300 rounded-lg text-xs">
                <span className="font-semibold text-red-800">Reset all config?</span>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateConfig(DEFAULT_CONFIG);
                    setConfirmReset(false);
                    onShowToast('Configuration restored to factory defaults.');
                  }}
                  className="px-2 py-0.5 rounded bg-red-600 text-white font-semibold cursor-pointer"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-0.5 rounded bg-white border border-slate-300 text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setIsUnlocked(false)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              Lock
            </button>
          </div>
        </div>
      </div>

      {/* Default Parameter Values + PIN Management */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl shadow-xs p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#003366] pb-2 border-b border-slate-100">
            Default Calculator Values
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Default PS [bar]</label>
              <input
                type="number"
                step="0.5"
                value={config.defaults.psBar}
                onChange={(e) =>
                  onUpdateConfig({
                    ...config,
                    defaults: { ...config.defaults, psBar: parseFloat(e.target.value) || 0 },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Default Cu OD [mm]</label>
              <input
                type="number"
                step="0.01"
                value={config.defaults.headerOdMm}
                onChange={(e) =>
                  onUpdateConfig({
                    ...config,
                    defaults: { ...config.defaults, headerOdMm: parseFloat(e.target.value) || 0 },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Default Cu Wall [mm]</label>
              <input
                type="number"
                step="0.1"
                value={config.defaults.headerWallMm}
                onChange={(e) =>
                  onUpdateConfig({
                    ...config,
                    defaults: { ...config.defaults, headerWallMm: parseFloat(e.target.value) || 0 },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Default Header Length [mm]</label>
              <input
                type="number"
                step="50"
                value={config.defaults.headerLengthMm}
                onChange={(e) =>
                  onUpdateConfig({
                    ...config,
                    defaults: {
                      ...config.defaults,
                      headerLengthMm: parseFloat(e.target.value) || 0,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Default Material</label>
              <select
                value={config.defaults.headerMaterial}
                onChange={(e) =>
                  onUpdateConfig({
                    ...config,
                    defaults: {
                      ...config.defaults,
                      headerMaterial: e.target.value as HeaderMaterial,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
              >
                <option value="Cu">Cu (Copper)</option>
                <option value="AL">AL (Aluminium)</option>
                <option value="Steel">Steel (Stainless Steel)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Default Joint Type</label>
              <select
                value={config.defaults.jointType}
                onChange={(e) =>
                  onUpdateConfig({
                    ...config,
                    defaults: {
                      ...config.defaults,
                      jointType: e.target.value as JointType,
                    },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
              >
                <option value="Brazed">Brazed</option>
                <option value="Welded">Welded</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Auto-Volume Factor (× V_H)
              </label>
              <input
                type="number"
                step="0.5"
                min="1"
                value={config.defaults.autoVolumeMultiplier}
                onChange={(e) =>
                  onUpdateConfig({
                    ...config,
                    defaults: {
                      ...config.defaults,
                      autoVolumeMultiplier: Math.max(1, parseFloat(e.target.value) || 4.5),
                    },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Default Application</label>
              <select
                value={config.defaults.applicationId}
                onChange={(e) =>
                  onUpdateConfig({
                    ...config,
                    defaults: { ...config.defaults, applicationId: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
              >
                {config.applications.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Default Refrigerant</label>
              <select
                value={config.defaults.refrigerantId}
                onChange={(e) =>
                  onUpdateConfig({
                    ...config,
                    defaults: { ...config.defaults, refrigerantId: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
              >
                {config.refrigerants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Update Admin PIN */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <KeyRound className="w-4 h-4 text-[#003366]" />
            <h2 className="text-sm font-bold text-[#003366]">Change Admin PIN</h2>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">New PIN</label>
              <input
                type="password"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="Min. 4 characters"
                className="w-full px-3 py-2 border border-slate-300 rounded-md"
              />
            </div>
            <button
              type="button"
              disabled={newPin.trim().length < 4}
              onClick={() => {
                onUpdateConfig({ ...config, adminPin: newPin.trim() });
                setNewPin('');
                onShowToast('Administrator PIN updated.');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] disabled:opacity-40 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save New PIN
            </button>
          </div>
        </div>
      </div>

      {/* Manage Applications & Refrigerants Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Applications List */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#003366] pb-2 border-b border-slate-100">
            Heat Exchanger Applications ({config.applications.length})
          </h2>

          <form onSubmit={handleAddApplication} className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
            <input
              type="text"
              value={newAppLabel}
              onChange={(e) => setNewAppLabel(e.target.value)}
              placeholder="New application label..."
              className="sm:col-span-6 px-3 py-2 border border-slate-300 rounded-md"
            />
            <select
              value={newAppState}
              onChange={(e) => setNewAppState(e.target.value as FluidState)}
              className="sm:col-span-3 px-2 py-2 border border-slate-300 rounded-md bg-white"
            >
              <option value="GAS">GAS</option>
              <option value="LIQUID">LIQUID</option>
            </select>
            <button
              type="submit"
              className="sm:col-span-3 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-md bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
            <label className="sm:col-span-12 inline-flex items-center gap-2 text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={newAppPiping}
                onChange={(e) => setNewAppPiping(e.target.checked)}
                className="accent-[#003366]"
              />
              Piping-eligible under PED Guideline B-04 (when Secondary Fluid = Air)
            </label>
          </form>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-80 overflow-y-auto text-xs">
            {config.applications.map((app) => (
              <div
                key={app.id}
                className="flex items-center justify-between gap-2 px-3 py-2 hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-800 truncate">{app.label}</div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    {app.fluidState} · {app.pipingEligible ? 'B-04 Eligible' : 'Vessel Only'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteApplication(app.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  aria-label={`Remove ${app.label}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Refrigerants List */}
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#003366] pb-2 border-b border-slate-100">
            Refrigerants &amp; Fluids ({config.refrigerants.length})
          </h2>

          <form onSubmit={handleAddRefrigerant} className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
            <input
              type="text"
              value={newRefLabel}
              onChange={(e) => setNewRefLabel(e.target.value)}
              placeholder="New refrigerant name..."
              className="sm:col-span-5 px-3 py-2 border border-slate-300 rounded-md"
            />
            <select
              value={newRefGroup}
              onChange={(e) => setNewRefGroup(Number(e.target.value) as FluidGroup)}
              className="sm:col-span-3 px-2 py-2 border border-slate-300 rounded-md bg-white"
            >
              <option value={1}>Group 1</option>
              <option value={2}>Group 2</option>
            </select>
            <input
              type="text"
              value={newRefClass}
              onChange={(e) => setNewRefClass(e.target.value)}
              placeholder="Class (A1)"
              className="sm:col-span-2 px-2 py-2 border border-slate-300 rounded-md font-mono"
            />
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-1 px-2 py-2 rounded-md bg-[#003366] text-white font-semibold hover:bg-[#0b3d70] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-80 overflow-y-auto text-xs">
            {config.refrigerants.map((ref) => (
              <div
                key={ref.id}
                className="flex items-center justify-between gap-2 px-3 py-2 hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-800 truncate">{ref.label}</div>
                  <div className="text-[11px] text-slate-500 font-mono">
                    PED Group {ref.group} · {ref.safetyClass}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteRefrigerant(ref.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer"
                  aria-label={`Remove ${ref.label}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
