import { DEFAULT_STOCK } from "../../utils/constant";
import StockApi from "../../types/stocks";
import Kline, { KlineOptions } from "../../types/utils/kline";
import Stock, { StockSource } from "../../types/utils/stock";
import eastmoney from "../eastmoney";
import sina from "../sina";
import { normalizeStock } from "../shared/normalize";
import {
  normalizeCodes,
  StockProviderApi,
  StockProviderInspection,
} from "../shared/provider";
import tencent from "../tencent";

export type AutoStockProvider = {
  name: Exclude<StockSource, "base">;
  api: StockProviderApi;
};

export type AutoStockInspection = {
  code: string;
  source: StockSource;
  stock: Stock;
  sources: StockProviderInspection[];
};

export interface AutoStockApi extends StockApi {
  inspectStock(code: string): Promise<AutoStockInspection>;
}

const providers: AutoStockProvider[] = [
  { name: "tencent", api: tencent },
  { name: "sina", api: sina },
  { name: "eastmoney", api: eastmoney },
];

export function createAutoStockApi(autoProviders: AutoStockProvider[]): AutoStockApi {
  const api: AutoStockApi = {
    async getStock(code: string): Promise<Stock> {
      return (await api.inspectStock(code)).stock;
    },

    async getStocks(codes: string[]): Promise<Stock[]> {
      return Promise.all(normalizeCodes(codes).map((code) => api.getStock(code)));
    },

    async getKlines(code: string, options?: KlineOptions): Promise<Kline[]> {
      let lastError: unknown;
      let anySucceeded = false;

      for (const provider of getKlineProviders(autoProviders)) {
        try {
          const klines = await provider.api.getKlines(code, options);
          anySucceeded = true;

          if (klines.length > 0) {
            return klines;
          }
        } catch (error) {
          lastError = error;
        }
      }

      if (!anySucceeded && lastError !== undefined) {
        throw lastError;
      }

      return [];
    },

    async searchStocks(key: string): Promise<Stock[]> {
      let lastError: unknown;
      let anySucceeded = false;

      for (const provider of autoProviders) {
        try {
          const results = await provider.api.searchStocks(key);
          anySucceeded = true;
          const availableStocks = results.filter(isAvailableStock);

          if (availableStocks.length > 0) {
            return availableStocks.map((stock) =>
              normalizeStock(stock, provider.name)
            );
          }
        } catch (error) {
          lastError = error;
        }
      }

      if (!anySucceeded && lastError !== undefined) {
        throw lastError;
      }

      return [];
    },

    async inspectStock(code: string): Promise<AutoStockInspection> {
      const sources: StockProviderInspection[] = [];
      let selectedStock: Stock | undefined;
      let selectedSource: StockSource = "base";

      for (const provider of autoProviders) {
        const inspection = await provider.api.inspectStock(code);
        sources.push(inspection);

        if (!selectedStock && inspection.status === "success" && inspection.stock) {
          selectedStock = inspection.stock;
          selectedSource = inspection.source;
        }
      }

      const stock = selectedStock || normalizeStock({ ...DEFAULT_STOCK, code }, "base");

      return {
        code,
        source: selectedSource,
        stock,
        sources,
      };
    },
  };

  return api;
}

const Auto = createAutoStockApi(providers);

function getKlineProviders(autoProviders: AutoStockProvider[]): AutoStockProvider[] {
  const order = new Map<AutoStockProvider["name"], number>([
    ["tencent", 0],
    ["sina", 1],
    ["eastmoney", 2],
  ]);

  return [...autoProviders].sort(
    (left, right) =>
      (order.get(left.name) ?? Number.MAX_SAFE_INTEGER) -
      (order.get(right.name) ?? Number.MAX_SAFE_INTEGER)
  );
}

function isAvailableStock(stock: Stock | undefined): stock is Stock {
  return Boolean(stock && stock.name !== DEFAULT_STOCK.name);
}

export default Auto;
