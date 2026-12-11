import React from 'react';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  History,
  RefreshCw,
} from 'lucide-react';
import { RISK_TIER_REFERENCE } from '../constants/churn';
import type {
  CustomerFeatures,
  PredictionResponse,
  ScenarioLogEntry,
} from '../types/churn';
import { ChurnGauge } from './ChurnGauge';
import { ShapDivergingChart } from './ShapDivergingChart';

interface PredictionResultsPanelProps {
  prediction: PredictionResponse | null;
  scoredFeatures: CustomerFeatures | null;
  scenarioLog: ScenarioLogEntry[];
  activeScenarioId: string | null;
  isLoading: boolean;
  isDirty: boolean;
  error: string | null;
  onPredict: () => void;
  onSelectScenario: (entry: ScenarioLogEntry) => void;
}

function getRiskStyle(riskLevel: string): {
  textColor: string;
  surfaceBg: string;
  borderColor: string;
} {
  switch (riskLevel) {
    case 'Critical':
      return {
        textColor: 'text-red-700',
        surfaceBg: 'bg-red-50/70',
        borderColor: 'border-red-200',
      };
    case 'High':
      return {
        textColor: 'text-orange-700',
        surfaceBg: 'bg-orange-50/70',
        borderColor: 'border-orange-200',
      };
    case 'Medium':
      return {
        textColor: 'text-amber-700',
        surfaceBg: 'bg-amber-50/70',
        borderColor: 'border-amber-200',
      };
    default:
      return {
        textColor: 'text-emerald-700',
        surfaceBg: 'bg-emerald-50/70',
        borderColor: 'border-emerald-200',
      };
  }
}

