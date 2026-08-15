import "tailwindcss";
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

// Auth Pages
import Landing from './pages/Landing'


// Dashboards
import AdminDashboard from "./pages/AdminDashboard";
import { ToastContainer } from "react-toastify";
import SellerDashboard from "./pages/SellerDashboard";
import BuyerDashboard from "./pages/BuyerDashboard";
import AuctionBrowser from "./components/Buyer/AuctionBrowser";
import AuctionChat from "./components/Buyer/AuctionChat";


function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
<Route
  path="/auction-browser"
  element={<AuctionBrowser />}
/>

<Route
  path="/auction-chat/:auctionId"
  element={<AuctionChat />}
/>
          
          {/* Auth Routes */}

          {/* Protected Routes */}
          <Route path="/seller-dashboard" element={
            <ProtectedRoute requiredRole="seller">
              <SellerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/buyer-dashboard" element={
            <ProtectedRoute requiredRole="buyer">
              <BuyerDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin-dashboard" element={
            <ProtectedRoute requiredRole="admin">
              <AdminDashboard />
            </ProtectedRoute>
          } />

          {/* 404 */}
          <Route path="*" element={<Landing />} />
        </Routes>
<ToastContainer
        position="top-center"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={true}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
