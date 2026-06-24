import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './views/Login';
import Register from './views/Register';
import Dashboard from './views/Dashboard'; // Import Dashboard here
import CoursePlayer from './views/CoursePlayer';
import AdminPanel from './views/AdminPanel';

function ProtectedRoute({ children, allowedRole }: { children: React.JSX.Element, allowedRole?: string }) {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (!token) return <Navigate to="/login" replace />;
    if (allowedRole && role !== allowedRole) return <Navigate to="/login" replace />;

    return children;
}

export default function App() {
    return (
        <Router>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/dashboard" element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                } />
                <Route path="/course/:id" element={
                    <ProtectedRoute>
                        <CoursePlayer />
                    </ProtectedRoute>
                } />
                <Route path="/admin" element={
                    <ProtectedRoute allowedRole="Admin">
                        <AdminPanel />
                    </ProtectedRoute>
                } />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </Router>
    );
}