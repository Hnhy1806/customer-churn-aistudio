import { PREDICT_API_URL } from '../constants/churn';
import type { CustomerFeatures, PredictionResponse } from '../types/churn';

interface ValidationErrorItem {
  loc?: (string | number)[];
  msg?: string;
}

export class PredictionApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'PredictionApiError';
    this.status = status;
  }
}

export async function predictCustomerChurn(
  features: CustomerFeatures,
  signal?: AbortSignal,
): Promise<PredictionResponse> {
  const response = await fetch(PREDICT_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(features),
    signal,
  });

  if (!response.ok) {
    let message = `Prediction request failed (HTTP ${response.status})`;
    try {
      const errorBody = await response.json();
      if (Array.isArray(errorBody?.detail)) {
        const details = (errorBody.detail as ValidationErrorItem[])
          .map((item) => {
            const path = item.loc ? item.loc.join('.') : 'input';
            return `${path}: ${item.msg ?? 'invalid value'}`;
          })
          .join('; ');
        if (details) {
          message = `Validation error: ${details}`;
        }
      } else if (typeof errorBody?.detail === 'string') {
        message = errorBody.detail;
      }
    } catch {
      // Keep default HTTP status message when response body is not JSON
    }
    throw new PredictionApiError(message, response.status);
  }

  return (await response.json()) as PredictionResponse;
}
