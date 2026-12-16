
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import {
  LayoutDashboard,
  Ticket,
  User,
  CalendarPlus,
  Settings,
  Users,
  CalendarDays,
  CreditCard,
  ScanLine,
  BarChart3,
  ClipboardList,
} from 'lucide-react'

import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'

import PublicLayout from './layouts/PublicLayout'
import DashboardLayout from './layouts/DashboardLayout'

import HomePage from './pages/public/HomePage'
import EventsPage from './pages/public/EventsPage'
import EventDetailsPage from './pages/public/EventDetailsPage'
import AboutPage from './pages/public/AboutPage'

import AuthPage from './pages/auth/AuthPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'

import PaymentPage from './pages/booking/PaymentPage'

import UserDashboard from './pages/dashboard/UserDashboard'
import OrganizerDashboard from './pages/organizer/OrganizerDashboard'

import AdminDashboard from './pages/admin/AdminDashboard'
import AdminPaymentsPage from './pages/admin/AdminPaymentsPage'
import OrganizerRequestsPage from './pages/admin/OrganizerRequestsPage'


// USER SIDEBAR LINKS
const userLinks = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/profile', label: 'My Profile', icon: User },
  { to: '/dashboard/bookings', label: 'My Bookings', icon: Ticket },
]


// ORGANIZER SIDEBAR LINKS
const organizerLinks = [
  { to: '/organizer', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/organizer/events', label: 'My Events', icon: CalendarDays },
  { to: '/organizer/create', label: 'Create Event', icon: CalendarPlus },
  { to: '/organizer/manage', label: 'Manage Events', icon: Settings },
  { to: '/organizer/scanner', label: 'Scan QR Tickets', icon: ScanLine },
  { to: '/organizer/profile', label: 'Profile', icon: User },
]


// ADMIN SIDEBAR LINKS
const adminLinks = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/organizers', label: 'Organizer Requests', icon: ClipboardList },
  { to: '/admin/events', label: 'Events', icon: CalendarDays },
  { to: '/admin/bookings', label: 'Bookings', icon: Ticket },
  { to: '/admin/payments', label: 'Pending Payments', icon: CreditCard },
  { to: '/admin/scanner', label: 'QR Verification', icon: ScanLine },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
]


export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* PUBLIC ROUTES */}
          <Route element={<PublicLayout />}>

            <Route
              path="/"
              element={<HomePage />}
            />

            <Route
              path="/events"
              element={<EventsPage />}
            />

            <Route
              path="/events/:id"
              element={<EventDetailsPage />}
            />

            <Route
              path="/about"
              element={<AboutPage />}
            />

            <Route
              path="/login"
              element={<AuthPage mode="login" />}
            />

            <Route
              path="/register"
              element={<AuthPage mode="register" />}
            />

            <Route
              path="/forgot-password"
              element={<ForgotPasswordPage />}
            />

          </Route>


          {/* RESET PASSWORD */}
          <Route
            path="/reset-password/:token"
            element={<ResetPasswordPage />}
          />


          {/* PAYMENT ROUTE */}
          <Route
            path="/payment/:bookingId"
            element={
              <ProtectedRoute>
                <PaymentPage />
              </ProtectedRoute>
            }
          />


          {/* USER DASHBOARD */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute roles={['user']}>
                <DashboardLayout
                  links={userLinks}
                  title="User Dashboard"
                />
              </ProtectedRoute>
            }
          >

            <Route
              index
              element={<UserDashboard section="overview" />}
            />

            <Route
              path="profile"
              element={<UserDashboard section="profile" />}
            />

            <Route
              path="bookings"
              element={<UserDashboard section="bookings" />}
            />

            <Route
              path="bookings/:bookingId"
              element={<UserDashboard section="ticket" />}
            />

          </Route>


          {/* ORGANIZER DASHBOARD */}
          <Route
            path="/organizer"
            element={
              <ProtectedRoute roles={['organizer', 'admin']}>
                <DashboardLayout
                  links={organizerLinks}
                  title="Organizer Dashboard"
                />
              </ProtectedRoute>
            }
          >

            <Route
              index
              element={<OrganizerDashboard section="overview" />}
            />

            <Route
              path="events"
              element={<OrganizerDashboard section="manage" />}
            />

            <Route
              path="create"
              element={<OrganizerDashboard section="create" />}
            />

            <Route
              path="manage"
              element={<OrganizerDashboard section="manage" />}
            />

            <Route
              path="scanner"
              element={<AdminDashboard section="scanner" />}
            />

            <Route
              path="profile"
              element={<OrganizerDashboard section="profile" />}
            />

          </Route>


          {/* ADMIN DASHBOARD */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <DashboardLayout
                  links={adminLinks}
                  title="Admin Panel"
                />
              </ProtectedRoute>
            }
          >

            {/* OVERVIEW */}
            <Route
              index
              element={<AdminDashboard section="overview" />}
            />

            {/* USERS */}
            <Route
              path="users"
              element={<AdminDashboard section="users" />}
            />

            {/* ORGANIZER REQUESTS */}
            <Route
              path="organizers"
              element={<OrganizerRequestsPage />}
            />

            {/* EVENTS */}
            <Route
              path="events"
              element={<AdminDashboard section="events" />}
            />

            {/* BOOKINGS */}
            <Route
              path="bookings"
              element={<AdminDashboard section="bookings" />}
            />

            {/* PAYMENTS */}
            <Route
              path="payments"
              element={<AdminPaymentsPage />}
            />

            {/* QR VERIFICATION */}
            <Route
              path="scanner"
              element={<AdminDashboard section="scanner" />}
            />

            {/* ANALYTICS */}
            <Route
              path="analytics"
              element={<AdminDashboard section="overview" />}
            />

          </Route>


          {/* UNKNOWN ROUTES */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
