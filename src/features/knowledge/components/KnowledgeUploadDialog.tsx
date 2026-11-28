import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import {
  Button,
  Checkbox,
  FileUpload,
  Input,
  Modal,
  Select,
} from "@/components/ui";
import { useFileUpload } from "@/hooks/useFileUpload";
import {
  KNOWLEDGE_ALLOWED_EXTENSIONS,
  KNOWLEDGE_AUDIENCE_LABELS,
  KNOWLEDGE_CATEGORY_LABELS,
  KNOWLEDGE_COPY,
  KNOWLEDGE_FILE_ACCEPT,
  KNOWLEDGE_MAX_FILE_BYTES,
} from "../constants/knowledge.constants";
import {
  knowledgeUploadSchema,
  type KnowledgeUploadFormValues,
} from "../schemas/knowledge.schema";
import type {
  KnowledgeAudience,
  KnowledgeCategory,
  KnowledgeDocumentSummary,
  UploadKnowledgeDocPayload,
} from "../types/knowledge.types";

export interface KnowledgeUploadDialogProps {
  isOpen: boolean;
  reuploadTarget: KnowledgeDocumentSummary | null;
  isPending: boolean;
  onClose: () => void;
  onUpload: (payload: UploadKnowledgeDocPayload) => void;
  onReupload: (id: string, file: File, title?: string) => void;
}

const AUDIENCE_OPTIONS = (
  Object.entries(KNOWLEDGE_AUDIENCE_LABELS) as [KnowledgeAudience, string][]
).map(([value, label]) => ({ value, label }));

const CATEGORY_OPTIONS = (
  Object.entries(KNOWLEDGE_CATEGORY_LABELS) as [KnowledgeCategory, string][]
).map(([value, label]) => ({ value, label }));

function stripFileExtension(filename: string): string {
  return filename
    .replace(/\.(pdf|md|markdown|txt)$/i, "")
    .replace(/[-_]+/g, " ");
}

export function KnowledgeUploadDialog({
  isOpen,
  reuploadTarget,
  isPending,
  onClose,
  onUpload,
  onReupload,
}: KnowledgeUploadDialogProps) {
  const isReupload = Boolean(reuploadTarget);

  const {
    register,
    handleSubmit,
    reset,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<KnowledgeUploadFormValues>({
    resolver: zodResolver(knowledgeUploadSchema),
    mode: "onChange",
    defaultValues: {
      title: "",
      audience: "STOREFRONT",
      category: "POLICY",
      isPublished: true,
    },
  });

  const fileUpload = useFileUpload({
    allowedExtensions: KNOWLEDGE_ALLOWED_EXTENSIONS,
    maxSizeBytes: KNOWLEDGE_MAX_FILE_BYTES,
    requiredMessage: "Vui lòng chọn tệp tài liệu (.pdf, .md hoặc .txt).",
    invalidExtensionMessage: KNOWLEDGE_COPY.INVALID_EXTENSION_ERROR,
    tooLargeMessage: KNOWLEDGE_COPY.FILE_TOO_LARGE_ERROR,
    onValidFile: (selected) => {
      if (!getValues("title").trim()) {
        setValue("title", stripFileExtension(selected.name), {
          shouldValidate: true,
        });
      }
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    fileUpload.clear();
    if (reuploadTarget) {
      reset({
        title: reuploadTarget.title,
        audience: reuploadTarget.audience,
        category: reuploadTarget.category,
        isPublished: reuploadTarget.isPublished,
      });
    } else {
      reset({
        title: "",
        audience: "STOREFRONT",
        category: "POLICY",
        isPublished: true,
      });
    }
  }, [isOpen, reuploadTarget, fileUpload.clear, reset]);

  const onFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validFile = fileUpload.validateRequired();
    await handleSubmit((values) => {
      if (!validFile) return;
      if (reuploadTarget) {
        onReupload(reuploadTarget.id, validFile, values.title);
      } else {
        onUpload({
          file: validFile,
          title: values.title,
          audience: values.audience,
          category: values.category,
          isPublished: values.isPublished,
        });
      }
    })(e);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={isPending ? () => undefined : onClose}
      size="md"
      title={isReupload ? "Tải lại tệp tài liệu" : "Tải tài liệu tri thức lên"}
      subtitle={
        isReupload
          ? "Thay thế toàn bộ phân đoạn cũ bằng nội dung mới nhất."
          : "Hỗ trợ .pdf (có text layer), .md, .txt — tối đa 10 MB."
      }
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isPending}
          >
            Hủy bỏ
          </Button>
          <Button
            type="submit"
            form="knowledge-upload-form"
            variant="primary"
            loading={isPending}
            disabled={isPending}
          >
            {isReupload ? "Cập nhật tệp" : "Lưu & Tách chunk"}
          </Button>
        </div>
      }
    >
      <form
        id="knowledge-upload-form"
        noValidate
        onSubmit={onFormSubmit}
        className="space-y-4"
      >
        <FileUpload
          controller={fileUpload}
          accept={KNOWLEDGE_FILE_ACCEPT}
          label="Tệp tài liệu"
          required
          disabled={isPending}
          placeholder="Chọn hoặc kéo thả tệp PDF, Markdown, TXT"
          hint="PDF bản scan chỉ chứa ảnh không trích xuất được văn bản"
          testId="knowledge-file-input"
        />

        <Input
          label="Tiêu đề tài liệu"
          required
          error={errors.title?.message}
          placeholder="Ví dụ: Chính sách đổi trả & bảo hành 7 ngày"
          {...register("title")}
        />

        {!isReupload && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Select
                label="Phạm vi truy cập AI"
                required
                options={AUDIENCE_OPTIONS}
                {...register("audience")}
              />
              <Select
                label="Danh mục"
                required
                options={CATEGORY_OPTIONS}
                {...register("category")}
              />
            </div>

            <Checkbox
              label="Xuất bản ngay cho trợ lý AI tìm kiếm"
              {...register("isPublished")}
            />
          </>
        )}
      </form>
    </Modal>
  );
}
