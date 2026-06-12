import Stock from "../../../types/utils/stock";
import { computePercent, normalizeStockCode, numberAt } from "../../shared/stock-parse";

export function parseTencentStock(code: string, params: string[]): Stock {
  const now = getTencentStockNow(params);
  const yesterday = getTencentStockYesterday(params);

  return {
    code: getTencentStockCode(code),
    name: getTencentStockName(params),
    percent: computePercent(now, yesterday),
    now,
    low: getTencentStockLow(params),
    high: getTencentStockHigh(params),
    yesterday,
  };
}

export function getTencentStockCode(code: string): string {
  return normalizeStockCode(code);
}

export function getTencentStockName(params: string[]): string {
  return String(params[1] || "---");
}

export function getTencentStockNow(params: string[]): number {
  return numberAt(params, 3);
}

export function getTencentStockLow(params: string[]): number {
  return numberAt(params, 34);
}

export function getTencentStockHigh(params: string[]): number {
  return numberAt(params, 33);
}

export function getTencentStockYesterday(params: string[]): number {
  return numberAt(params, 4);
}

export function getTencentStockPercent(params: string[]): number {
  return computePercent(getTencentStockNow(params), getTencentStockYesterday(params));
}

const TencentStockTransform = {
  parse: parseTencentStock,
  getCode: getTencentStockCode,
  getName: getTencentStockName,
  getNow: getTencentStockNow,
  getLow: getTencentStockLow,
  getHigh: getTencentStockHigh,
  getYesterday: getTencentStockYesterday,
  getPercent: getTencentStockPercent,
  getStock: parseTencentStock,
};

export default TencentStockTransform;
