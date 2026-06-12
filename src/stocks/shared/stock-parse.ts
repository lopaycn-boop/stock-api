import { DEFAULT_NUMBER, DEFAULT_STRING } from "../../utils/constant";

export function numberAt(params: string[], index: number): number {
  return Number(params[index] || DEFAULT_NUMBER);
}

export function stringAt(params: string[], index: number): string {
  return String(params[index] || DEFAULT_STRING);
}

export function normalizeStockCode(code: string): string {
  return String(code).toUpperCase();
}

export function computePercent(now: number, yesterday: number): number {
  return now && yesterday ? now / yesterday - 1 : DEFAULT_NUMBER;
}
