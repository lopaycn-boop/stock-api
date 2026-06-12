import {
  COMMON_SH,
  COMMON_SZ,
} from "../../base/utils/constant";
import { StockCodeError } from "../../../errors";
import { ERROR_COMMON_CODE } from "../../../utils/constant";
import { isSafeStockCode } from "../../shared/code-mapper";

export function transformEastmoneyCommonCode(code: string): string {
  const normalizedCode = String(code).toUpperCase();

  if (normalizedCode.startsWith(COMMON_SH)) {
    const value = normalizedCode.slice(COMMON_SH.length);
    if (!isSafeStockCode(value)) {
      throw new StockCodeError(ERROR_COMMON_CODE);
    }
    return `1.${value}`;
  }

  if (normalizedCode.startsWith(COMMON_SZ)) {
    const value = normalizedCode.slice(COMMON_SZ.length);
    if (!isSafeStockCode(value)) {
      throw new StockCodeError(ERROR_COMMON_CODE);
    }
    return `0.${value}`;
  }

  throw new StockCodeError(ERROR_COMMON_CODE);
}

const EastmoneyCommonCodeTransform = {
  transform: transformEastmoneyCommonCode,
  transforms(codes: string[]): string[] {
    return codes.map(transformEastmoneyCommonCode);
  },
};

export default EastmoneyCommonCodeTransform;
