import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/client';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await API.post('/auth/login', { email, password });
            
            // Save authentication details to browser session storage
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('role', res.data.role);
            
            // Route user based on their system permissions
            if (res.data.role === 'Admin') {
                navigate('/admin');
            } else {
                navigate('/dashboard');
            }
        } catch (err: any) {
            // Print full telemetry debug log to developer tools console (F12)
            console.error("LMS Login Error Diagnostics:", err);
            
            if (err.response) {
                // The server received the request and responded with an error status code
                const statusCode = err.response.status;
                
                if (statusCode === 401) {
                    alert('Authentication Failed: The email or password you entered is incorrect. If you have not created an account yet, please click the Sign Up link below.');
                } else if (statusCode === 500) {
                    alert('Database/Server Error (500): The API server encountered an issue connecting to your PostgreSQL database. Check your "dotnet run" console window for the exact error trace.');
                } else {
                    alert(`API Error (${statusCode}): ${err.response.data?.message || err.response.data || 'Unknown error occurred.'}`);
                }
            } else if (err.request) {
                // The request was sent from React, but no response was received from the API
                alert('Network Error: Cannot connect to the backend API server. \n\n1. Confirm your .NET project is actively running.\n2. Ensure "dotnet run" is active inside the LMS.API directory.\n3. Verify your API is listening on the matching URL port.');
            } else {
                // Something else broke while processing the network request
                alert(`App Error: ${err.message}`);
            }
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <form onSubmit={handleLogin} className="bg-white p-8 rounded shadow-md w-96">
                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Sign In to LMS</h2>
                
                <input 
                    type="email" 
                    placeholder="Email" 
                    className="w-full p-2 border border-gray-300 rounded mb-4" 
                    value={email}
                    onChange={e => setEmail(e.target.value)} 
                    required
                />
                
                <input 
                    type="password" 
                    placeholder="Password" 
                    className="w-full p-2 border border-gray-300 rounded mb-6" 
                    value={password}
                    onChange={e => setPassword(e.target.value)} 
                    required
                />
                
                <button 
                    type="submit" 
                    className="w-full bg-purple-700 text-white p-2 font-semibold hover:bg-purple-800 transition-colors"
                >
                    Log In
                </button>

                <p className="text-sm text-center text-gray-600 mt-4">
                    Don't have an account?{' '}
                    <Link to="/register" className="text-purple-700 hover:underline font-semibold">
                        Sign Up
                    </Link>
                </p>
            </form>
        </div>
    );
}