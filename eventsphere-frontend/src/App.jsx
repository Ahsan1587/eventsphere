import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Protected from "./components/Protected";
import Home from "./pages/Home";
import Expos from "./pages/Expos";
import ExpoDetail from "./pages/ExpoDetail";
import Exhibitors from "./pages/Exhibitors";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Register from "./pages/Register";
import AttendeeDashboard from "./pages/attendee/Dashboard";
import ExhibitorDashboard from "./pages/exhibitor/Dashboard";
import OrganizerDashboard from "./pages/organizer/Dashboard";
import AdminDashboard from "./pages/admin/Dashboard";
import Messages from "./pages/Messages";
import FeedbackPage from "./pages/FeedbackPage";
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main className="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/expos" element={<Expos />} />
            <Route path="/expos/:id" element={<ExpoDetail />} />
            <Route path="/exhibitors" element={<Exhibitors />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/attendee"
              element={
                <Protected roles={["attendee"]}>
                  <AttendeeDashboard />
                </Protected>
              }
            />
            <Route
              path="/exhibitor"
              element={
                <Protected roles={["exhibitor"]}>
                  <ExhibitorDashboard />
                </Protected>
              }
            />
            <Route
              path="/organizer"
              element={
                <Protected roles={["organizer", "admin"]}>
                  <OrganizerDashboard />
                </Protected>
              }
            />
            <Route
              path="/admin"
              element={
                <Protected roles={["admin"]}>
                  <AdminDashboard />
                </Protected>
              }
            />
            <Route
              path="/messages"
              element={
                <Protected>
                  <Messages />
                </Protected>
              }
            />
            <Route
              path="/feedback"
              element={
                <Protected>
                  <FeedbackPage />
                </Protected>
              }
            />
            <Route
              path="*"
              element={
                <div className="container section">
                  <h2>Page Not Found</h2>
                </div>
              }
            />
          </Routes>
        </main>
        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}
