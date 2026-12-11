import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CUSTOMER_PRESETS,
  DEFAULT_CUSTOMER_FEATURES,
} from './constants/churn';
import { CustomerInputSidebar } from './components/CustomerInputSidebar';
import { PredictionResultsPanel } from './components/PredictionResultsPanel';
import { predictCustomerChurn } from './services/predictApi';
import type {
  CustomerFeatures,
  PredictionResponse,
  ScenarioLogEntry,
} from './types/churn';

function formatTimeLabel(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function App() {
  const [features, setFeatures] = useState<CustomerFeatures>(
    DEFAULT_CUSTOMER_FEATURES,
  );
  const [selectedPresetId, setSelectedPresetId] = useState<string>('default');
  const [customTotalCharges, setCustomTotalCharges] = useState<boolean>(false);

  const [prediction, setPrediction] = useState<PredictionResponse | null>(null);
  const [scoredFeatures, setScoredFeatures] = useState<CustomerFeatures | null>(
    null,
  );
  const [scenarioLog, setScenarioLog] = useState<ScenarioLogEntry[]>([]);
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const hasAutoScoredRef = useRef<boolean>(false);

  const runPrediction = useCallback(
    async (payload: CustomerFeatures, labelOverride?: string) => {
      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLoading(true);
      setError(null);

      try {
        const result = await predictCustomerChurn(payload, controller.signal);
        const presetMatch = CUSTOMER_PRESETS.find(
          (p) => JSON.stringify(p.features) === JSON.stringify(payload),
        );
        const entryId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        const entry: ScenarioLogEntry = {
          id: entryId,
          label: labelOverride ?? presetMatch?.name ?? 'Custom Profile',
          timestamp: formatTimeLabel(new Date()),
          features: { ...payload },
          prediction: result,
        };

        setPrediction(result);
        setScoredFeatures(payload);
        setActiveScenarioId(entryId);
        setScenarioLog((prev) => [entry, ...prev].slice(0, 12));
        setIsDirty(false);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : 'An unexpected error occurred while predicting churn.',
        );
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  // Score the default profile on initial load so the dashboard opens populated
  useEffect(() => {
    if (hasAutoScoredRef.current) return;
    hasAutoScoredRef.current = true;
    void runPrediction(DEFAULT_CUSTOMER_FEATURES, 'App Default');
  }, [runPrediction]);

  const handleFeatureChange = (next: CustomerFeatures) => {
    setFeatures(next);
    setSelectedPresetId('custom');
    if (prediction) {
      setIsDirty(true);
    }
  };

  const handleSelectPreset = (presetId: string) => {
    const preset = CUSTOMER_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    setFeatures(preset.features);
    setSelectedPresetId(preset.id);
    setCustomTotalCharges(false);
    if (prediction) {
      setIsDirty(true);
    }
  };

  const handleToggleCustomTotalCharges = (enabled: boolean) => {
    setCustomTotalCharges(enabled);
    if (!enabled) {
      const estimated =
        Math.round(features.tenure * features.MonthlyCharges * 100) / 100;
      setFeatures({ ...features, TotalCharges: estimated });
    }
    if (prediction) {
      setIsDirty(true);
    }
  };

  const handleReset = () => {
    setFeatures(DEFAULT_CUSTOMER_FEATURES);
    setSelectedPresetId('default');
    setCustomTotalCharges(false);
    setError(null);
    if (prediction) {
      setIsDirty(true);
    }
  };

  const handleSelectScenario = (entry: ScenarioLogEntry) => {
    setFeatures(entry.features);
    setScoredFeatures(entry.features);
    setPrediction(entry.prediction);
    setActiveScenarioId(entry.id);
    const presetMatch = CUSTOMER_PRESETS.find(
      (p) => JSON.stringify(p.features) === JSON.stringify(entry.features),
    );
    setSelectedPresetId(presetMatch?.id ?? 'custom');
    const estimated =
      Math.round(entry.features.tenure * entry.features.MonthlyCharges * 100) /
      100;
    setCustomTotalCharges(
      entry.features.TotalCharges !== null &&
        entry.features.TotalCharges !== estimated,
    );
    setIsDirty(false);
    setError(null);
  };

  const currentLabel =
    CUSTOMER_PRESETS.find((p) => p.id === selectedPresetId)?.name ??
    'Custom Profile';

  return (
    <div className="min-h-screen flex flex-col bg-slate-100/80 text-slate-900">
      {/* Executive 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-8">
          <a
            href="#predictor"
            className="text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Customer Churn Risk Predictor
          </a>

          <nav
            aria-label="Workspace sections"
            className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300"
          >
            <a
              href="#risk-overview"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Risk Overview
            </a>
            <a
              href="#shap-drivers"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              SHAP Drivers
            </a>
            <a
              href="#scenarios"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Scenario Log
            </a>
            <a
              href="#risk-tiers"
              className="hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Tier Policy
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => void runPrediction(features, currentLabel)}
              className="px-4 py-1.5 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-60 disabled:cursor-wait transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            >
              {isLoading ? 'Scoring…' : 'Predict Churn Risk'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Analytical Workspace */}
      <main
        id="predictor"
        className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 text-balance">
              Retention Risk &amp; Explainability Workbench
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Evaluate subscriber churn probability, expected revenue at risk, and
              grouped SHAP feature attributions.
            </p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-start gap-5">
          <CustomerInputSidebar
            features={features}
            selectedPresetId={selectedPresetId}
            customTotalCharges={customTotalCharges}
            isLoading={isLoading}
            onChange={handleFeatureChange}
            onSelectPreset={handleSelectPreset}
            onToggleCustomTotalCharges={handleToggleCustomTotalCharges}
            onReset={handleReset}
            onPredict={() => void runPrediction(features, currentLabel)}
          />

          <PredictionResultsPanel
            prediction={prediction}
            scoredFeatures={scoredFeatures}
            scenarioLog={scenarioLog}
            activeScenarioId={activeScenarioId}
            isLoading={isLoading}
            isDirty={isDirty}
            error={error}
            onPredict={() => void runPrediction(features, currentLabel)}
            onSelectScenario={handleSelectScenario}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
