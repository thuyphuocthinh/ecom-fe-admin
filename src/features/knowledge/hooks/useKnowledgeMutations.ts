import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/constants/queryKeys";
import { knowledgeService } from "../services/knowledge.service";
import type {
  UpdateKnowledgeDocPayload,
  UploadKnowledgeDocPayload,
} from "../types/knowledge.types";

export function useKnowledgeMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.knowledge.all });
  };

  const uploadDoc = useMutation({
    mutationFn: (payload: UploadKnowledgeDocPayload) =>
      knowledgeService.uploadDocument(payload),
    onSuccess: (doc) => {
      toast.success(
        `Đã nạp "${doc.title}" (${doc.chunkCount} phân đoạn tri thức)`,
      );
    },
    onSettled: () => {
      invalidate();
    },
  });

  const reuploadDoc = useMutation({
    mutationFn: (input: { id: string; file: File; title?: string }) =>
      knowledgeService.reuploadDocument(input.id, input.file, input.title),
    onSuccess: (doc) => {
      toast.success(
        `Đã cập nhật tệp "${doc.title}" (${doc.chunkCount} phân đoạn)`,
      );
    },
    onSettled: () => {
      invalidate();
    },
  });

  const updateDoc = useMutation({
    mutationFn: (input: { id: string; payload: UpdateKnowledgeDocPayload }) =>
      knowledgeService.updateDocument(input.id, input.payload),
    onSuccess: (doc) => {
      toast.success(
        doc.isPublished
          ? `Đã xuất bản "${doc.title}" cho trợ lý AI`
          : `Đã ẩn "${doc.title}" khỏi tìm kiếm AI`,
      );
    },
    onSettled: () => {
      invalidate();
    },
  });

  const deleteDoc = useMutation({
    mutationFn: (id: string) => knowledgeService.deleteDocument(id),
    onSuccess: () => {
      toast.success("Đã xóa tài liệu tri thức");
    },
    onSettled: () => {
      invalidate();
    },
  });

  return { uploadDoc, reuploadDoc, updateDoc, deleteDoc };
}
