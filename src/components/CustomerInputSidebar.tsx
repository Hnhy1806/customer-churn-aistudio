import React from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import {
  ADD_ON_SERVICES,
  CONTRACT_OPTIONS,
  CUSTOMER_PRESETS,
  DEFAULT_CUSTOMER_FEATURES,
  GENDER_OPTIONS,
  INTERNET_SERVICE_OPTIONS,
  NUMERIC_RANGES,
  PAYMENT_METHOD_OPTIONS,
} from '../constants/churn';
import type {
  AddOnServiceKey,
  ContractOption,
  CustomerFeatures,
  Gender,
  InternetServiceOption,
  MultipleLinesOption,
  PaymentMethodOption,
  YesNo,
} from '../types/churn';

interface CustomerInputSidebarProps {
  features: CustomerFeatures;
  selectedPresetId: string;
  customTotalCharges: boolean;
  isLoading: boolean;
  onChange: (next: CustomerFeatures) => void;
  onSelectPreset: (presetId: string) => void;
  onToggleCustomTotalCharges: (enabled: boolean) => void;
  onReset: () => void;
  onPredict: () => void;
}

interface CompactToggleProps<T extends string> {
  label: string;
  value: T;
  options: readonly T[];
  disabled?: boolean;
  disabledLabel?: string;
  onChange: (next: T) => void;
}

