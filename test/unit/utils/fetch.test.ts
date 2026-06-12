import requestClient from "utils/fetch";
import { StockRequestError } from "../../../src/errors";

describe("requestClient", () => {
  const mockArrayBuffer = new TextEncoder().encode("hello").buffer;

  beforeEach(() => {
    jest.restoreAllMocks();
  });

  it("成功请求返回 Response 结构", async () => {
    const headers = new Headers();
    headers.set("content-type", "text/plain");

    jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      arrayBuffer: async () => mockArrayBuffer,
      headers,
    } as unknown as Response);

    const res = await requestClient.get("https://example.com/api");

    expect(res.status).toBe(200);
    expect(res.text).toBe("hello");
    expect(res.headers["content-type"]).toBe("text/plain");
    expect(res.body).toBeInstanceOf(ArrayBuffer);
  });

  it("非 ok 响应抛出 StockRequestError", async () => {
    jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 500,
      arrayBuffer: async () => mockArrayBuffer,
      headers: new Headers(),
    } as unknown as Response);

    await expect(requestClient.get("https://example.com/err")).rejects.toThrow(
      StockRequestError
    );
    await expect(requestClient.get("https://example.com/err")).rejects.toThrow(
      "Request failed with status 500"
    );
  });

  it("超时抛出 StockRequestError", async () => {
    jest.spyOn(globalThis, "fetch").mockImplementation((_url, init) => {
      return new Promise((_resolve, reject) => {
        const signal = (init as RequestInit).signal;
        if (signal) {
          signal.addEventListener("abort", () => {
            reject(new DOMException("The operation was aborted.", "AbortError"));
          });
        }
      });
    });

    await expect(
      requestClient.get("https://example.com/slow").timeout(10).retries(0)
    ).rejects.toThrow("Request timed out after 10ms");
  });

  it("重试耗尽后抛出最后一次错误", async () => {
    jest
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("network error"));

    await expect(
      requestClient.get("https://example.com/fail").retries(2)
    ).rejects.toThrow("network error");

    // 1 initial + 2 retries = 3 calls
    expect(globalThis.fetch).toHaveBeenCalledTimes(3);
  });

  it("fetch 不可用时抛出 StockRequestError", async () => {
    const original = globalThis.fetch;
    // @ts-expect-error -- intentionally removing fetch
    delete globalThis.fetch;

    try {
      await expect(
        requestClient.get("https://example.com/nofetch").retries(0)
      ).rejects.toThrow("globalThis.fetch is not available");
    } finally {
      globalThis.fetch = original;
    }
  });

  it("set 方法设置自定义请求头", async () => {
    jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      arrayBuffer: async () => mockArrayBuffer,
      headers: new Headers(),
    } as unknown as Response);

    await requestClient
      .get("https://example.com/api")
      .set("X-Custom", "value")
      .retries(0);

    const [, init] = (globalThis.fetch as jest.Mock).mock.calls[0];
    const sentHeaders = init.headers as Headers;
    expect(sentHeaders.get("X-Custom")).toBe("value");
  });

  it("responseType 是链式方法（no-op）", async () => {
    jest.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      arrayBuffer: async () => mockArrayBuffer,
      headers: new Headers(),
    } as unknown as Response);

    const res = await requestClient
      .get("https://example.com/api")
      .responseType("blob")
      .retries(0);

    expect(res.status).toBe(200);
  });
});
