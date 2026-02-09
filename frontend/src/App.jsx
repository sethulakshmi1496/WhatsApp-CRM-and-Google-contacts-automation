import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Messages from './pages/Messages';
import Templates from './pages/Templates';
import WhatsApp from './pages/WhatsApp';
import Layout from './components/Layout';

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <div>Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    return children;
};

function AppRoutes() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={
                <ProtectedRoute>
                    <Layout>
                        <Dashboard />
                    </Layout>
                </ProtectedRoute>
            } />
            <Route path="/customers" element={
                <ProtectedRoute>
                    <Layout>
                        <Customers />
                    </Layout>
                </ProtectedRoute>
            } />
            <Route path="/messages" element={
                <ProtectedRoute>
                    <Layout>
                        <Messages />
                    </Layout>
                </ProtectedRoute>
            } />
            <Route path="/templates" element={
                <ProtectedRoute>
                    <Layout>
                        <Templates />
                    </Layout>
                </ProtectedRoute>
            } />
            <Route path="/whatsapp" element={
                <ProtectedRoute>
                    <Layout>
                        <WhatsApp />
                    </Layout>
                </ProtectedRoute>
            } />
            {/* Route for handling Google Callback */}
            <Route path="/google-callback" element={
                <ProtectedRoute>
                    <Layout>
                        {/* Ideally this should catch the code and post it, but backend redirect handles it now by redirecting to root */}
                        {/* If we kept frontend handling logic, we'd need a component here. 
                 Since backend redirects to ROOT (/), this route might be unused but safe to keep or remove.
                 User asked for 'exact replica', so I'll redirect to dashboard.
             */}
                        <Navigate to="/" />
                    </Layout>
                </ProtectedRoute>
            } />
        </Routes>
    );
}

function App() {
    return (
        <Router>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </Router>
    );
}

export default App;
