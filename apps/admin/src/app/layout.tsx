import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import { QueryProvider } from '@/lib/query-provider';
import './globals.css';

export const metadata: Metadata = {
    title: 'Full Pedidos - Dashboard',
    description: 'Gerencie seu estabelecimento de delivery',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="pt-BR">
            <body>
                <QueryProvider>
                    {children}
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            duration: 4000,
                            style: {
                                background: '#1f2937',
                                color: '#fff',
                                borderRadius: '12px',
                            },
                            success: {
                                iconTheme: {
                                    primary: '#00C896',
                                    secondary: '#fff',
                                },
                            },
                            error: {
                                iconTheme: {
                                    primary: '#FF4757',
                                    secondary: '#fff',
                                },
                            },
                        }}
                    />
                </QueryProvider>
            </body>
        </html>
    );
}
