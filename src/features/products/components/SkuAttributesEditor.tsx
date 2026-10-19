import { Icon } from "@/components/common/Icon";
import { Button, Input } from "@/components/ui";
import type { AttributePair } from "../types/product.types";

export interface SkuAttributesEditorProps {
  /** Prefix of the field ids, so two editors on one page do not share ids */
  idPrefix: string;
  value: AttributePair[];
  onChange: (next: AttributePair[]) => void;
  /** What react-hook-form says about the rows: `errors.attributes` */
  errors?: unknown;
}

type RowErrors = Record<
  number,
  { name?: { message?: string }; value?: { message?: string } } | undefined
>;

/**
 * The properties that tell one SKU of a product from another (colour, size, ...). The backend
 * refuses two SKUs of one product that have the same properties, so the second SKU needs them.
 * A product with a single SKU can leave this empty.
 */
export function SkuAttributesEditor({
  idPrefix,
  value,
  onChange,
  errors,
}: SkuAttributesEditorProps) {
  const rowErrors = errors as RowErrors | undefined;

  const change = (index: number, field: keyof AttributePair, text: string) =>
    onChange(value.map((row, i) => (i === index ? { ...row, [field]: text } : row)));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-[var(--fg)]">Thuộc tính</span>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => onChange([...value, { name: "", value: "" }])}
        >
          <Icon name="plus" size={12} />
          <span>Thêm thuộc tính</span>
        </Button>
      </div>

      {value.length === 0 ? (
        <p className="text-xs text-[var(--muted)]">
          Chưa có thuộc tính. Cần thêm (ví dụ Màu sắc, Kích cỡ) khi sản phẩm có từ hai biến thể trở lên.
        </p>
      ) : (
        value.map((row, index) => (
          <div key={index} className="grid grid-cols-[1fr_1fr_auto] gap-2 items-start">
            <Input
              id={`${idPrefix}-attr-name-${index}`}
              aria-label={`Tên thuộc tính ${index + 1}`}
              placeholder="Màu sắc"
              value={row.name}
              onChange={(e) => change(index, "name", e.target.value)}
              error={rowErrors?.[index]?.name?.message}
            />
            <Input
              id={`${idPrefix}-attr-value-${index}`}
              aria-label={`Giá trị thuộc tính ${index + 1}`}
              placeholder="Đỏ"
              value={row.value}
              onChange={(e) => change(index, "value", e.target.value)}
              error={rowErrors?.[index]?.value?.message}
            />
            <Button
              type="button"
              size="sm"
              variant="icon"
              aria-label={`Xóa thuộc tính ${index + 1}`}
              onClick={() => onChange(value.filter((_, i) => i !== index))}
              className="mt-0.5 text-[var(--bad)] hover:bg-[var(--bad-bg)] hover:text-[var(--bad)]"
            >
              <Icon name="trash" size={14} />
            </Button>
          </div>
        ))
      )}
    </div>
  );
}
