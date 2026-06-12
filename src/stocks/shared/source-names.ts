import { StockSource } from "../../types/utils/stock";

export type SourceName = Exclude<StockSource, "base">;
export type SourceNameWithAuto = "auto" | SourceName;

export const sourceNames: SourceName[] = ["tencent", "sina", "eastmoney"];
export const sourceNamesWithAuto: SourceNameWithAuto[] = ["auto", ...sourceNames];
