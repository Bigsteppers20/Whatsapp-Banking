import { createBrowserRouter } from "react-router"
import { RouterProvider } from "react-router/dom"

import { AuthProvider } from "@/auth/auth-context"
import { GuestOnly, LogOut, RequireAuth } from "@/auth/guards"
import { ThemeProvider } from "@/components/theme/theme-context"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AppLayout } from "@/components/layout/app-layout"
import { AuthLayout } from "@/components/layout/auth-layout"
import { navigation } from "@/components/layout/navigation"
import { ForgotPasswordPage } from "@/pages/auth/forgot-password"
import { LoginPage } from "@/pages/auth/login"
import { PasswordResetPage } from "@/pages/auth/password-reset"
import { ResetPasswordPage } from "@/pages/auth/reset-password"
import { VerifyCodePage } from "@/pages/auth/verify-code"
import { ComplaintsPage } from "@/pages/complaints/complaints"
import { CreateComplaintPage } from "@/pages/complaints/create-complaint"
import { CustomerProfilePage } from "@/pages/customers/customer-profile"
import { CustomersPage } from "@/pages/customers/customers"
import { NotFoundPage } from "@/pages/not-found"
import { PlaceholderPage } from "@/pages/placeholder"

const builtPaths = ["/customers", "/complaints"]

const placeholderRoutes = navigation.flatMap((group) =>
  group.items
    .filter((item) => !builtPaths.includes(item.path))
    .map((item) => ({
      path: item.path,
      element: (
        <PlaceholderPage key={item.path} item={item} group={group.label} />
      ),
    }))
)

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
          ...placeholderRoutes,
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
