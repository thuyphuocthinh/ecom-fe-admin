import type { AttributePair } from "../types/product.types";

/** The form's rows as the backend wants them: { name: value }. Rows left empty are dropped. */
export function attributesToRecord(
  pairs: readonly AttributePair[] | undefined,
): Record<string, string> {
  const record: Record<string, string> = {};
  for (const pair of pairs ?? []) {
    const name = pair.name.trim();
    const value = pair.value.trim();
    if (name && value) record[name] = value;
  }
  return record;
}

/** A SKU's attributes in one line for a table cell: "Màu sắc: Đỏ · Kích cỡ: M". Empty when it has none. */
export function describeAttributes(attributes: Record<string, string>): string {
  return Object.entries(attributes)
    .map(([name, value]) => `${name}: ${value}`)
    .join(" · ");
}
