import { useState } from "react"
import { FcGoogle } from "react-icons/fc";

const features = [
  { label: "Sem senha para lembrar ou perder", icon: "star" },
  { label: "Segurança gerenciada pelo Google", icon: "lock" },
  { label: "Acesso imediato, sem formulários", icon: "check" },
];

const benefits = [
  "Anuncie produtos ilimitados gratuitamente",
  "Dashboard com controle de vendas e lucro",
  "Chat direto com compradores e vendedores",
  "Conta protegida pela segurança do Google",
];

export function Login(){
    const [ tab, setTab ] = useState("login");

    function handleGoogleLogin() {
        window.location.href = import.meta.env.VITE_AUTH_URL;
    }
    
    return(
        <div className="flex flex-col md:flex-row min-h-screen">
            <div 
                className="flex bg-cover flex-col justify-between p-10 relative h-70 md:h-auto md:w-1/2 >"
                style={{ backgroundImage: "url('/img-login.jpg')" }}   
            >
                <span className="text-[#f5e6d0] text-lg font-medium">Beauvend</span>
                <div>
                    <h1 className="text-[#f5e6d0] text-xl md:text-4xl font-medium leading-tight mb-4">
                        Onde a beleza encontra a curadoria.
                    </h1>
                    <p className="text-[#d4b8a8] text-sm leading-relaxed max-w-xs">
                        Junte-se à nossa comunidade e descubra produtos selecionados com rigor.
                    </p>
                </div>
            </div>

            <section className="flex flex-1 flex-col p-10 bg-[#FBF9F8] items-center">
                <h1 className="pb-10 text-3xl font-bold md:pt-20 md:pb-15">BEAUVEND</h1>

                <div className="flex gap-8 border-b border-gray-200 mb-8 w-full lg:w-8/12">
                    {["login", "register"].map((t) => (
                        <button
                            key={t}
                            onClick={() => setTab(t)}
                            className={`hover:cursor-pointer pb-3 text-sm font-medium border-b-2 transition-colors ${
                                tab === t
                                ? "border-yellow-700 text-gray-900"
                                : "border-transparent text-gray-400"
                            }`}
                        >
                            {t === "login" ? "Entrar" : "Criar Conta"}
                        </button>
                    ))}
                </div>

                {tab === "login" && (
                    <div className="flex flex-col">
                        <h2 className="text-xl font-medium text-gray-900 mb-1">Bem-vindo de volta</h2>
                        <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                            Acesse sua conta para continuar comprando e vendendo.
                        </p>

                        <button
                            onClick={handleGoogleLogin}
                            className="flex items-center justify-center gap-2.5 w-full py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-800 hover:bg-gray-50 transition-colors mb-5 cursor-pointer"
                        >
                            <FcGoogle />
                            Entrar com Google
                        </button>

                        <div className="flex items-center gap-3 mb-5">
                            <div className="flex-1 h-px bg-gray-100" />
                            <span className="text-xs text-gray-400 uppercase tracking-wide whitespace-nowrap">
                            acesso seguro e instantâneo
                            </span>
                            <div className="flex-1 h-px bg-gray-100" />
                        </div>

                        <div className="flex flex-col gap-3 mb-6">
                            {features.map((f) => (
                            <div key={f.label} className="flex items-center gap-3 text-sm text-gray-500">
                                <div className="w-7 h-7 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0">
                                <span className="text-xs">✦</span>
                                </div>
                                {f.label}
                            </div>
                            ))}
                        </div>

                    </div>    
                )}

                {tab === "register" && (
                    <div className="flex flex-col">
                        <h2 className="text-xl font-medium text-gray-900 mb-1">Crie sua conta grátis</h2>
                        <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                            Um clique só. Sem formulários, sem senhas para criar.
                        </p>

                        <button
                            onClick={handleGoogleLogin}
                            className="flex items-center justify-center gap-2.5 w-full py-3 border border-gray-200 rounded-xl text-sm font-medium text-gray-800 hover:bg-gray-50 transition-colors mb-5 cursor-pointer"
                        >
                            <FcGoogle />
                            Cadastrar com Google
                        </button>

                        <div className="flex items-center gap-3 mb-5">
                            <div className="flex-1 h-px bg-gray-100" />
                            <span className="text-xs text-gray-400 uppercase tracking-wide whitespace-nowrap">
                            o que você ganha
                            </span>
                            <div className="flex-1 h-px bg-gray-100" />
                        </div>

                        <div className="flex flex-col gap-3 mb-6">
                            {benefits.map((b) => (
                            <div key={b} className="flex items-start gap-2.5 text-sm text-gray-500">
                                <div className="w-4 h-4 rounded-full bg-yellow-700 flex items-center justify-center shrink-0 mt-0.5">
                                <svg width="8" height="8" viewBox="0 0 10 10" fill="none" stroke="white" strokeWidth="2.5">
                                    <polyline points="2,5 4,7 8,3" />
                                </svg>
                                </div>
                                {b}
                            </div>
                            ))}
                        </div>
                    </div>
                )}
            </section>
        </div>
    )
}

