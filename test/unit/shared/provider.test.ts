import {
  normalizeCodes,
  createMissingStock,
  splitRows,
  getAssignedValue,
  getDelimitedParams,
  createStockInspection,
  createStockProvider,
} from "stocks/shared/provider";
import Stock from "types/utils/stock";

describe("provider 工具函数", () => {
  describe("normalizeCodes", () => {
    it("去除空字符串", () => {
      expect(normalizeCodes(["SH600519", "", "SZ000001"])).toEqual([
        "SH600519",
        "SZ000001",
      ]);
    });

    it("去除重复代码", () => {
      expect(normalizeCodes(["SH600519", "SH600519", "SZ000001"])).toEqual([
        "SH600519",
        "SZ000001",
      ]);
    });

    it("空数组返回空", () => {
      expect(normalizeCodes([])).toEqual([]);
    });

    it("全部为空字符串时返回空", () => {
      expect(normalizeCodes(["", "", ""])).toEqual([]);
    });
  });

  describe("createMissingStock", () => {
    it("创建带指定 code 的默认股票", () => {
      const stock = createMissingStock("SH600519");
      expect(stock.code).toBe("SH600519");
      expect(stock.name).toBe("---");
      expect(stock.now).toBe(0);
      expect(stock.low).toBe(0);
      expect(stock.high).toBe(0);
      expect(stock.percent).toBe(0);
      expect(stock.yesterday).toBe(0);
    });
  });

  describe("splitRows", () => {
    it("按分号换行分割行", () => {
      expect(splitRows('var a="1,2,3";\nvar b="4,5,6";\n')).toEqual([
        'var a="1,2,3"',
        'var b="4,5,6"',
      ]);
    });

    it("过滤空行", () => {
      expect(splitRows('var a="1";\n')).toEqual(['var a="1"']);
    });

    it("空字符串返回空数组", () => {
      expect(splitRows("")).toEqual([]);
    });
  });

  describe("getAssignedValue", () => {
    it("提取等号后的值", () => {
      expect(getAssignedValue('var hq="1,2,3"')).toBe('"1,2,3"');
    });

    it("无等号返回空字符串", () => {
      expect(getAssignedValue("no_equals")).toBe("");
    });

    it("多个等号取第二段", () => {
      expect(getAssignedValue("a=b=c")).toBe("b");
    });
  });

  describe("getDelimitedParams", () => {
    it("按分隔符拆分赋值语句的值", () => {
      expect(getDelimitedParams('var a="1,2,3"', ",")).toEqual([
        "1",
        "2",
        '3"',
      ]);
    });

    it("使用波浪号分隔符", () => {
      expect(getDelimitedParams('x="a~b~c"', "~")).toEqual(["a", "b", 'c"']);
    });
  });

  describe("createStockInspection", () => {
    it("getStock 返回有效股票时状态为 success", async () => {
      const stock: Stock = {
        code: "SH600519",
        name: "贵州茅台",
        now: 1500,
        low: 1400,
        high: 1550,
        percent: 0.02,
        yesterday: 1470,
      };

      const inspection = await createStockInspection(
        "tencent",
        "SH600519",
        async () => stock
      );

      expect(inspection.status).toBe("success");
      expect(inspection.source).toBe("tencent");
      expect(inspection.code).toBe("SH600519");
      expect(inspection.stock).toBeDefined();
      expect(inspection.stock?.source).toBe("tencent");
    });

    it("getStock 返回空股票时状态为 empty", async () => {
      const stock: Stock = {
        code: "SH600519",
        name: "---",
        now: 0,
        low: 0,
        high: 0,
        percent: 0,
        yesterday: 0,
      };

      const inspection = await createStockInspection(
        "sina",
        "SH600519",
        async () => stock
      );

      expect(inspection.status).toBe("empty");
      expect(inspection.source).toBe("sina");
    });

    it("getStock 抛出异常时状态为 error", async () => {
      const inspection = await createStockInspection(
        "eastmoney",
        "SH600519",
        async () => {
          throw new Error("network failure");
        }
      );

      expect(inspection.status).toBe("error");
      expect(inspection.error).toBe("network failure");
      expect(inspection.source).toBe("eastmoney");
    });

    it("非 Error 异常也能获取 error 信息", async () => {
      const inspection = await createStockInspection(
        "tencent",
        "SH600519",
        async () => {
          throw "string error";
        }
      );

      expect(inspection.status).toBe("error");
      expect(inspection.error).toBe("string error");
    });
  });

  describe("createStockProvider", () => {
    const mockCodeTransform = {
      transform: (code: string) => code.toLowerCase(),
      transforms: (codes: string[]) => codes.map((c) => c.toLowerCase()),
    };

    const baseConfig = {
      kline: {
        getKlines: async () => [],
      },
      source: "tencent" as const,
      quote: {
        codeTransform: mockCodeTransform,
        delimiter: ",",
        encoding: "utf-8",
        getUrl: (apiCodes: string[]) =>
          `https://example.com?codes=${apiCodes.join(",")}`,
        isMissing: (row: string) => row === "",
        parseStock: (code: string, params: string[]): Stock => ({
          code,
          name: params[0] || "---",
          now: Number(params[1]) || 0,
          low: Number(params[2]) || 0,
          high: Number(params[3]) || 0,
          percent: Number(params[4]) || 0,
          yesterday: Number(params[5]) || 0,
        }),
      },
      search: {
        encoding: "utf-8",
        getUrl: (key: string) => `https://example.com/search?q=${key}`,
        parseCodes: (body: string) => body.split(",").filter(Boolean),
      },
    };

    beforeEach(() => {
      jest.restoreAllMocks();
    });

    it("getStocks 空数组返回空", async () => {
      const provider = createStockProvider(baseConfig);

      jest.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: true,
        status: 200,
        arrayBuffer: async () => new ArrayBuffer(0),
        headers: new Headers(),
      } as unknown as Response);

      const result = await provider.getStocks([]);
      expect(result).toEqual([]);
    });

    it("getStock 解析并返回股票数据", async () => {
      const body = 'var sh600519="茅台,1500,1400,1550,0.02,1470";\n';
      const encoded = new TextEncoder().encode(body);

      jest.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: true,
        status: 200,
        arrayBuffer: async () => encoded.buffer,
        headers: new Headers(),
      } as unknown as Response);

      const provider = createStockProvider(baseConfig);
      const stock = await provider.getStock("SH600519");

      expect(stock.code).toBe("SH600519");
    });

    it("getKlines 委托给 kline config", async () => {
      const mockKlines = [
        { close: 100, date: "2026-01-01", high: 110, low: 90, open: 95 },
      ];
      const config = {
        ...baseConfig,
        kline: { getKlines: async () => mockKlines },
      };
      const provider = createStockProvider(config);

      const result = await provider.getKlines("SH600519", { period: "day" });
      expect(result).toEqual(mockKlines);
    });

    it("inspectStock 返回诊断结果", async () => {
      const body = 'var sh600519="茅台,1500,1400,1550,0.02,1470";\n';
      const encoded = new TextEncoder().encode(body);

      jest.spyOn(globalThis, "fetch").mockResolvedValue({
        ok: true,
        status: 200,
        arrayBuffer: async () => encoded.buffer,
        headers: new Headers(),
      } as unknown as Response);

      const provider = createStockProvider(baseConfig);
      const inspection = await provider.inspectStock("SH600519");

      expect(inspection.source).toBe("tencent");
      expect(inspection.code).toBe("SH600519");
      expect(["success", "empty"]).toContain(inspection.status);
    });
  });
});
