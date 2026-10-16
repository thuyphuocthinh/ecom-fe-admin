import type { InventoryItem } from "../types/inventory.types";

/**
 * Escapes CSV field value to ensure valid CSV output.
 */
function escapeCsvValue(val: unknown): string {
  const str = String(val ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Exports inventory items into a UTF-8 BOM encoded CSV file and triggers browser download.
 */
export function exportInventoryToCsv(
  items: InventoryItem[],
  filename = "ton-kho.csv"
): void {
  const headers = ["SKU", "Sản phẩm", "Tồn kho", "Đang giữ", "Có thể bán"];

  const rows = items.map((item) => [
    item.skuCode,
    item.productName,
    item.totalStock,
    item.reserved,
    item.available,
  ]);

  const csvContent =
    "\uFEFF" +
    [headers, ...rows]
      .map((row) => row.map(escapeCsvValue).join(","))
      .join("\r\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
