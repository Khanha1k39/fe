// Common types used throughout the application

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
export type SemesterDto = {
  id: number;
  code: string;
  startDate: string; // "YYYY-MM-DD"
  endDate: string; // "YYYY-MM-DD"
  regStartAt: string; // ISO
  current: boolean;
};

export type RoomsForBillingDto = {
  suggestedUnitPrice: number | null;
  rooms: ElectricityBillRoomDto[];
};
export type ElectricityBillRoomDto = {
  roomId: number;
  roomNumber: string;
  roomTypeId: number;
  roomTypeName: string;
  gender: "MALE" | "FEMALE";
  previousIndexKwh: number | null;
};
