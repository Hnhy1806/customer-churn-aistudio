import type {
  AddOnServiceKey,
  ContractOption,
  CustomerFeatures,
  CustomerPreset,
  Gender,
  InternetServiceOption,
  PaymentMethodOption,
} from '../types/churn';

export const PREDICT_API_URL =
  import.meta.env.VITE_PREDICT_API_URL ||
  'https://patent-leslie-explicitly-tar.trycloudflare.com/predict';

export const NUMERIC_RANGES = {
  tenure: { min: 0, max: 72, step: 1 },
  MonthlyCharges: { min: 18.25, max: 118.75, step: 5.0 },
} as const;

export const CONTRACT_OPTIONS: ContractOption[] = [
  'Month-to-month',
  'One year',
  'Two year',
];

export const PAYMENT_METHOD_OPTIONS: PaymentMethodOption[] = [
  'Bank transfer (automatic)',
  'Credit card (automatic)',
  'Electronic check',
  'Mailed check',
];

export const INTERNET_SERVICE_OPTIONS: InternetServiceOption[] = [
  'DSL',
  'Fiber optic',
  'No',
];

export const GENDER_OPTIONS: Gender[] = ['Female', 'Male'];

export const ADD_ON_SERVICES: { key: AddOnServiceKey; label: string }[] = [
  { key: 'OnlineSecurity', label: 'Online Security' },
  { key: 'OnlineBackup', label: 'Online Backup' },
  { key: 'DeviceProtection', label: 'Device Protection' },
  { key: 'TechSupport', label: 'Tech Support' },
  { key: 'StreamingTV', label: 'Streaming TV' },
  { key: 'StreamingMovies', label: 'Streaming Movies' },
];

/**
 * Exact default values from app/app.py collect_inputs()
 */
export const DEFAULT_CUSTOMER_FEATURES: CustomerFeatures = {
  gender: 'Female',
  SeniorCitizen: 0,
  Partner: 'No',
  Dependents: 'No',
  tenure: 12,
  PhoneService: 'Yes',
  MultipleLines: 'No',
  InternetService: 'Fiber optic',
  OnlineSecurity: 'No',
  OnlineBackup: 'No',
  DeviceProtection: 'No',
  TechSupport: 'No',
  StreamingTV: 'No',
  StreamingMovies: 'No',
  Contract: 'Month-to-month',
  PaperlessBilling: 'Yes',
  PaymentMethod: 'Electronic check',
  MonthlyCharges: 70.0,
  TotalCharges: 840.0,
};

/**
 * Real rows from the IBM Telco dataset (TEMPLATE_ROWS in app/app.py)
 */
export const CUSTOMER_PRESETS: CustomerPreset[] = [
  {
    id: 'default',
    name: 'App Default',
    summary: '12 mo · Fiber · Month-to-month',
    features: DEFAULT_CUSTOMER_FEATURES,
  },
  {
    id: '5178-LMXOP',
    name: '5178-LMXOP',
    summary: '1 mo · Fiber · $95.10/mo',
    features: {
      gender: 'Male',
      SeniorCitizen: 1,
      Partner: 'Yes',
      Dependents: 'No',
      tenure: 1,
      PhoneService: 'Yes',
      MultipleLines: 'Yes',
      InternetService: 'Fiber optic',
      OnlineSecurity: 'No',
      OnlineBackup: 'No',
      DeviceProtection: 'No',
      TechSupport: 'No',
      StreamingTV: 'Yes',
      StreamingMovies: 'Yes',
      Contract: 'Month-to-month',
      PaperlessBilling: 'Yes',
      PaymentMethod: 'Electronic check',
      MonthlyCharges: 95.1,
      TotalCharges: 95.1,
    },
  },
  {
    id: '7590-VHVEG',
    name: '7590-VHVEG',
    summary: '1 mo · DSL · $29.85/mo',
    features: {
      gender: 'Female',
      SeniorCitizen: 0,
      Partner: 'Yes',
      Dependents: 'No',
      tenure: 1,
      PhoneService: 'No',
      MultipleLines: 'No phone service',
      InternetService: 'DSL',
      OnlineSecurity: 'No',
      OnlineBackup: 'Yes',
      DeviceProtection: 'No',
      TechSupport: 'No',
      StreamingTV: 'No',
      StreamingMovies: 'No',
      Contract: 'Month-to-month',
      PaperlessBilling: 'Yes',
      PaymentMethod: 'Electronic check',
      MonthlyCharges: 29.85,
      TotalCharges: 29.85,
    },
  },
  {
    id: '5575-GNVDE',
    name: '5575-GNVDE',
    summary: '34 mo · One year · DSL',
    features: {
      gender: 'Male',
      SeniorCitizen: 0,
      Partner: 'No',
      Dependents: 'No',
      tenure: 34,
      PhoneService: 'Yes',
      MultipleLines: 'No',
      InternetService: 'DSL',
      OnlineSecurity: 'Yes',
      OnlineBackup: 'No',
      DeviceProtection: 'Yes',
      TechSupport: 'No',
      StreamingTV: 'No',
      StreamingMovies: 'No',
      Contract: 'One year',
      PaperlessBilling: 'No',
      PaymentMethod: 'Mailed check',
      MonthlyCharges: 56.95,
      TotalCharges: 1889.5,
    },
  },
  {
    id: '7469-LKBCI',
    name: '7469-LKBCI',
    summary: '16 mo · Two year · No internet',
    features: {
      gender: 'Male',
      SeniorCitizen: 0,
      Partner: 'No',
      Dependents: 'No',
      tenure: 16,
      PhoneService: 'Yes',
      MultipleLines: 'No',
      InternetService: 'No',
      OnlineSecurity: 'No internet service',
      OnlineBackup: 'No internet service',
      DeviceProtection: 'No internet service',
      TechSupport: 'No internet service',
      StreamingTV: 'No internet service',
      StreamingMovies: 'No internet service',
      Contract: 'Two year',
      PaperlessBilling: 'No',
      PaymentMethod: 'Credit card (automatic)',
      MonthlyCharges: 18.95,
      TotalCharges: 326.8,
    },
  },
];

export const RISK_TIER_REFERENCE = [
  {
    tier: 'Low',
    range: '< 30%',
    action: 'No outreach needed. Below the 0.30 contact threshold.',
    cadence: 'Standard lifecycle communications',
  },
  {
    tier: 'Medium',
    range: '30% – 49%',
    action: 'Low-cost touch: email or check-in call.',
    cadence: 'Automated onboarding & satisfaction touchpoint',
  },
  {
    tier: 'High',
    range: '50% – 69%',
    action: 'Proactive outreach: service review and a retention offer.',
    cadence: 'Dedicated retention specialist outreach',
  },
  {
    tier: 'Critical',
    range: '≥ 70%',
    action: 'Priority: personal call and a contract-upgrade offer.',
    cadence: 'Immediate priority phone outreach',
  },
] as const;

export function formatDriverLabel(feature: string, inputs: CustomerFeatures): string {
  if (feature === 'Tenure & billing') {
    return `Tenure & billing (${inputs.tenure} mo, $${Math.round(inputs.MonthlyCharges)}/mo)`;
  }
  const value = inputs[feature as keyof CustomerFeatures];
  if (feature === 'SeniorCitizen') {
    return `SeniorCitizen = ${value === 1 ? 'Yes' : 'No'}`;
  }
  if (value !== undefined && value !== null) {
    return `${feature} = ${String(value)}`;
  }
  return feature;
}
