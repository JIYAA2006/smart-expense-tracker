const CATEGORY_ALIASES = {
  food: "Food",
  meal: "Food",
  restaurant: "Food",
  travel: "Travel",
  transport: "Travel",
  transportation: "Travel",
  shopping: "Shopping",
  shop: "Shopping",
  bill: "Bills",
  bills: "Bills",
  grocery: "Grocery",
  groceries: "Grocery",
  supermarket: "Grocery",
  other: "Other",
};

const categoryPattern = Object.keys(CATEGORY_ALIASES).join("|");
const amountPattern = "(\\d+(?:,\\d{3})*(?:\\.\\d{1,2})?)";

export const parseVoiceExpense = (text) => {
  const normalizedText = text.trim().replace(/\s+/g, " ");
  const explicitAmount = normalizedText.match(
    new RegExp(`(?:amount|rupees?|rs\\.?|inr|₹)\\s*${amountPattern}`, "i")
  );
  const trailingCurrencyAmount = normalizedText.match(
    new RegExp(`${amountPattern}\\s*(?:rupees?|rs\\.?|inr)`, "i")
  );
  const anyAmount = normalizedText.match(new RegExp(`\\b${amountPattern}\\b`));
  const amountMatch = explicitAmount || trailingCurrencyAmount || anyAmount;
  const amount = amountMatch ? amountMatch[1].replaceAll(",", "") : "";

  const categoryMatch = normalizedText.match(
    new RegExp(`\\b(?:category|categorized as|categorised as)\\s+(?:is\\s+)?(${categoryPattern})\\b`, "i")
  );
  const detectedCategoryMatch = normalizedText.match(new RegExp(`\\b(${categoryPattern})\\b`, "i"));
  const matchedCategory = categoryMatch?.[1] || detectedCategoryMatch?.[1] || "";
  const category = matchedCategory
    ? CATEGORY_ALIASES[matchedCategory.toLowerCase()]
    : "";

  const shouldSave = /\b(?:add|save|record|log)\b.*\b(?:expense|purchase|transaction)\b|\b(?:expense|purchase|transaction)\b.*\b(?:add|save|record|log)\b/i.test(normalizedText);

  const description = normalizedText
    .replace(/\b(?:add|save|record|log|expense|purchase|transaction|please|spent|spend|rupees?|rs\.?|inr|today|for|on|the|a|an|amount|category|categorized|categorised|as|is)\b/gi, " ")
    .replace(new RegExp(amountPattern, "g"), " ")
    .replace(new RegExp(`\\b(?:${categoryPattern})\\b`, "gi"), " ")
    .replace(/[₹,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return {
    amount,
    category: category || "Other",
    hasCategory: Boolean(category),
    description,
    shouldSave,
  };
};
