import React, { useState } from 'react';
import { authService } from '../services/auth';

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', photo: null
    });

    const handleFile = (e) => setFormData({ ...formData, photo: e.target.files[0] });

    const handleRegister = async (e) => {
        e.preventDefault();
        const data = new FormData();
        data.append('name', formData.name);
        data.append('email', formData.email);
        data.append('password', formData.password);
        if(formData.photo) data.append('photo', formData.photo);

        try {
            await authService.register(data);
            alert("Registrasi Berhasil! Silakan Login.");
            window.location.href = '/';
        } catch (err) {
            console.error(err.response?.data);
        }
    };

    return (
        <div className="min-h-screen bg-[#F3F4F6] flex items-center justify-center p-4">
            <div className="max-w-[500px] w-full bg-white rounded-[2.5rem] p-10 shadow-xl border border-gray-100">
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tighter italic">Create Account</h2>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em]">Join DadsProc System</p>
                </div>

                <form onSubmit={handleRegister} className="space-y-5">
                    <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Full Name</label>
                        <input 
                            type="text" 
                            onChange={(e) => setFormData({...formData, name: e.target.value})}
                            className="w-full bg-gray-50 border-2 border-gray-100 px-6 py-3 rounded-2xl text-sm font-bold outline-none focus:border-red-500/30 transition-all"
                            placeholder="ARYA..."
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Email Address</label>
                        <input 
                            type="email" 
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                            className="w-full bg-gray-50 border-2 border-gray-100 px-6 py-3 rounded-2xl text-sm font-bold outline-none focus:border-red-500/30 transition-all"
                            placeholder="NAME@DOMAIN.COM"
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Password</label>
                        <input 
                            type="password" 
                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                            className="w-full bg-gray-50 border-2 border-gray-100 px-6 py-3 rounded-2xl text-sm font-bold outline-none focus:border-red-500/30 transition-all"
                            placeholder="********"
                        />
                    </div>
                    <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-1">Profile Photo</label>
                        <input 
                            type="file" 
                            onChange={handleFile}
                            className="w-full text-xs text-gray-400 font-bold file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-[10px] file:font-black file:bg-gray-900 file:text-white hover:file:bg-red-600"
                        />
                    </div>

                    <button className="w-full bg-gray-900 text-white py-4 rounded-2xl font-black text-xs tracking-widest hover:bg-red-700 transition-all shadow-lg uppercase mt-4">
                        Register Now
                    </button>
                </form>
                
                <p className="text-center mt-6 text-[10px] font-black text-gray-400 uppercase">
                    Already have an account? <a href="/" className="text-red-600 hover:underline">Sign In</a>
                </p>
            </div>
        </div>
    );
}