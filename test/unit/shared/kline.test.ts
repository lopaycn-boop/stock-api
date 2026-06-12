import {
  normalizeKlineOptions,
  parseKlineNumber,
  createKline,
  isAvailableKlines,
} from "stocks/shared/kline";

describe("kline 工具函数", () => {
  describe("normalizeKlineOptions", () => {
    it("无参数返回默认值", () => {
      expect(normalizeKlineOptions()).toEqual({
        adjust: "none",
        count: 120,
        period: "day",
      });
    });

    it("空对象返回默认值", () => {
      expect(normalizeKlineOptions({})).toEqual({
        adjust: "none",
        count: 120,
        period: "day",
      });
    });

    it("保留有效参数", () => {
      expect(
        normalizeKlineOptions({ adjust: "qfq", count: 60, period: "week" })
      ).toEqual({
        adjust: "qfq",
        count: 60,
        period: "week",
      });
    });

    it("count 为负数或零时使用默认值", () => {
      expect(normalizeKlineOptions({ count: 0 }).count).toBe(120);
      expect(normalizeKlineOptions({ count: -5 }).count).toBe(120);
    });

    it("count 为非有限数时使用默认值", () => {
      expect(normalizeKlineOptions({ count: NaN }).count).toBe(120);
      expect(normalizeKlineOptions({ count: Infinity }).count).toBe(120);
    });

    it("count 有小数时向下取整", () => {
      expect(normalizeKlineOptions({ count: 50.9 }).count).toBe(50);
    });
  });

  describe("parseKlineNumber", () => {
    it("有效数字字符串转换为 number", () => {
      expect(parseKlineNumber("123.45")).toBe(123.45);
    });

    it("数字直接返回", () => {
      expect(parseKlineNumber(42)).toBe(42);
    });

    it("无效值返回 0", () => {
      expect(parseKlineNumber("abc")).toBe(0);
      expect(parseKlineNumber(undefined)).toBe(0);
      expect(parseKlineNumber(null)).toBe(0);
      expect(parseKlineNumber(NaN)).toBe(0);
      expect(parseKlineNumber(Infinity)).toBe(0);
    });
  });

  describe("createKline", () => {
    it("创建标准 Kline 对象", () => {
      const kline = createKline({
        close: "100.5",
        date: "2026-01-01",
        high: "110",
        low: "90",
        open: "95",
        source: "tencent",
        volume: "1000000",
      });

      expect(kline).toEqual({
        close: 100.5,
        date: "2026-01-01",
        high: 110,
        low: 90,
        open: 95,
        source: "tencent",
        volume: 1000000,
      });
    });

    it("volume 为 undefined 时不包含 volume 字段", () => {
      const kline = createKline({
        close: "100",
        date: "2026-01-01",
        high: "110",
        low: "90",
        open: "95",
        source: "sina",
      });

      expect(kline).not.toHaveProperty("volume");
    });

    it("无效数字值转为 0", () => {
      const kline = createKline({
        close: "bad",
        date: "2026-01-01",
        high: undefined,
        low: null,
        open: "",
        source: "eastmoney",
        volume: "NaN",
      });

      expect(kline.close).toBe(0);
      expect(kline.high).toBe(0);
      expect(kline.low).toBe(0);
      expect(kline.open).toBe(0);
      expect(kline.volume).toBe(0);
    });
  });

  describe("isAvailableKlines", () => {
    it("非空数组返回 true", () => {
      expect(
        isAvailableKlines([
          {
            close: 100,
            date: "2026-01-01",
            high: 110,
            low: 90,
            open: 95,
          },
        ])
      ).toBe(true);
    });

    it("空数组返回 false", () => {
      expect(isAvailableKlines([])).toBe(false);
    });
  });
});
