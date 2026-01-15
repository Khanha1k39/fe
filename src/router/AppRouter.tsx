import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
} from "react-router-dom";

import GuestRoute from "@/router/GuestRoute";
import RequireRole from "@/router/RequireRole";
import RequireAuth from "@/router/RequireRole";

// Pages
import LoginPage from "@pages/auth/LoginPage";
import RegisterPage from "@pages/auth/RegisterPage";
import ForgotPasswordPage from "@pages/auth/ForgotPasswordPage";
import NotFoundPage from "@pages/NotFoundPage";
import ForbiddenPage from "@pages/ForbiddenPage";
import VnPayResultPage from "@pages/payment/VnPayResultPage";

// Layouts (bạn tạo 3 layout riêng hoặc dùng chung 1 layout)
import AdminLayout from "@components/layout/AdminLayout";
import StudentLayout from "@components/layout/StudentLayout";
import StaffLayout from "@components/layout/StaffLayout";

// Dashboards / pages
import AdminDashboard from "@pages/admin/AdminDashboard";
import StudentDashboard from "@pages/student/StudentDashboard";
import StudentRegisterRoomPage from "@pages/student/StudentRegisterRoomPage";
import StudentRoomFeePage from "@pages/student/StudentRoomFeePage";
import StudentElectricityBillsPage from "@pages/student/StudentElectricityBillsPage";
import StudentAnnouncementsPage from "@pages/student/StudentAnnouncementsPage";
import StudentAccountPage from "@pages/student/StudentAccountPage";
import StudentHelpPage from "@pages/student/StudentHelpPage";
import StudentMyRoomPage from "@pages/student/StudentMyRoomPage";
import StaffDashboard from "@pages/staff/StaffDashboard";
import StaffBillingPage from "@pages/staff/StaffBillingPage";
import StaffAnnouncementsPage from "@pages/staff/StaffAnnouncementsPage";
import HelpPage from "@pages/staff/HelpPage";
import StaffOpenRegistrationPage from "@/pages/staff/OpenRegistration.tsx/OpenRegistrationContainer";
import StaffCollectElectricityPage from "@pages/staff/StaffCollectElectricityPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Outlet />,
    children: [
      // ===== Guest only =====
      {
        element: <GuestRoute />,
        children: [
          { path: "login", element: <LoginPage /> },
          { path: "register", element: <RegisterPage /> },
          { path: "forgot-password", element: <ForgotPasswordPage /> },
        ],
      },

      // ===== Public routes (no auth required) =====
      { path: "payment/return", element: <VnPayResultPage /> },

      // ===== Auth required (tất cả role) =====
      {
        element: <RequireAuth allow={["ADMIN", "STAFF", "STUDENT"]} />,
        children: [
          // default redirect theo role (tùy bạn). Nếu chưa muốn, bỏ cái này.
          { index: true, element: <Navigate to="/staff" replace /> },

          // ---- ADMIN zone ----
          {
            path: "admin",
            element: (
              <RequireRole allow={["ADMIN"]}>
                <AdminLayout />
              </RequireRole>
            ),
            children: [{ index: true, element: <AdminDashboard /> }],
          },

          // ---- STUDENT zone ----
          {
            path: "student",
            element: (
              <RequireRole allow={["STUDENT"]}>
                <StudentLayout />
              </RequireRole>
            ),
            children: [
              { index: true, element: <StudentRegisterRoomPage /> }, // /student
              { path: "dashboard", element: <StudentDashboard /> },
              { path: "register-room", element: <StudentRegisterRoomPage /> },
              { path: "my-room", element: <StudentMyRoomPage /> },
              { path: "room-fee", element: <StudentRoomFeePage /> },
              {
                path: "electricity-bills",
                element: <StudentElectricityBillsPage />,
              },
              { path: "announcements", element: <StudentAnnouncementsPage /> },
              { path: "account", element: <StudentAccountPage /> },
              { path: "help", element: <StudentHelpPage /> },
            ],
          },

          // ---- STAFF zone ----
          {
            path: "staff",
            element: (
              <RequireRole allow={["STAFF"]}>
                <StaffLayout />
              </RequireRole>
            ),
            children: [
              { index: true, element: <StaffDashboard /> }, // /staff
              { path: "dashboard", element: <StaffDashboard /> },
              {
                path: "open-registration",
                element: <StaffOpenRegistrationPage />,
              },

              { path: "billing", element: <StaffBillingPage /> },
              {
                path: "collect-electricity",
                element: <StaffCollectElectricityPage />,
              },
              { path: "announcements", element: <StaffAnnouncementsPage /> },
              { path: "help", element: <HelpPage /> },
            ],
          },
        ],
      },

      { path: "403", element: <ForbiddenPage /> },
      { path: "404", element: <NotFoundPage /> },
      { path: "*", element: <Navigate to="/404" replace /> },
    ],
  },
]);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
