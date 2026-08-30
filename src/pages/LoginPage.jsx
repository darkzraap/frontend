import React, { useState } from 'react';
import { authService } from '../services/auth';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await authService.login(email, password);
            window.location.href = '/dashboard'; // Redirect manual
        } catch (err) {
            alert("Login Gagal: " + err.response?.data?.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#E5E7EB] flex items-center justify-center p-4 font-sans">
            <div className="max-w-[1100px] w-full bg-white rounded-[2rem] shadow-2xl overflow-hidden flex flex-col md:flex-row min-h-[600px]">
                
                {/* Left Side: Branding */}
                <div className="md:w-1/2 bg-gradient-to-br from-[#450a0a] to-[#7f1d1d] p-12 flex flex-col justify-between relative overflow-hidden">
                    <div className="z-10">
                        <p className="text-white/80 text-[10px] font-bold uppercase tracking-widest">PT. Duta Anugrah Damai Sejahtera</p>
                    </div>
                    
                    <div className="z-10 flex flex-col items-center text-center space-y-6">
                        <div className="w-24 h-24 bg-white/10 backdrop-blur-md rounded-3xl flex items-center justify-center border border-white/20">
                             {/* Logo Icon */}
                             <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        </div>
                        <div>
                            <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic leading-none">Decide Faster</h1>
                            <p className="text-white text-xl font-medium mt-2">So you can do more</p>
                        </div>
                    </div>
                    <div className="z-10"></div>
                </div>

                {/* Right Side: Form */}
                <div className="md:w-1/2 p-12 md:p-20 flex flex-col justify-center bg-white">
                    <div className="mb-10">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-red-600 font-black text-2xl tracking-tighter uppercase italic">DadsProc</span>
                        </div>
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">start your new dream and new journey</p>
                    </div>

                    <h2 className="text-3xl font-black text-gray-900 mb-8 tracking-tight">Welcome Back!</h2>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="relative group">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest absolute -top-3 left-0 group-focus-within:text-red-600 transition-colors">ID / Email</label>
                            <input 
                                type="email" 
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full border-b-2 border-gray-100 py-3 outline-none focus:border-red-600 transition-all text-sm font-bold text-gray-700" 
                            />
                        </div>

                        <div className="relative group">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest absolute -top-3 left-0 group-focus-within:text-red-600 transition-colors">Password</label>
                            <input 
                                type="password" 
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full border-b-2 border-gray-100 py-3 outline-none focus:border-red-600 transition-all text-sm font-bold text-gray-700" 
                            />
                        </div>

                        <div className="pt-6">
                            <button 
                                disabled={loading}
                                className="w-full md:w-auto px-12 py-3 border-2 border-red-900 text-red-900 rounded-full font-black text-sm uppercase tracking-widest hover:bg-red-900 hover:text-white transition-all active:scale-95 disabled:opacity-50"
                            >
                                {loading ? 'Processing...' : 'Sign In'}
                            </button>
                        </div>
                    </form>

                    <p className="mt-10 text-[10px] font-bold text-gray-300 uppercase tracking-widest text-center md:text-left">
                        © 2026 PTDADS. All Rights Reserved
                    </p>
                </div>
            </div>
        </div>
    );
}