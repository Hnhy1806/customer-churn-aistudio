export type YesNo = 'Yes' | 'No';
export type Gender = 'Female' | 'Male';
export type MultipleLinesOption = 'No' | 'No phone service' | 'Yes';
export type InternetServiceOption = 'DSL' | 'Fiber optic' | 'No';
export type AddOnServiceOption = 'No' | 'No internet service' | 'Yes';
export type ContractOption = 'Month-to-month' | 'One year' | 'Two year';
export type PaymentMethodOption =
  | 'Bank transfer (automatic)'
  | 'Credit card (automatic)'
  | 'Electronic check'
  | 'Mailed check';

export type AddOnServiceKey =
  | 'OnlineSecurity'
  | 'OnlineBackup'
  | 'DeviceProtection'
  | 'TechSupport'
  | 'StreamingTV'
  | 'StreamingMovies';

export interface CustomerFeatures {
  gender: Gender;
  SeniorCitizen: 0 | 1;
  Partner: YesNo;
  Dependents: YesNo;
  tenure: number;
  PhoneService: YesNo;
  MultipleLines: MultipleLinesOption;
  InternetService: InternetServiceOption;
  OnlineSecurity: AddOnServiceOption;
  OnlineBackup: AddOnServiceOption;
  DeviceProtection: AddOnServiceOption;
  TechSupport: AddOnServiceOption;
  StreamingTV: AddOnServiceOption;
  StreamingMovies: AddOnServiceOption;
  Contract: ContractOption;
  PaperlessBilling: YesNo;
  PaymentMethod: PaymentMethodOption;
  MonthlyCharges: number;
  TotalCharges: number | null;
}

export interface FeatureDriver {
  feature: string;
  label: string;
  shap_value: number;
}

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

export interface PredictionResponse {
  churn_probability: number;
  churn_prediction: boolean;
  contact_recommended: boolean;
  threshold: number;
  risk_level: string;
  recommended_action: string;
  expected_monthly_loss: number;
  total_charges_used: number;
  raising_risk_drivers: FeatureDriver[];
  lowering_risk_drivers: FeatureDriver[];
  shap_contributions: Record<string, number>;
}

export interface CustomerPreset {
  id: string;
  name: string;
  summary: string;
  features: CustomerFeatures;
}

export interface ScenarioLogEntry {
  id: string;
  label: string;
  timestamp: string;
  features: CustomerFeatures;
  prediction: PredictionResponse;
}
