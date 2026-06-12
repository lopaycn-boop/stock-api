import iconv from "utils/iconv";

describe("iconv", () => {
  it("UTF-8 解码", () => {
    const text = "Hello, 股票";
    const body = new TextEncoder().encode(text).buffer;
    expect(iconv.decode(body, "utf-8")).toBe(text);
  });

  it("GBK 编码映射为 gb18030", () => {
    const text = "test";
    const body = new TextEncoder().encode(text).buffer;
    // gb18030 is a superset of ASCII, so ASCII text decodes identically
    expect(iconv.decode(body, "gbk")).toBe(text);
    expect(iconv.decode(body, "GBK")).toBe(text);
  });

  it("非 GBK 编码原样传递", () => {
    const text = "hello";
    const body = new TextEncoder().encode(text).buffer;
    expect(iconv.decode(body, "utf-8")).toBe(text);
    expect(iconv.decode(body, "UTF-8")).toBe(text);
  });
});
