import { parseVoiceExpense } from "./expenseInput";

describe("parseVoiceExpense", () => {
  test("parses an explicit grocery expense command", () => {
    expect(parseVoiceExpense("amount 500 category grocery add expense")).toEqual({
      amount: "500",
      category: "Grocery",
      hasCategory: true,
      description: "",
      shouldSave: true,
    });
  });

  test("parses a named expense and currency amount without auto-saving", () => {
    expect(parseVoiceExpense("spent 1,250 rupees on dinner")).toEqual({
      amount: "1250",
      category: "Other",
      hasCategory: false,
      description: "dinner",
      shouldSave: false,
    });
  });

  test("does not auto-save a transcript without an amount", () => {
    const parsed = parseVoiceExpense("add expense category grocery");

    expect(parsed.hasCategory).toBe(true);
    expect(parsed.amount).toBe("");
    expect(parsed.shouldSave).toBe(true);
  });

  test.each(["250", "750", "1,250", "42.50"])(
    "accepts a changed amount in an add-expense command: %s",
    (spokenAmount) => {
      const parsed = parseVoiceExpense(`add expense ${spokenAmount}`);

      expect(parsed.amount).toBe(spokenAmount.replaceAll(",", ""));
      expect(parsed.category).toBe("Other");
      expect(parsed.shouldSave).toBe(true);
    }
  );
});