function CompactToggle<T extends string>({
  label,
  value,
  options,
  disabled = false,
  disabledLabel,
  onChange,
}: CompactToggleProps<T>) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-700 truncate">{label}</span>
        {disabled && disabledLabel && (
          <span className="text-[11px] font-mono text-slate-400 truncate">
            {disabledLabel}
          </span>
        )}
      </div>
      <div
        role="group"
        aria-label={label}
        className={`grid grid-cols-2 rounded-lg p-0.5 border ${
          disabled
            ? 'bg-slate-100/70 border-slate-200/60 opacity-55'
            : 'bg-slate-100 border-slate-200/90'
        }`}
      >
        {options.map((option) => {
          const active = !disabled && value === option;
          return (
            <button
              key={option}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              onClick={() => onChange(option)}
              className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                active
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 disabled:pointer-events-none'
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const CustomerInputSidebar: React.FC<CustomerInputSidebarProps> = ({
  features,
  selectedPresetId,
  customTotalCharges,
  isLoading,
  onChange,
  onSelectPreset,
  onToggleCustomTotalCharges,
  onReset,
  onPredict,
}) => {
  const estimatedTotal = Math.round(features.tenure * features.MonthlyCharges * 100) / 100;

  const updateAccountField = <K extends keyof CustomerFeatures>(
    key: K,
    val: CustomerFeatures[K],
  ) => {
    const updated: CustomerFeatures = { ...features, [key]: val };
    if (!customTotalCharges && (key === 'tenure' || key === 'MonthlyCharges')) {
      updated.TotalCharges =
        Math.round(Number(updated.tenure) * Number(updated.MonthlyCharges) * 100) / 100;
    }
    onChange(updated);
  };

  const handlePhoneChange = (nextPhone: YesNo) => {
    const nextMultiple: MultipleLinesOption =
      nextPhone === 'No'
        ? 'No phone service'
        : features.MultipleLines === 'No phone service'
          ? 'No'
          : features.MultipleLines;

    onChange({
      ...features,
      PhoneService: nextPhone,
      MultipleLines: nextMultiple,
    });
  };

  const handleInternetChange = (nextInternet: InternetServiceOption) => {
    const nextAddOns = ADD_ON_SERVICES.reduce(
      (acc, { key }) => {
        if (nextInternet === 'No') {
          acc[key] = 'No internet service';
        } else {
          acc[key] =
            features[key] === 'No internet service' ? 'No' : features[key];
        }
        return acc;
      },
      {} as Pick<CustomerFeatures, AddOnServiceKey>,
    );

    onChange({
      ...features,
      InternetService: nextInternet,
      ...nextAddOns,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onPredict();
  };

  const isDefault =
    JSON.stringify(features) === JSON.stringify(DEFAULT_CUSTOMER_FEATURES) &&
    !customTotalCharges;

  return (
    <aside className="w-full lg:w-[380px] xl:w-[400px] shrink-0 bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
      <form onSubmit={handleSubmit} className="divide-y divide-slate-200">
        {/* Header & Sample Selector */}
        <div className="p-4 sm:p-5 bg-slate-50/60 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Subscriber Configuration
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Adjust attributes or load a reference customer
              </p>
            </div>
            <button
              type="button"
              onClick={onReset}
              disabled={isDefault || isLoading}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-md hover:bg-slate-50 hover:text-slate-900 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              Reset
            </button>
          </div>

          <select
            id="preset-select"
            aria-label="Sample customer presets"
            value={selectedPresetId}
            onChange={(e) => onSelectPreset(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            {CUSTOMER_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name} — {preset.summary}
              </option>
            ))}
            {selectedPresetId === 'custom' && (
              <option value="custom">Custom profile (unsaved edits)</option>
            )}
          </select>
        </div>

        {/* Section 1: Account & Billing */}
        <div className="p-4 sm:p-5 space-y-3.5">
          <h3 className="text-xs font-semibold text-slate-900">
            Account &amp; Billing
          </h3>

          {/* Tenure */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="tenure-slider"
                className="text-xs font-medium text-slate-700"
              >
                Tenure (months)
              </label>
              <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                {features.tenure} mo
              </span>
            </div>
            <input
              id="tenure-slider"
              type="range"
              min={NUMERIC_RANGES.tenure.min}
              max={NUMERIC_RANGES.tenure.max}
              step={NUMERIC_RANGES.tenure.step}
              value={features.tenure}
              onChange={(e) => updateAccountField('tenure', Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-700"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-400 tabular-nums">
              <span>0 mo</span>
              <span>24 mo</span>
              <span>48 mo</span>
              <span>72 mo</span>
            </div>
          </div>

          {/* Contract & Payment Method */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label
                htmlFor="contract-select"
                className="block text-xs font-medium text-slate-700"
              >
                Contract
              </label>
              <select
                id="contract-select"
                value={features.Contract}
                onChange={(e) =>
                  updateAccountField('Contract', e.target.value as ContractOption)
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {CONTRACT_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="payment-select"
                className="block text-xs font-medium text-slate-700"
              >
                Payment method
              </label>
              <select
                id="payment-select"
                value={features.PaymentMethod}
                onChange={(e) =>
                  updateAccountField(
                    'PaymentMethod',
                    e.target.value as PaymentMethodOption,
                  )
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {PAYMENT_METHOD_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Monthly Charges */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="monthly-charges-input"
                className="text-xs font-medium text-slate-700"
              >
                Monthly charges ($)
              </label>
              <div className="relative w-24">
                <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">
                  $
                </span>
                <input
                  id="monthly-charges-input"
                  type="number"
                  min={NUMERIC_RANGES.MonthlyCharges.min}
                  max={NUMERIC_RANGES.MonthlyCharges.max}
                  step="0.05"
                  value={features.MonthlyCharges}
                  onChange={(e) => {
                    const raw = Number(e.target.value);
                    if (!Number.isNaN(raw)) {
                      const clamped = Math.min(
                        NUMERIC_RANGES.MonthlyCharges.max,
                        Math.max(NUMERIC_RANGES.MonthlyCharges.min, raw),
                      );
                      updateAccountField('MonthlyCharges', clamped);
                    }
                  }}
                  className="w-full rounded-md border border-slate-200 bg-white pl-5 pr-2 py-1 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>
            <input
              aria-label="Monthly charges slider"
              type="range"
              min={NUMERIC_RANGES.MonthlyCharges.min}
              max={NUMERIC_RANGES.MonthlyCharges.max}
              step={NUMERIC_RANGES.MonthlyCharges.step}
              value={features.MonthlyCharges}
              onChange={(e) =>
                updateAccountField('MonthlyCharges', Number(e.target.value))
              }
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-700"
            />
          </div>

          {/* Paperless & Total Charges Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end pt-0.5">
            <CompactToggle<YesNo>
              label="Paperless billing"
              value={features.PaperlessBilling}
              options={['Yes', 'No']}
              onChange={(val) => updateAccountField('PaperlessBilling', val)}
            />

            <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-2.5 py-1.5 flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500">Est. total</span>
              <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                ${(customTotalCharges ? features.TotalCharges ?? estimatedTotal : estimatedTotal).toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>
          </div>

          {/* Optional TotalCharges override */}
          <div className="space-y-1.5">
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={customTotalCharges}
                onChange={(e) => onToggleCustomTotalCharges(e.target.checked)}
                className="rounded border-slate-300 text-blue-700 focus:ring-blue-700"
              />
              Override estimated total charges
            </label>
            {customTotalCharges && (
              <div className="relative">
                <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">
                  $
                </span>
                <input
                  aria-label="Custom total charges"
                  type="number"
                  min={0}
                  step="0.05"
                  value={features.TotalCharges ?? ''}
                  placeholder={estimatedTotal.toFixed(2)}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateAccountField(
                      'TotalCharges',
                      val === '' ? null : Math.max(0, Number(val)),
                    );
                  }}
                  className="w-full rounded-lg border border-slate-200 bg-white pl-6 pr-3 py-1.5 font-mono text-xs text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
                />
              </div>
            )}
          </div>
        </div>

        {/* Section 2: Subscribed Services */}
        <div className="p-4 sm:p-5 space-y-3">
          <h3 className="text-xs font-semibold text-slate-900">
            Subscribed Services
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <CompactToggle<YesNo>
              label="Phone service"
              value={features.PhoneService}
              options={['Yes', 'No']}
              onChange={handlePhoneChange}
            />

            <CompactToggle<MultipleLinesOption>
              label="Multiple lines"
              value={features.MultipleLines}
              options={['No', 'Yes']}
              disabled={features.PhoneService === 'No'}
              disabledLabel="No phone"
              onChange={(val) => updateAccountField('MultipleLines', val)}
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="internet-select"
              className="block text-xs font-medium text-slate-700"
            >
              Internet service
            </label>
            <select
              id="internet-select"
              value={features.InternetService}
              onChange={(e) =>
                handleInternetChange(e.target.value as InternetServiceOption)
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              {INTERNET_SERVICE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-0.5">
            {ADD_ON_SERVICES.map(({ key, label }) => (
              <CompactToggle<'No' | 'Yes'>
                key={key}
                label={label}
                value={features[key] === 'Yes' ? 'Yes' : 'No'}
                options={['No', 'Yes']}
                disabled={features.InternetService === 'No'}
                disabledLabel="No internet"
                onChange={(val) => updateAccountField(key, val)}
              />
            ))}
          </div>
        </div>

        {/* Section 3: Demographics */}
        <div className="p-4 sm:p-5 space-y-3">
          <h3 className="text-xs font-semibold text-slate-900">Demographics</h3>

          <div className="grid grid-cols-2 gap-3">
            <CompactToggle<Gender>
              label="Gender"
              value={features.gender}
              options={GENDER_OPTIONS}
              onChange={(val) => updateAccountField('gender', val)}
            />

            <CompactToggle<YesNo>
              label="Senior citizen"
              value={features.SeniorCitizen === 1 ? 'Yes' : 'No'}
              options={['No', 'Yes']}
              onChange={(val) =>
                updateAccountField('SeniorCitizen', val === 'Yes' ? 1 : 0)
              }
            />

            <CompactToggle<YesNo>
              label="Partner"
              value={features.Partner}
              options={['No', 'Yes']}
              onChange={(val) => updateAccountField('Partner', val)}
            />

            <CompactToggle<YesNo>
              label="Dependents"
              value={features.Dependents}
              options={['No', 'Yes']}
              onChange={(val) => updateAccountField('Dependents', val)}
            />
          </div>
        </div>

        {/* Submit Footer */}
        <div className="p-4 sm:p-5 bg-slate-50/80 space-y-2.5">
          <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono tabular-nums">
            <span className="truncate">{features.Contract}</span>
            <span className="shrink-0">
              {features.tenure} mo · ${features.MonthlyCharges.toFixed(2)}/mo
            </span>
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 active:bg-blue-900 disabled:opacity-60 disabled:cursor-wait transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {isLoading ? 'Scoring customer…' : 'Predict Churn Risk'}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </aside>
  );
};
