import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/constants/queryKeys";
import { categoryService } from "../services/category.service";
import type { CategoryFormData } from "../types/category.types";

export function useCategoryMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.products.all });
  };

  const createMutation = useMutation({
    mutationFn: (data: CategoryFormData) => categoryService.createCategory(data),
    onSuccess: (cat) => {
      toast.success(`Đã tạo danh mục “${cat.name}”`);
    },
    onSettled: () => {
      invalidate();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      categoryService.updateCategory(id, name),
    onSuccess: (cat) => {
      toast.success(`Đã đổi tên thành “${cat.name}”`);
    },
    onSettled: () => {
      invalidate();
    },
  });

  const moveMutation = useMutation({
    mutationFn: ({ id, newParentId }: { id: string; newParentId: string | null }) =>
      categoryService.moveCategory(id, newParentId),
    onSuccess: () => {
      toast.success("Đã di chuyển danh mục thành công.");
    },
    onSettled: () => {
      invalidate();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => categoryService.deleteCategory(id),
    onSuccess: () => {
      toast.success("Đã xóa danh mục.");
    },
    onSettled: () => {
      invalidate();
    },
  });

  return {
    createCategory: createMutation.mutateAsync,
    updateCategory: updateMutation.mutateAsync,
    moveCategory: moveMutation.mutateAsync,
    deleteCategory: deleteMutation.mutateAsync,
    isPending:
      createMutation.isPending ||
      updateMutation.isPending ||
      moveMutation.isPending ||
      deleteMutation.isPending,
  };
}
