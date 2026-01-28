import Link from 'next/link';

export default function HomePage() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-500 to-primary-700 text-white p-6">
            <div className="text-center max-w-md">
                <h1 className="text-4xl font-bold mb-4">🍕 Full Pedidos</h1>
                <p className="text-lg opacity-90 mb-8">
                    Plataforma de Delivery White-Label
                </p>

                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-left">
                    <h2 className="text-xl font-semibold mb-4">Como funciona?</h2>
                    <p className="text-sm opacity-80 mb-4">
                        Cada estabelecimento tem seu próprio cardápio digital personalizado.
                        Acesse via URL:
                    </p>
                    <div className="bg-white/20 rounded-lg p-3 font-mono text-sm">
                        /nome-do-estabelecimento
                    </div>
                </div>

                <div className="mt-8">
                    <Link
                        href="/demo"
                        className="btn-primary btn-lg bg-white text-primary-600 hover:bg-gray-100"
                    >
                        Ver Demo
                    </Link>
                </div>
            </div>
        </div>
    );
}
