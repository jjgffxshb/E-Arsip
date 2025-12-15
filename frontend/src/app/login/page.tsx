'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { useAuthStore } from '@/stores/auth-store';
import { authApi } from '@/lib/api';
import { FileArchive, Loader2, Mail, Lock, Building2, Shield, FolderOpen, Users } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const response = await authApi.login(data.email, data.password);
      setAuth(response.user, response.accessToken, response.refreshToken);
      toast({
        title: 'Login berhasil',
        description: `Selamat datang, ${response.user.nama}`,
      });
      router.push('/dashboard');
    } catch (error: any) {
      toast({
        title: 'Login gagal',
        description: error.response?.data?.message || 'Email atau password salah',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Illustration */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-[#4871FD] via-[#6C91DF] to-[#67B3B0]">
        {/* Decorative circles */}
        <div className="absolute top-20 left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-white/5 rounded-full blur-2xl"></div>
        
        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-12">
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-3">
              <FileArchive className="h-10 w-10 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">E-Arsip</h1>
              <p className="text-white/80 text-sm">Digital Archive System</p>
            </div>
          </div>
          
          {/* Main heading */}
          <h2 className="text-4xl font-bold leading-tight mb-6">
            Sistem Manajemen<br />
            Naskah Dinas &<br />
            Arsip Digital
          </h2>
          
          <p className="text-white/80 text-lg mb-12 max-w-md">
            Kelola arsip dan naskah dinas Anda dengan mudah, aman, dan sesuai dengan Permendagri No. 1 Tahun 2023
          </p>
          
          {/* Feature cards */}
          <div className="grid grid-cols-2 gap-4 max-w-md">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
              <FolderOpen className="h-8 w-8 mb-3 text-white/90" />
              <h3 className="font-semibold mb-1">Arsip Terorganisir</h3>
              <p className="text-white/70 text-sm">Klasifikasi sesuai Permendagri 83/2022</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
              <Shield className="h-8 w-8 mb-3 text-white/90" />
              <h3 className="font-semibold mb-1">Keamanan Terjamin</h3>
              <p className="text-white/70 text-sm">Tanda tangan elektronik tersertifikasi</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
              <Building2 className="h-8 w-8 mb-3 text-white/90" />
              <h3 className="font-semibold mb-1">Multi OPD</h3>
              <p className="text-white/70 text-sm">Terintegrasi antar instansi</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
              <Users className="h-8 w-8 mb-3 text-white/90" />
              <h3 className="font-semibold mb-1">Kolaborasi Tim</h3>
              <p className="text-white/70 text-sm">Disposisi & tracking real-time</p>
            </div>
          </div>
        </div>
        
        {/* Floating elements */}
        <div className="absolute bottom-10 left-10 bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-pink-500 border-2 border-white/30"></div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-400 to-teal-500 border-2 border-white/30"></div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-indigo-500 border-2 border-white/30"></div>
            </div>
            <div>
              <p className="text-white font-semibold text-sm">500+ Pengguna</p>
              <p className="text-white/60 text-xs">Aktif menggunakan sistem</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-[#F8F9FC]">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="bg-gradient-to-br from-[#4871FD] to-[#6C91DF] rounded-2xl p-3">
              <FileArchive className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">E-Arsip</h1>
              <p className="text-gray-500 text-sm">Digital Archive System</p>
            </div>
          </div>
          
          {/* Login Card */}
          <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 p-8 lg:p-10">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Selamat Datang!</h2>
              <p className="text-gray-500">Masuk ke akun Anda untuk melanjutkan</p>
            </div>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700" htmlFor="email">
                  Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <Input
                    id="email"
                    type="email"
                    placeholder="nama@pemda.go.id"
                    className="pl-12 h-12 bg-gray-50 border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#4871FD]/20 focus:border-[#4871FD] transition-all"
                    {...register('email')}
                  />
                </div>
                {errors.email && (
                  <p className="text-sm text-red-500 flex items-center gap-1">
                    <span className="inline-block w-1 h-1 bg-red-500 rounded-full"></span>
                    {errors.email.message}
                  </p>
                )}
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700" htmlFor="password">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pl-12 h-12 bg-gray-50 border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-[#4871FD]/20 focus:border-[#4871FD] transition-all"
                    {...register('password')}
                  />
                </div>
                {errors.password && (
                  <p className="text-sm text-red-500 flex items-center gap-1">
                    <span className="inline-block w-1 h-1 bg-red-500 rounded-full"></span>
                    {errors.password.message}
                  </p>
                )}
              </div>
              
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-[#4871FD] focus:ring-[#4871FD]/20" />
                  <span className="text-sm text-gray-600">Ingat saya</span>
                </label>
                <a href="#" className="text-sm text-[#4871FD] hover:text-[#3861e0] font-medium">
                  Lupa password?
                </a>
              </div>
              
              <Button 
                type="submit" 
                className="w-full h-12 bg-gradient-to-r from-[#4871FD] to-[#6C91DF] hover:from-[#3861e0] hover:to-[#5a7fd0] text-white rounded-xl font-semibold shadow-lg shadow-[#4871FD]/25 transition-all duration-300 hover:shadow-xl hover:shadow-[#4871FD]/30 hover:-translate-y-0.5" 
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Memproses...
                  </>
                ) : (
                  'Masuk'
                )}
              </Button>
            </form>
            
            {/* Demo credentials */}
            <div className="mt-8 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100">
              <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <span className="w-2 h-2 bg-[#4871FD] rounded-full animate-pulse"></span>
                Demo Credentials
              </p>
              <div className="space-y-1 text-sm text-gray-600">
                <p><span className="font-medium">Email:</span> superadmin@pemda.go.id</p>
                <p><span className="font-medium">Password:</span> password123</p>
              </div>
            </div>
          </div>
          
          {/* Footer */}
          <p className="text-center text-gray-400 text-sm mt-8">
            Kepatuhan Permendagri No. 1 Tahun 2023 & No. 83 Tahun 2022
          </p>
        </div>
      </div>
    </div>
  );
}
