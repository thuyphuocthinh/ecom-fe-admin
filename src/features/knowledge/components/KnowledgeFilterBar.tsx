import { Icon } from "@/components/common/Icon";
import { Button, DebouncedSearchInput, Select } from "@/components/ui";
import {
  KNOWLEDGE_AUDIENCE_LABELS,
  KNOWLEDGE_CATEGORY_LABELS,
} from "../constants/knowledge.constants";
import type {
  KnowledgeAudience,
  KnowledgeCategory,
} from "../types/knowledge.types";

export interface KnowledgeFilterBarProps {
  search: string;
  audience: KnowledgeAudience | "";
  category: KnowledgeCategory | "";
  publishFilter: "" | "true" | "false";
  onSearchChange: (next: string) => void;
  onAudienceChange: (next: KnowledgeAudience | "") => void;
  onCategoryChange: (next: KnowledgeCategory | "") => void;
  onPublishFilterChange: (next: "" | "true" | "false") => void;
  onReset: () => void;
}

const AUDIENCE_FILTER_OPTIONS = [
  { value: "", label: "Tất cả phạm vi" },
  ...(
    Object.entries(KNOWLEDGE_AUDIENCE_LABELS) as [KnowledgeAudience, string][]
  ).map(([value, label]) => ({ value, label })),
];

const CATEGORY_FILTER_OPTIONS = [
  { value: "", label: "Tất cả danh mục" },
  ...(
    Object.entries(KNOWLEDGE_CATEGORY_LABELS) as [KnowledgeCategory, string][]
  ).map(([value, label]) => ({ value, label })),
];

const PUBLISH_FILTER_OPTIONS = [
  { value: "", label: "Mọi trạng thái" },
  { value: "true", label: "Đang xuất bản" },
  { value: "false", label: "Đang ẩn" },
];

export function KnowledgeFilterBar({
  search,
  audience,
  category,
  publishFilter,
  onSearchChange,
  onAudienceChange,
  onCategoryChange,
  onPublishFilterChange,
  onReset,
}: KnowledgeFilterBarProps) {
  const hasFilters = Boolean(search || audience || category || publishFilter);

  return (
    <div className="shrink-0 grid grid-cols-1 md:grid-cols-12 gap-2.5">
      <div className="md:col-span-5">
        <DebouncedSearchInput
          value={search}
          placeholder="Tìm tiêu đề hoặc tên tệp…"
          onSearch={onSearchChange}
        />
      </div>
      <div className="md:col-span-3">
        <Select
          aria-label="Lọc theo phạm vi"
          value={audience}
          options={AUDIENCE_FILTER_OPTIONS}
          onChange={(e) =>
            onAudienceChange(e.target.value as KnowledgeAudience | "")
          }
        />
      </div>
      <div className="md:col-span-2">
        <Select
          aria-label="Lọc theo danh mục"
          value={category}
          options={CATEGORY_FILTER_OPTIONS}
          onChange={(e) =>
            onCategoryChange(e.target.value as KnowledgeCategory | "")
          }
        />
      </div>
      <div className="md:col-span-2 flex gap-2">
        <Select
          aria-label="Lọc theo trạng thái"
          value={publishFilter}
          options={PUBLISH_FILTER_OPTIONS}
          onChange={(e) =>
            onPublishFilterChange(e.target.value as "" | "true" | "false")
          }
        />
        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            title="Xóa bộ lọc"
          >
            <Icon name="x" size={14} />
          </Button>
        )}
      </div>
    </div>
  );
}
