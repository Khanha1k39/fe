import { http } from "@/lib/http";

export type Role = "ADMIN" | "STAFF" | "STUDENT";

export type User = {
  id: number;
  username: string;
  email: string;
  fullName: string;
  phone: string;
  role: Role;
  status: "ACTIVE" | "INACTIVE";
  createdAt: string;
  updatedAt: string;
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  errorCode: string | null;
};

type LoginData = {
  message: string;
  user: User;
  role: Role;
  token: string;
};

export async function loginApi(emailOrUsername: string, password: string) {
  // tùy backend bạn nhận username hay email; hiện FE cứ gửi "usernameOrEmail"
  const { data } = await http.post<ApiResponse<LoginData>>("/auth/login", {
    usernameOrEmail: emailOrUsername,
    password,
  });

  if (!data.success) {
    throw new Error(data.message || "Login failed");
  }

  return data.data;
}
