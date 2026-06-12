// Stocks
import auto from "./auto";
import base from "./base";
import eastmoney from "./eastmoney";
import sina from "./sina";
import tencent from "./tencent";
import { getProviderCapabilities } from "./shared/capabilities";
import {
  sourceNames,
  type SourceName,
} from "./shared/source-names";

export type StockProviderName = SourceName;

export function getSources(): StockProviderName[] {
  return [...sourceNames];
}

export { auto, base, eastmoney, getProviderCapabilities, sina, tencent };

export default {
  auto,
  base,
  eastmoney,
  getProviderCapabilities,
  getSources,
  sina,
  tencent,
};
