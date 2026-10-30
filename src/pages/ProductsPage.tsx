import { useMemo, useState, lazy, Suspense } from "react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";
import { Icon } from "@/components/common/Icon";
import { Button } from "@/components/ui/Button";
import {
  ProductFiltersBar,
  ProductTable,
  useProductsQuery,
  useProductCountsQuery,
  useProductMutations,
  type Product,
  type ProductStatus,
  type ProductFormData,
  type SkuFormData,
  type SkuPriceChange,
} from "@/features/products";
import { useCategoriesListQuery } from "@/features/categories";

const ProductDialog = lazy(() =>
  import("@/features/products/components/ProductDialog").then((m) => ({
    default: m.ProductDialog,
  }))
);

const SkuDialog = lazy(() =>
  import("@/features/products/components/SkuDialog").then((m) => ({
    default: m.SkuDialog,
  }))
);

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentStatus = searchParams.get("status") || "";

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  // Dialog states
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [selectedSkuProductId, setSelectedSkuProductId] = useState<string | null>(null);

  // Queries
  const productsQuery = useProductsQuery({
    status: currentStatus,
    categoryId: selectedCategory,
    query: searchQuery,
  });
  const products = useMemo(
    () => productsQuery.data?.products ?? [],
    [productsQuery.data],
  );
  const isProductsLoading = productsQuery.isLoading;
  const searchQueryIsEmpty = searchQuery.trim() === "";

  const { data: statusCounts = { "": 0, PUBLISHED: 0, DRAFT: 0, ARCHIVED: 0 } } =
    useProductCountsQuery();

  const { data: categories = [] } = useCategoriesListQuery();

  // Mutations
  const {
    setStatus,
    createProduct,
    updateProduct,
    addSku,
    updateSkuPrice,
    deleteSku,
    isPending: isMutationPending,
  } = useProductMutations();

  // Find active product for SKU dialog
  const activeSkuProduct = useMemo(
    () => products.find((p) => p.id === selectedSkuProductId) || null,
    [products, selectedSkuProductId]
  );

  const handleStatusChange = (status: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (status) {
        next.set("status", status);
      } else {
        next.delete("status");
      }
      return next;
    });
  };

  const handleOpenCreateProduct = () => {
    setEditingProduct(null);
    setIsProductDialogOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsProductDialogOpen(true);
  };

  const handleSaveProduct = async (formData: ProductFormData) => {
    try {
      if (editingProduct) {
        await updateProduct({ id: editingProduct.id, data: formData });
      } else {
        await createProduct(formData);
      }
      setIsProductDialogOpen(false);
      setEditingProduct(null);
    } catch {
      // Backend error is intercepted by api.onError (ToastHost)
    }
  };

  const handleBulkStatusChange = async (ids: string[], status: ProductStatus) => {
    try {
      await setStatus({ ids, status });
    } catch {
      // Handled by ToastHost
    }
  };

  // The SKU dialog keeps what the admin typed when a call is refused, so these say whether it worked
  const handleAddSku = async (productId: string, data: SkuFormData): Promise<boolean> => {
    try {
      await addSku({ productId, data });
      return true;
    } catch {
      return false; // The backend error is shown by api.onError (ToastHost)
    }
  };

  const handleUpdateSkuPrice = async (
    productId: string,
    skuId: string,
    change: SkuPriceChange
  ): Promise<boolean> => {
    try {
      await updateSkuPrice({ productId, skuId, change });
      return true;
    } catch {
      return false;
    }
  };

  const handleDeleteSku = async (productId: string, skuId: string) => {
    try {
      await deleteSku({ productId, skuId });
    } catch {
      // Handled by ToastHost
    }
  };

  const handleExportCsv = () => {
    if (!products.length) {
      toast.error("Không có sản phẩm nào để xuất CSV.");
      return;
    }
    const headers = ["ID", "Tên sản phẩm", "Danh mục", "Trạng thái", "Số biến thể", "Ngày tạo"];
    const rows = products.map((p) => [
      `"${p.id}"`,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.categoryName || ""}"`,
      `"${p.status}"`,
      p.skus.length,
      `"${p.createdAt}"`,
    ]);
    const csvContent =
      "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `products-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Đã xuất CSV cho ${products.length} sản phẩm.`);
  };

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h1 className="text-lg font-semibold tracking-tight text-[var(--fg)]">
            Sản phẩm
          </h1>
          <p className="text-[13px] text-[var(--muted)] mt-0.5">
            Quản lý sản phẩm, biến thể và trạng thái đăng bán.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleExportCsv}
            className="cursor-pointer"
          >
            <Icon name="arrow-right" size={14} className="rotate-90" />
            <span>Xuất CSV</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={handleOpenCreateProduct}
            className="cursor-pointer"
          >
            <Icon name="plus" size={14} />
            <span>Thêm sản phẩm</span>
          </Button>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <ProductFiltersBar
        currentStatus={currentStatus}
        onStatusChange={handleStatusChange}
        statusCounts={statusCounts}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        categories={categories}
      />

      {/* Products Data Table */}
      <ProductTable
        products={products}
        isLoading={isProductsLoading}
        total={
          // The backend counts per status only: with a search or a category it cannot say how many match
          searchQueryIsEmpty && !selectedCategory ? statusCounts[currentStatus] : undefined
        }
        hasMore={Boolean(productsQuery.hasNextPage)}
        isLoadingMore={productsQuery.isFetchingNextPage}
        onLoadMore={() => void productsQuery.fetchNextPage()}
        onEditProduct={handleEditProduct}
        onOpenSkuDialog={(p) => setSelectedSkuProductId(p.id)}
        onBulkStatusChange={handleBulkStatusChange}
      />

      {/* Product Create / Edit Modal Dialog */}
      {isProductDialogOpen && (
        <Suspense fallback={null}>
          <ProductDialog
            isOpen={isProductDialogOpen}
            onClose={() => {
              setIsProductDialogOpen(false);
              setEditingProduct(null);
            }}
            product={editingProduct}
            categories={categories}
            onSubmit={handleSaveProduct}
            isSubmitting={isMutationPending}
          />
        </Suspense>
      )}

      {/* SKU Management Modal Dialog */}
      {Boolean(selectedSkuProductId) && (
        <Suspense fallback={null}>
          <SkuDialog
            isOpen={Boolean(selectedSkuProductId)}
            onClose={() => setSelectedSkuProductId(null)}
            product={activeSkuProduct}
            onAddSku={handleAddSku}
            onUpdateSkuPrice={handleUpdateSkuPrice}
            onDeleteSku={handleDeleteSku}
            isPending={isMutationPending}
          />
        </Suspense>
      )}
    </div>
  );
}
