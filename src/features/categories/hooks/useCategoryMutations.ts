import { useMutation, useQueryClient } from "@tanstack/react-query";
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
    mutationFn: (data: CategoryFormData) =>
      Promise.resolve(categoryService.createCategory(data)),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      Promise.resolve(categoryService.updateCategory(id, name)),
    onSuccess: invalidate,
  });

  const moveMutation = useMutation({
    mutationFn: ({ id, newParentId }: { id: string; newParentId: string | null }) =>
      Promise.resolve(categoryService.moveCategory(id, newParentId)),
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      Promise.resolve(categoryService.deleteCategory(id)),
    onSuccess: invalidate,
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
