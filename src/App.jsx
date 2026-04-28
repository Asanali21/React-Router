import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Login from './pages/Login';
import Admin from './pages/Admin';
import Notifications from './pages/Notifications';
import Chat from './pages/Chat';
import ServiceRequest from './pages/ServiceRequest';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <div className="app">
          <Header />
          <main className="page-container">
            <Routes>
              <Route path="/" element={<Login />} />
              <Route path="/login" element={<Login />} />
              <Route 
                path="/home" 
                element={
                  <ProtectedRoute>
                    <Home />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/about" 
                element={
                  <ProtectedRoute>
                    <About />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/contact" 
                element={
                  <ProtectedRoute>
                    <Contact />
                  </ProtectedRoute>
              } 
            />
              <Route 
                path="/notifications" 
                element={
                  <ProtectedRoute>
                    <Notifications />
                  </ProtectedRoute>
              } 
            />
              <Route 
                path="/chat" 
                element={
                  <ProtectedRoute>
                    <Chat />
                  </ProtectedRoute>
              } 
            />
              <Route 
                path="/service-request" 
                element={
                  <ProtectedRoute>
                    <ServiceRequest />
                  </ProtectedRoute>
              } 
            />
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute requiredRole="Admin">
                    <Admin />
                  </ProtectedRoute>
              } 
            />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
