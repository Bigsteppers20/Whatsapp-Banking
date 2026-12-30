import { createBrowserRouter } from "react-router"
import { RouterProvider } from "react-router/dom"

import { AuthProvider } from "@/auth/auth-context"
import { GuestOnly, LogOut, RequireAuth } from "@/auth/guards"
import { ThemeProvider } from "@/components/theme/theme-context"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AppLayout } from "@/components/layout/app-layout"
import { AuthLayout } from "@/components/layout/auth-layout"
import { ForgotPasswordPage } from "@/pages/auth/forgot-password"
import { LoginPage } from "@/pages/auth/login"
import { PasswordResetPage } from "@/pages/auth/password-reset"
import { ResetPasswordPage } from "@/pages/auth/reset-password"
import { VerifyCodePage } from "@/pages/auth/verify-code"
import { AgentBotPage } from "@/pages/agent-bot/agent-bot"
import { EditAgentBotPage } from "@/pages/agent-bot/edit-agent-bot"
import { TestChatPage } from "@/pages/agent-bot/test-chat"
import { AppointmentsPage } from "@/pages/appointments/appointments"
import { CreateAppointmentPage } from "@/pages/appointments/create-appointment"
import { BranchDetailPage } from "@/pages/branches/branch-detail"
import { BranchesPage } from "@/pages/branches/branches"
import { CreateBranchPage } from "@/pages/branches/create-branch"
import { CardRequestDetailPage } from "@/pages/card-requests/card-request-detail"
import { CardRequestsPage } from "@/pages/card-requests/card-requests"
import { CreateCardRequestPage } from "@/pages/card-requests/create-card-request"
import { EditCardRequestPage } from "@/pages/card-requests/edit-card-request"
import { ComplaintsPage } from "@/pages/complaints/complaints"
import { CreateComplaintPage } from "@/pages/complaints/create-complaint"
import { ChatPage } from "@/pages/chat/chat"
import { CustomerProfilePage } from "@/pages/customers/customer-profile"
import { CustomersPage } from "@/pages/customers/customers"
import { DashboardPage } from "@/pages/dashboard/dashboard"
import { NotFoundPage } from "@/pages/not-found"
import { CreateProductPage } from "@/pages/products/create-product"
import { EditProductPage } from "@/pages/products/edit-product"
import { ProductDetailPage } from "@/pages/products/product-detail"
import { ProductsPage } from "@/pages/products/products"
import { AddDocumentsPage } from "@/pages/settings/add-documents"
import { AddWebPagesPage } from "@/pages/settings/add-web-pages"
import { AddWorkingHoursPage } from "@/pages/settings/add-working-hours"
import { SettingsPage } from "@/pages/settings/settings"

const router = createBrowserRouter([
  {
    element: <GuestOnly />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: "/login", element: <LoginPage /> },
          { path: "/forgot-password", element: <ForgotPasswordPage /> },
          { path: "/verify-code", element: <VerifyCodePage /> },
          { path: "/reset-password", element: <ResetPasswordPage /> },
          { path: "/password-reset", element: <PasswordResetPage /> },
        ],
      },
    ],
  },
  { path: "/logout", element: <LogOut /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: "/", element: <DashboardPage /> },
          {
            path: "/chat/:chatId?/:dialog?",
            element: <ChatPage tab="chats" />,
          },
          {
            path: "/chat/escalations/:escalationId?",
            element: <ChatPage tab="escalations" />,
          },
          { path: "/customers", element: <CustomersPage /> },
          {
            path: "/customers/:customerId/:tab?",
            element: <CustomerProfilePage />,
          },
          { path: "/complaints/new", element: <CreateComplaintPage /> },
          {
            path: "/complaints/:complaintId?/:dialog?",
            element: <ComplaintsPage />,
          },
          { path: "/appointments", element: <AppointmentsPage /> },
          { path: "/appointments/new", element: <CreateAppointmentPage /> },
          { path: "/card-requests", element: <CardRequestsPage /> },
          { path: "/card-requests/new", element: <CreateCardRequestPage /> },
          {
            path: "/card-requests/:requestId",
            element: <CardRequestDetailPage />,
          },
          {
            path: "/card-requests/:requestId/edit",
            element: <EditCardRequestPage />,
          },
          { path: "/products", element: <ProductsPage /> },
          { path: "/products/new", element: <CreateProductPage /> },
          { path: "/products/:productId", element: <ProductDetailPage /> },
          { path: "/products/:productId/edit", element: <EditProductPage /> },
          { path: "/branches", element: <BranchesPage /> },
          { path: "/branches/new", element: <CreateBranchPage /> },
          {
            path: "/branches/:branchId/:dialog?",
            element: <BranchDetailPage />,
          },
          { path: "/settings/:tab?", element: <SettingsPage /> },
          {
            path: "/settings/working-hours/new",
            element: <AddWorkingHoursPage />,
          },
          {
            path: "/settings/knowledge-base/documents/new",
            element: <AddDocumentsPage />,
          },
          {
            path: "/settings/knowledge-base/web-pages/new",
            element: <AddWebPagesPage />,
          },
          { path: "/agent-bot", element: <AgentBotPage /> },
          { path: "/agent-bot/edit", element: <EditAgentBotPage /> },
          { path: "/agent-bot/test", element: <TestChatPage /> },
        ],
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
])

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <TooltipProvider>
          <RouterProvider router={router} />
        </TooltipProvider>
        <Toaster />
      </AuthProvider>
    </ThemeProvider>
  )
}
