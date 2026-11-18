import { useMemo, useState, lazy, Suspense } from "react";
import { toast } from "sonner";
import { PERMISSIONS } from "@/constants/permissions";
import { usePermission } from "@/hooks/usePermission";
import { Icon } from "@/components/common/Icon";
import { Button } from "@/components/ui/Button";
import { useUrlFilters } from "@/hooks/useUrlFilters";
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

const ProductDetailDrawer = lazy(() =>
  import("@/features/products/components/ProductDetailDrawer").then((m) => ({
    default: m.ProductDetailDrawer,
  }))
);

export function ProductsPage() {
  const { hasPermission } = usePermission();
  const canCreateProduct = hasPermission(PERMISSIONS.products.create);

  const { filters, setFilter } = useUrlFilters({
    defaultValues: {
      status: "",
      q: "",
      category: "",
    },
    aliasMap: {
      q: ["query"],
      category: ["categoryId"],
    },
  });

  // Dialog states
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [selectedSkuProductId, setSelectedSkuProductId] = useState<string | null>(null);
  const [selectedDetailProductId, setSelectedDetailProductId] = useState<string | null>(null);

  // Queries
  const productsQuery = useProductsQuery({
    status: filters.status,
    categoryId: filters.category,
    query: filters.q,
  });

  const { data: statusCounts = { "": 0, PUBLISHED: 0, DRAFT: 0, ARCHIVED: 0 } } =
    useProductCountsQuery();

  const { data: categories = [] } = useCategoriesListQuery();

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories],
  );

  const products = useMemo(() => {
    const list = productsQuery.data?.products ?? [];
    return list.map((p: Product) => ({
      ...p,
      categoryName:
        p.categoryName || categoryMap.get(p.categoryId) || "Chưa phân loại",
    }));
  }, [productsQuery.data, categoryMap]);
  const isProductsLoading = productsQuery.isLoading;
  const searchQueryIsEmpty = filters.q.trim() === "";

  // Mutations
  const {
    setStatus,
    createProduct,
    updateProduct,
    addSku,
    updateSkuPrice,
    updateSkuImage,
    deleteSku,
    isPending: isMutationPending,
  } = useProductMutations();

  // Find active product for SKU dialog
  const activeSkuProduct = useMemo(
    () => products.find((p) => p.id === selectedSkuProductId) || null,
    [products, selectedSkuProductId]
  );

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

  const handleUpdateSkuImage = async (
    productId: string,
    skuId: string,
    imageUrl: string | null
  ): Promise<boolean> => {
    try {
      await updateSkuImage({ productId, skuId, imageUrl });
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
    <div className="flex-1 flex flex-col space-y-4 min-h-0">
      {/* Page Header */}
      <div className="shrink-0 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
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

          {canCreateProduct && (
            <Button
              variant="primary"
              size="sm"
              onClick={handleOpenCreateProduct}
              className="cursor-pointer"
            >
              <Icon name="plus" size={14} />
              <span>Thêm sản phẩm</span>
            </Button>
          )}
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="shrink-0">
        <ProductFiltersBar
          currentStatus={filters.status}
          onStatusChange={(status) => setFilter("status", status)}
          statusCounts={statusCounts}
          searchQuery={filters.q}
          onSearchChange={(q) => setFilter("q", q)}
          selectedCategory={filters.category}
          onCategoryChange={(catId) => setFilter("category", catId)}
          categories={categories}
        />
      </div>

      {/* Products Data Table */}
      <ProductTable
        products={products}
        isLoading={isProductsLoading}
        total={
          // The backend counts per status only: with a search or a category it cannot say how many match
          searchQueryIsEmpty && !filters.category ? statusCounts[filters.status] : undefined
        }
        hasMore={Boolean(productsQuery.hasNextPage)}
        isLoadingMore={productsQuery.isFetchingNextPage}
        onLoadMore={() => void productsQuery.fetchNextPage()}
        onSelectProduct={(p) => setSelectedDetailProductId(p.id)}
        onEditProduct={handleEditProduct}
        onOpenSkuDialog={(p) => setSelectedSkuProductId(p.id)}
        onBulkStatusChange={handleBulkStatusChange}
      />

      {/* Product Detail Drawer */}
      {Boolean(selectedDetailProductId) && (
        <Suspense fallback={null}>
          <ProductDetailDrawer
            isOpen={Boolean(selectedDetailProductId)}
            onClose={() => setSelectedDetailProductId(null)}
            productId={selectedDetailProductId}
            onEditProduct={handleEditProduct}
            onOpenSkuDialog={(p) => setSelectedSkuProductId(p.id)}
          />
        </Suspense>
      )}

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
            onUpdateSkuImage={handleUpdateSkuImage}
            onDeleteSku={handleDeleteSku}
            isPending={isMutationPending}
          />
        </Suspense>
      )}
    </div>
  );
}
