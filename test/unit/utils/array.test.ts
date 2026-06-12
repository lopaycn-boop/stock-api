import { uniq } from "utils/array";

describe("uniq", () => {
  it("去除重复元素", () => {
    expect(uniq([1, 2, 2, 3, 3, 3])).toEqual([1, 2, 3]);
  });

  it("空数组返回空数组", () => {
    expect(uniq([])).toEqual([]);
  });

  it("无重复时保持原样", () => {
    expect(uniq(["a", "b", "c"])).toEqual(["a", "b", "c"]);
  });

  it("保持第一次出现的顺序", () => {
    expect(uniq(["c", "b", "a", "b", "c"])).toEqual(["c", "b", "a"]);
  });
});
