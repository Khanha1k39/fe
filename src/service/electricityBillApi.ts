import apiClient from "@/services/api/axiosService";
import type { ApiResponse, RoomsForBillingDto } from "@/types/common";

export async function getRoomsForElectricityBilling(params: {
  semesterId: number;
  year: number;
  month: number; // 1..12
}) {
  const res = await apiClient.get<ApiResponse<RoomsForBillingDto>>(
    "/staff/electricity-bills/rooms",
    { params }
  );
  return res.data;
}
