import { useEffect, useState } from "react";
import api from "../../services/api";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from "recharts";
import {
  IoStorefrontOutline, IoCheckmarkCircleOutline,
  IoPauseCircleOutline, IoDocumentOutline,
  IoBagCheckOutline, IoWalletOutline,
  IoCashOutline, IoEllipsisVertical, IoTrendingUpOutline,
} from "react-icons/io5";
import { Header } from "../../components/Header";

interface DashboardData {
  totalProducts: number;
  activeProducts: number;
  pausedProducts: number;
  draftProducts: number;
  soldProducts: number;
  totalInvested: number;
  totalSold: number;
  recentSales: RecentSale[];
  salesEvolution: SalesPoint[];
}

interface RecentSale {
  id: number;
  date: string;
  productName: string;
  productImage: string | null;
  value: number;
  status: "CONCLUDED" | "PENDING" | "CANCELLED";
}

interface SalesPoint {
  month: string;
  vendas: number;
  projecao: number;
}

function formatBRL(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  }).format(value);
}

const STATUS_CONFIG = {
  CONCLUDED: { label: "Concluído", className: "bg-emerald-50 text-emerald-700 border border-emerald-200" },
  PENDING:   { label: "Pendente",  className: "bg-amber-50 text-amber-700 border border-amber-200" },
  CANCELLED: { label: "Cancelado", className: "bg-red-50 text-red-500 border border-red-200" },
};

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get("/dashboard");
        setData(res.data);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#FAF9F6]">
        <div className="text-sm text-gray-400 tracking-widest uppercase animate-pulse">
          Carregando curadoria…
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#FAF9F6]">
        <div className="text-sm text-gray-400 tracking-widest uppercase">
          Não foi possível carregar o painel.
        </div>
      </div>
    );
  }

  if (!data) return null;

  const lucro = data.totalSold - data.totalInvested;
  const margemLucro = data.totalInvested > 0
    ? Math.round((lucro / data.totalInvested) * 100)
    : 0;

  const metricCards = [
    { label: "Total de Produtos",  value: data.totalProducts,  icon: <IoStorefrontOutline />,       badge: null,                                                        isCurrency: false, color: "bg-[#F5F0E8]", iconColor: "text-[#A0845C]"   },
    { label: "Produtos Ativos",    value: data.activeProducts, icon: <IoCheckmarkCircleOutline />,  badge: { label: "Ativo",              className: "bg-emerald-100 text-emerald-700" }, isCurrency: false, color: "bg-[#F0F5F0]", iconColor: "text-emerald-600" },
    { label: "Pausados",           value: data.pausedProducts, icon: <IoPauseCircleOutline />,      badge: null,                                                        isCurrency: false, color: "bg-[#F5F5F0]", iconColor: "text-gray-400"    },
    { label: "Rascunhos",          value: data.draftProducts,  icon: <IoDocumentOutline />,         badge: null,                                                        isCurrency: false, color: "bg-[#F5F2F0]", iconColor: "text-orange-400"  },
    { label: "Produtos Vendidos",  value: data.soldProducts,   icon: <IoBagCheckOutline />,         badge: { label: `+${margemLucro}%`,   className: "bg-[#F0EBE0] text-[#A0845C]"   }, isCurrency: false, color: "bg-[#F8F5EE]", iconColor: "text-[#C4A96A]"  },
    { label: "Valor Investido",    value: data.totalInvested,  icon: <IoWalletOutline />,           badge: { label: "Estável",            className: "bg-gray-100 text-gray-500"      }, isCurrency: true,  color: "bg-[#F0F4F8]", iconColor: "text-blue-400"   },
    { label: "Valor Vendido",      value: data.totalSold,      icon: <IoCashOutline />,             badge: { label: "+8.2%",              className: "bg-[#F0EBE0] text-[#A0845C]"   }, isCurrency: true,  color: "bg-[#F8F5EE]", iconColor: "text-[#C4A96A]"  },
    { label: "Lucro Líquido",      value: lucro,               icon: <IoTrendingUpOutline />,       badge: { label: `+${margemLucro}%`,   className: "bg-emerald-100 text-emerald-700"}, isCurrency: true,  color: "bg-[#F0F6F0]", iconColor: "text-emerald-500"},
  ];

  return (
    <div>
        <Header/>
        <div className="min-h-screen bg-[#FAF9F6] px-6 py-10 mt-15">
            <div className="mb-8">
                <h1 className="text-3xl font-semibold text-gray-900 tracking-tight">Visão Geral</h1>
                <p className="text-sm text-gray-400 mt-1">Aqui está o resumo da sua curadoria hoje.</p>
            </div>

            {/* Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
                {metricCards.map((card, idx) => (
                <div key={idx} className="bg-white border border-gray-100 rounded-2xl p-4 flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between">
                    <div className={`w-9 h-9 rounded-xl ${card.color} flex items-center justify-center text-lg ${card.iconColor}`}>
                        {card.icon}
                    </div>
                    {card.badge && (
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${card.badge.className}`}>
                        {card.badge.label}
                        </span>
                    )}
                    </div>
                    <div>
                    <p className="text-[11px] uppercase tracking-widest text-gray-400 font-medium mb-0.5">{card.label}</p>
                    <p className="text-xl font-semibold text-gray-900 leading-tight">
                        {card.isCurrency ? formatBRL(card.value as number) : card.value}
                    </p>
                    </div>
                </div>
                ))}
            </div>

            {/* Gráfico */}
            <div className="bg-white border border-gray-100 rounded-2xl p-6 mb-8 shadow-sm">
                <div className="flex items-start justify-between mb-6">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">Evolução das Vendas</h2>
                    <p className="text-xs text-gray-400 mt-0.5">Análise de performance semestral 2024</p>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#C4A96A] inline-block" />Vendas
                    </span>
                    <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-gray-300 inline-block" />Projeção
                    </span>
                </div>
                </div>
                <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={data.salesEvolution} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                    <linearGradient id="colorVendas" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#C4A96A" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#C4A96A" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorProjecao" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#9CA3AF" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#9CA3AF" stopOpacity={0} />
                    </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#9CA3AF" }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Tooltip
                    contentStyle={{ background: "#fff", border: "1px solid #E5E7EB", borderRadius: "12px", fontSize: "12px", boxShadow: "0 4px 20px rgba(0,0,0,0.08)" }}
                    formatter={(value) => [formatBRL(Number(value)), ""]}
                    labelStyle={{ color: "#6B7280", marginBottom: 4 }}
                    />
                    <Area type="monotone" dataKey="projecao" stroke="#D1D5DB" strokeWidth={2} strokeDasharray="5 4" fill="url(#colorProjecao)" dot={false} />
                    <Area type="monotone" dataKey="vendas" stroke="#C4A96A" strokeWidth={2.5} fill="url(#colorVendas)"
                    dot={{ r: 4, fill: "#C4A96A", strokeWidth: 2, stroke: "#fff" }}
                    activeDot={{ r: 6, fill: "#C4A96A", stroke: "#fff", strokeWidth: 2 }}
                    />
                </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Vendas recentes */}
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
                <h2 className="text-base font-semibold text-gray-900">Vendas Recentes</h2>
                <button className="text-xs text-[#A0845C] hover:text-[#7A6340] font-medium transition-colors">
                    Ver Relatório Completo
                </button>
                </div>

                <div className="divide-y divide-gray-50">
                <div className="grid grid-cols-5 px-6 py-2.5 text-[10px] uppercase tracking-widest text-gray-400 font-medium">
                    <span>Data</span>
                    <span className="col-span-2">Produto</span>
                    <span>Valor</span>
                    <span>Status</span>
                </div>

                {data.recentSales.map((sale) => {
                    const status = STATUS_CONFIG[sale.status];
                    return (
                    <div key={sale.id} className="grid grid-cols-5 items-center px-6 py-4 hover:bg-gray-50/60 transition-colors group">
                        <span className="text-xs text-gray-400">{sale.date}</span>

                        <div className="col-span-2 flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-[#F5F0E8] flex items-center justify-center overflow-hidden flex-shrink-0">
                            {sale.productImage
                            ? <img src={sale.productImage} alt={sale.productName} className="w-full h-full object-cover" />
                            : <span className="text-base">🧴</span>
                            }
                        </div>
                        <div>
                            <p className="text-sm font-medium text-gray-800 leading-tight">{sale.productName}</p>
                        </div>
                        </div>

                        <span className="text-sm font-semibold text-gray-800">{formatBRL(sale.value)}</span>

                        <div className="flex items-center justify-between">
                        <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full ${status.className}`}>
                            {status.label}
                        </span>
                        <button className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-gray-700 p-1 rounded-lg hover:bg-gray-100">
                            <IoEllipsisVertical />
                        </button>
                        </div>
                    </div>
                    );
                })}
                </div>
            </div>
        </div>
    </div>
  );
}