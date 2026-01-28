'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/stores/auth-store';
import { Eye, EyeOff, Loader2 } from 'lucide-react';

const loginSchema = z.object({
    email: z.string().email('Email inválido'),
    password: z.string().min(6, 'Mínimo 6 caracteres'),
});

const registerSchema = loginSchema.extend({
    name: z.string().min(2, 'Nome é obrigatório'),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Senhas não conferem',
    path: ['confirmPassword'],
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

export default function LoginPage() {
    const router = useRouter();
    const { login, register: registerUser, isLoading } = useAuthStore();
    const [isRegister, setIsRegister] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const loginForm = useForm<LoginForm>({
        resolver: zodResolver(loginSchema),
    });

    const registerForm = useForm<RegisterForm>({
        resolver: zodResolver(registerSchema),
    });

    const onLogin = async (data: LoginForm) => {
        try {
            await login(data.email, data.password);
            toast.success('Login realizado com sucesso!');
            router.push('/');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Erro ao fazer login');
        }
    };

    const onRegister = async (data: RegisterForm) => {
        try {
            await registerUser(data.name, data.email, data.password);
            toast.success('Conta criada com sucesso!');
            router.push('/');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Erro ao criar conta');
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Side - Form */}
            <div className="flex-1 flex items-center justify-center p-8">
                <div className="w-full max-w-md">
                    {/* Logo */}
                    <div className="text-center mb-8">
                        <h1 className="text-3xl font-bold text-primary-500 font-heading">
                            🍕 Full Pedidos
                        </h1>
                        <p className="text-gray-500 mt-2">
                            {isRegister ? 'Crie sua conta' : 'Entre na sua conta'}
                        </p>
                    </div>

                    {/* Login Form */}
                    {!isRegister ? (
                        <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-5">
                            <div>
                                <label className="label">Email</label>
                                <input
                                    type="email"
                                    placeholder="seu@email.com"
                                    className={`input ${loginForm.formState.errors.email ? 'input-error' : ''}`}
                                    {...loginForm.register('email')}
                                />
                                {loginForm.formState.errors.email && (
                                    <p className="text-error-500 text-sm mt-1">
                                        {loginForm.formState.errors.email.message}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="label">Senha</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="••••••••"
                                        className={`input pr-12 ${loginForm.formState.errors.password ? 'input-error' : ''}`}
                                        {...loginForm.register('password')}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                                {loginForm.formState.errors.password && (
                                    <p className="text-error-500 text-sm mt-1">
                                        {loginForm.formState.errors.password.message}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="btn-primary w-full btn-lg"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="animate-spin" size={20} />
                                        Entrando...
                                    </>
                                ) : (
                                    'Entrar'
                                )}
                            </button>
                        </form>
                    ) : (
                        /* Register Form */
                        <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                            <div>
                                <label className="label">Nome</label>
                                <input
                                    type="text"
                                    placeholder="Seu nome"
                                    className={`input ${registerForm.formState.errors.name ? 'input-error' : ''}`}
                                    {...registerForm.register('name')}
                                />
                                {registerForm.formState.errors.name && (
                                    <p className="text-error-500 text-sm mt-1">
                                        {registerForm.formState.errors.name.message}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="label">Email</label>
                                <input
                                    type="email"
                                    placeholder="seu@email.com"
                                    className={`input ${registerForm.formState.errors.email ? 'input-error' : ''}`}
                                    {...registerForm.register('email')}
                                />
                                {registerForm.formState.errors.email && (
                                    <p className="text-error-500 text-sm mt-1">
                                        {registerForm.formState.errors.email.message}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="label">Senha</label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    className={`input ${registerForm.formState.errors.password ? 'input-error' : ''}`}
                                    {...registerForm.register('password')}
                                />
                                {registerForm.formState.errors.password && (
                                    <p className="text-error-500 text-sm mt-1">
                                        {registerForm.formState.errors.password.message}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="label">Confirmar Senha</label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    className={`input ${registerForm.formState.errors.confirmPassword ? 'input-error' : ''}`}
                                    {...registerForm.register('confirmPassword')}
                                />
                                {registerForm.formState.errors.confirmPassword && (
                                    <p className="text-error-500 text-sm mt-1">
                                        {registerForm.formState.errors.confirmPassword.message}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="btn-primary w-full btn-lg"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="animate-spin" size={20} />
                                        Criando...
                                    </>
                                ) : (
                                    'Criar Conta'
                                )}
                            </button>
                        </form>
                    )}

                    {/* Toggle */}
                    <p className="text-center mt-6 text-gray-500">
                        {isRegister ? 'Já tem conta?' : 'Não tem conta?'}{' '}
                        <button
                            onClick={() => setIsRegister(!isRegister)}
                            className="text-primary-500 font-medium hover:underline"
                        >
                            {isRegister ? 'Entre aqui' : 'Cadastre-se'}
                        </button>
                    </p>
                </div>
            </div>

            {/* Right Side - Hero */}
            <div className="hidden lg:flex flex-1 bg-gradient-to-br from-primary-500 via-primary-600 to-secondary-600 items-center justify-center p-12">
                <div className="text-white max-w-lg">
                    <h2 className="text-4xl font-bold font-heading mb-6">
                        Gerencie seu delivery de forma simples e moderna
                    </h2>
                    <ul className="space-y-4 text-lg text-white/90">
                        <li className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-sm">✓</span>
                            Pedidos em tempo real
                        </li>
                        <li className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-sm">✓</span>
                            Cardápio digital personalizado
                        </li>
                        <li className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-sm">✓</span>
                            Relatórios e estatísticas
                        </li>
                        <li className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center text-sm">✓</span>
                            100% White-label
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
