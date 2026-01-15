import apiClient from "@/services/api/axiosService";
import type { ApiResponse } from "@/types/common";

export async function getActiveSemesters() {
  const res = await apiClient.get<ApiResponse<SemesterDto[]>>(
    "/semesters/active"
  );
  return res.data;
}
