import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/client';

export default function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await API.post('/auth/register', { name, email, password });
            alert('Registration successful! Redirecting to login...');
            navigate('/login');
        } catch (err) {
            alert('Registration failed. Email might already be taken.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <form onSubmit={handleRegister} className="bg-white p-8 rounded shadow-md w-96">
                <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Create LMS Account</h2>
                <input type="text" placeholder="Full Name" className="w-full p-2 border border-gray-300 rounded mb-4" onChange={e => setName(e.target.value)} required />
                <input type="email" placeholder="Email" className="w-full p-2 border border-gray-300 rounded mb-4" onChange={e => setEmail(e.target.value)} required />
                <input type="password" placeholder="Password" className="w-full p-2 border border-gray-300 rounded mb-6" onChange={e => setPassword(e.target.value)} required />
                <button type="submit" className="w-full bg-purple-700 text-white p-2 font-semibold hover:bg-purple-800 mb-4">Sign Up</button>
                <p className="text-sm text-center text-gray-600">Already have an account? <Link to="/login" className="text-purple-700 hover:underline">Log In</Link></p>
            </form>
        </div>
    );
}