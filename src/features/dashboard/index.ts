export { dashboardService, getDashboardData } from "./services/dashboard.service";
export { useDashboardQuery } from "./hooks/useDashboardQuery";
export type {
  DashboardData,
  DashboardKpis,
  ChartDataPoint,
  TopProduct,
  TodoItem,
} from "./services/dashboard.service";

export { KpiCard } from "./components/KpiCard";
export { KpiGrid } from "./components/KpiGrid";
export { RevenueChart } from "./components/RevenueChart";
export { TopProductsCard } from "./components/TopProductsCard";
export { TodoListCard } from "./components/TodoListCard";
export { RecentOrdersCard } from "./components/RecentOrdersCard";