export const PredictionResultsPanel: React.FC<PredictionResultsPanelProps> = ({
  prediction,
  scoredFeatures,
  scenarioLog,
  activeScenarioId,
  isLoading,
  isDirty,
  error,
  onPredict,
  onSelectScenario,
}) => {
  const maxDriverAbs = prediction
    ? Math.max(
        0.1,
        ...prediction.raising_risk_drivers.map((d) => Math.abs(d.shap_value)),
        ...prediction.lowering_risk_drivers.map((d) => Math.abs(d.shap_value)),
      )
    : 0.5;

  return (
    <div className="flex-1 min-w-0 space-y-5">
      {/* Error Banner */}
      {error && (
        <div
          role="alert"
          className="bg-red-50 border border-red-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="w-5 h-5 text-red-600 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <h3 className="text-sm font-semibold text-red-900">
                Prediction service request failed
              </h3>
              <p className="text-xs text-red-700 mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onPredict}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-100/60 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {/* Unsaved Edits Banner */}
      {prediction && isDirty && !isLoading && (
        <div className="bg-amber-50/90 border border-amber-200 rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-medium text-amber-950">
            Subscriber configuration modified — submit to score the updated profile.
          </p>
          <button
            type="button"
            onClick={onPredict}
            className="px-3 py-1.5 rounded-lg bg-amber-900 text-white text-xs font-semibold hover:bg-amber-950 transition-colors whitespace-nowrap shrink-0"
          >
            Predict Churn Risk
          </button>
        </div>
      )}

      {/* Initial Loading Skeleton */}
      {isLoading && !prediction && (
        <div className="space-y-5" aria-busy="true" aria-label="Scoring customer">
          <div className="bg-white border border-slate-200 rounded-xl p-6 h-56 animate-pulse" />
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-6 h-80 animate-pulse" />
            <div className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-6 h-80 animate-pulse" />
          </div>
        </div>
      )}

      {/* Executive Risk Assessment Overview */}
      {prediction && scoredFeatures && (
        <>
          <section
            id="risk-overview"
            aria-label="Risk assessment summary"
            className={`bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden transition-opacity duration-150 ${
              isLoading ? 'opacity-65' : 'opacity-100'
            }`}
          >
            <div className="grid grid-cols-1 md:grid-cols-[270px_1fr] divide-y md:divide-y-0 md:divide-x divide-slate-200">
              {/* Left: Precision Gauge */}
              <div className="p-5 sm:p-6 flex flex-col items-center justify-center bg-slate-50/40">
                <ChurnGauge
                  probability={prediction.churn_probability}
                  threshold={prediction.threshold}
                  riskLevel={prediction.risk_level}
                />
                <div className="mt-3 text-xs text-slate-600">
                  Classification:{' '}
                  <span className="font-semibold text-slate-900">
                    {prediction.churn_prediction ? 'Churn Likely' : 'Likely Retained'}
                  </span>
                </div>
              </div>

              {/* Right: 2x2 Key Metrics Matrix + Recommended Playbook */}
              <div className="flex flex-col justify-between divide-y divide-slate-200">
                <div className="grid grid-cols-2 divide-x divide-slate-200">
                  <div className="p-5 space-y-1">
                    <div className="text-xs font-medium text-slate-500">
                      Risk Tier
                    </div>
                    <div
                      className={`text-2xl sm:text-3xl font-bold tracking-tight ${
                        getRiskStyle(prediction.risk_level).textColor
                      }`}
                    >
                      {prediction.risk_level}
                    </div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums">
                      Cutoff ≥ {(prediction.threshold * 100).toFixed(0)}%
                    </div>
                  </div>

                  <div className="p-5 space-y-1">
                    <div className="text-xs font-medium text-slate-500">
                      Outreach Decision
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                      {prediction.contact_recommended ? 'Contact' : 'Monitor'}
                    </div>
                    <div className="text-xs text-slate-500">
                      {prediction.contact_recommended
                        ? 'Actionable retention flag'
                        : 'Below intervention threshold'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 divide-x divide-slate-200">
                  <div className="p-5 space-y-1">
                    <div className="text-xs font-medium text-slate-500">
                      Expected Monthly Loss
                    </div>
                    <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                      ${prediction.expected_monthly_loss.toFixed(2)}
                    </div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums">
                      12-mo exposure: ${(prediction.expected_monthly_loss * 12).toFixed(0)}
                    </div>
                  </div>

                  <div className="p-5 space-y-1">
                    <div className="text-xs font-medium text-slate-500">
                      Total Charges Used
                    </div>
                    <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
                      ${prediction.total_charges_used.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums">
                      Monthly rate: ${scoredFeatures.MonthlyCharges.toFixed(2)}/mo
                    </div>
                  </div>
                </div>

                {/* Recommended Action Footer */}
                {(() => {
                  const style = getRiskStyle(prediction.risk_level);
                  return (
                    <div
                      className={`px-5 py-3.5 ${style.surfaceBg} flex flex-wrap items-center justify-between gap-2`}
                    >
                      <div className="text-xs text-slate-900">
                        <span className="font-semibold text-slate-700 mr-1.5">
                          Recommended action:
                        </span>
                        <span className="font-medium">
                          {prediction.recommended_action}
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </section>

          {/* 12-Column Explainability Suite */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
            <div className="xl:col-span-7 flex flex-col">
              <ShapDivergingChart
                shapContributions={prediction.shap_contributions}
                scoredFeatures={scoredFeatures}
              />
            </div>

            {/* Key Raising & Lowering Drivers with Magnitude Bars */}
            <section
              aria-labelledby="key-drivers-heading"
              className="xl:col-span-5 bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 sm:p-6 flex flex-col justify-between space-y-5"
            >
              <div>
                <h3
                  id="key-drivers-heading"
                  className="text-sm font-semibold text-slate-900"
                >
                  Why This Prediction?
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Primary drivers raising or lowering subscriber churn risk
                </p>
              </div>

              <div className="space-y-5 flex-1">
                {/* Raising Risk */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-red-700 pb-1.5 border-b border-slate-100">
                    <span className="inline-flex items-center gap-1.5">
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      Raising churn risk
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 font-normal">
                      SHAP push
                    </span>
                  </div>

                  {prediction.raising_risk_drivers.length === 0 ? (
                    <p className="text-xs text-slate-500 py-1">
                      No major risk factors
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {prediction.raising_risk_drivers.map((driver) => {
                        const widthPct = Math.min(
                          100,
                          (Math.abs(driver.shap_value) / maxDriverAbs) * 100,
                        );
                        return (
                          <div key={driver.feature} className="space-y-1">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-medium text-slate-800 truncate">
                                {driver.label}
                              </span>
                              <span className="font-mono font-semibold text-red-700 tabular-nums shrink-0">
                                +{driver.shap_value.toFixed(4)}
                              </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-red-50 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-red-600 transition-all duration-200"
                                style={{ width: `${Math.max(widthPct, 6)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Lowering Risk */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-blue-700 pb-1.5 border-b border-slate-100">
                    <span className="inline-flex items-center gap-1.5">
                      <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                      Lowering churn risk
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 font-normal">
                      SHAP push
                    </span>
                  </div>

                  {prediction.lowering_risk_drivers.length === 0 ? (
                    <p className="text-xs text-slate-500 py-1">
                      No major protective factors
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {prediction.lowering_risk_drivers.map((driver) => {
                        const widthPct = Math.min(
                          100,
                          (Math.abs(driver.shap_value) / maxDriverAbs) * 100,
                        );
                        return (
                          <div key={driver.feature} className="space-y-1">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-medium text-slate-800 truncate">
                                {driver.label}
                              </span>
                              <span className="font-mono font-semibold text-blue-700 tabular-nums shrink-0">
                                {driver.shap_value.toFixed(4)}
                              </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-blue-50 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-blue-600 transition-all duration-200"
                                style={{ width: `${Math.max(widthPct, 6)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed">
                Drivers with |SHAP| ≥ 0.05 are highlighted above; all 17 feature
                groups appear in the attribution chart.
              </div>
            </section>
          </div>
        </>
      )}

      {/* Scenario Comparison Log */}
      <section
        id="scenarios"
        aria-labelledby="scenarios-heading"
        className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-slate-500" aria-hidden="true" />
            <div>
              <h3
                id="scenarios-heading"
                className="text-sm font-semibold text-slate-900"
              >
                Evaluated Scenarios Comparison
              </h3>
              <p className="text-xs text-slate-500">
                Click any scored snapshot to inspect its SHAP profile and reload inputs
              </p>
            </div>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {scenarioLog.length} {scenarioLog.length === 1 ? 'run' : 'runs'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 font-medium text-slate-500">
                <th className="py-2.5 pl-5 pr-3">Profile</th>
                <th className="py-2.5 px-3">Contract</th>
                <th className="py-2.5 px-3">Internet</th>
                <th className="py-2.5 px-3 text-right">Tenure</th>
                <th className="py-2.5 px-3 text-right">Monthly</th>
                <th className="py-2.5 px-3 text-right">Probability</th>
                <th className="py-2.5 px-3">Risk Tier</th>
                <th className="py-2.5 px-3">Contact</th>
                <th className="py-2.5 pl-3 pr-5 text-right">Exp. Loss/mo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {scenarioLog.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-6 text-center text-slate-500">
                    Run a prediction to start comparing subscriber scenarios.
                  </td>
                </tr>
              ) : (
                scenarioLog.map((entry) => {
                  const isActive = entry.id === activeScenarioId;
                  const style = getRiskStyle(entry.prediction.risk_level);
                  return (
                    <tr
                      key={entry.id}
                      onClick={() => onSelectScenario(entry)}
                      className={`h-10 cursor-pointer transition-colors ${
                        isActive ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2 pl-5 pr-3 font-medium text-slate-900 whitespace-nowrap">
                        {entry.label}
                        <span className="ml-2 font-mono text-[11px] font-normal text-slate-400">
                          {entry.timestamp}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-slate-600 whitespace-nowrap">
                        {entry.features.Contract}
                      </td>
                      <td className="py-2 px-3 text-slate-600 whitespace-nowrap">
                        {entry.features.InternetService}
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-slate-700 tabular-nums">
                        {entry.features.tenure} mo
                      </td>
                      <td className="py-2 px-3 text-right font-mono text-slate-700 tabular-nums">
                        ${entry.features.MonthlyCharges.toFixed(2)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-semibold text-slate-900 tabular-nums">
                        {(entry.prediction.churn_probability * 100).toFixed(1)}%
                      </td>
                      <td className={`py-2 px-3 font-semibold whitespace-nowrap ${style.textColor}`}>
                        {entry.prediction.risk_level}
                      </td>
                      <td className="py-2 px-3 text-slate-700 whitespace-nowrap">
                        {entry.prediction.contact_recommended ? 'Yes' : 'No'}
                      </td>
                      <td className="py-2 pl-3 pr-5 text-right font-mono font-medium text-slate-900 tabular-nums">
                        ${entry.prediction.expected_monthly_loss.toFixed(2)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Tier Policy & Methodology Footer Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section
          id="risk-tiers"
          aria-labelledby="risk-tiers-heading"
          className="xl:col-span-7 bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 space-y-3"
        >
          <div>
            <h3
              id="risk-tiers-heading"
              className="text-sm font-semibold text-slate-900"
            >
              Risk Tier Outreach Policy
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Business-tuned 0.30 recall cutoff for prioritizing retention budget
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 font-medium text-slate-500">
                  <th className="py-2 pr-3">Tier</th>
                  <th className="py-2 px-3">Probability</th>
                  <th className="py-2 pl-3">Playbook Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {RISK_TIER_REFERENCE.map((row) => {
                  const isActive = prediction?.risk_level === row.tier;
                  const style = getRiskStyle(row.tier);
                  return (
                    <tr
                      key={row.tier}
                      className={isActive ? 'bg-slate-50 font-medium' : ''}
                    >
                      <td className={`py-2 pr-3 font-semibold ${style.textColor}`}>
                        {row.tier}
                      </td>
                      <td className="py-2 px-3 font-mono text-slate-700 tabular-nums whitespace-nowrap">
                        {row.range}
                      </td>
                      <td className="py-2 pl-3 text-slate-700">{row.action}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section
          id="methodology"
          aria-labelledby="methodology-heading"
          className="xl:col-span-5 bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-5 space-y-2.5"
        >
          <h3
            id="methodology-heading"
            className="text-sm font-semibold text-slate-900"
          >
            Model &amp; SHAP Methodology
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Predictions come from a calibrated Logistic Regression pipeline trained
            on the IBM Telco Customer Churn dataset with a 0.30 recall-oriented
            decision threshold.
          </p>
          <p className="text-xs text-slate-600 leading-relaxed">
            SHAP values measure each feature group&apos;s log-odds contribution
            relative to the average training subscriber. Correlated billing inputs
            (tenure, monthly charges, total charges) are combined into Tenure &amp;
            billing. Contributions indicate model associations, not proven causal
            effects.
          </p>
        </section>
      </div>
    </div>
  );
};
