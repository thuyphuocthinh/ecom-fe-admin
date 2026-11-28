import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/constants/queryKeys";
import type { PagedList } from "@/libs/api";
import { knowledgeService } from "../services/knowledge.service";
import type {
  KnowledgeDocumentDetail,
  KnowledgeDocumentSummary,
  ListKnowledgeDocsParams,
} from "../types/knowledge.types";

export function useKnowledgeListQuery(params: ListKnowledgeDocsParams = {}) {
  return useQuery<PagedList<KnowledgeDocumentSummary>>({
    queryKey: queryKeys.knowledge.list(params),
    queryFn: () => knowledgeService.listDocuments(params),
    placeholderData: keepPreviousData,
  });
}

export function useKnowledgeDetailQuery(documentId: string | null) {
  return useQuery<KnowledgeDocumentDetail>({
    queryKey: queryKeys.knowledge.detail(documentId ?? ""),
    queryFn: () => knowledgeService.getDocumentDetail(documentId!),
    enabled: Boolean(documentId),
  });
}
