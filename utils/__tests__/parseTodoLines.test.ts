import { mergeUniqueTasks, parseTodoLines } from "@/utils/parseTodoLines";

describe("parseTodoLines", () => {
  it("splits on newlines and strips bullets", () => {
    expect(parseTodoLines("- Finish homework\n• Call dentist\n* Grocery")).toEqual([
      "Finish homework",
      "Call dentist",
      "Grocery",
    ]);
  });

  it("merges without duplicates", () => {
    expect(mergeUniqueTasks(["A", "B"], ["b", "C"])).toEqual(["A", "B", "C"]);
  });
});
