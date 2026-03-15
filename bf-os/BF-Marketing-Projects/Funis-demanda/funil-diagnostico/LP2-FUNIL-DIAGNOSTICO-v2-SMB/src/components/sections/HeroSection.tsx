import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import { ContainerScroll } from '../ui/ContainerScroll';
import { TrendingUp, Users, Clock, Target, ArrowUpRight } from 'lucide-react';

export const HeroSection = () => {
    const scrollToForm = () =>
        document.getElementById('diagnostic-form')?.scrollIntoView({ behavior: 'smooth' });

    return (
        <section className="relative overflow-hidden bg-ink-800">

            <ContainerScroll
                titleComponent={
                    <div className="flex flex-col items-center text-center px-4">
                        {/* Logo */}
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="mb-6"
                        >
                            <img src="/blue-font-logo.png" alt="BF Labs" className="h-14 sm:h-16 w-auto object-contain" />
                        </motion.div>

                        {/* Pill */}
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.05 }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/15 mb-6"
                        >
                            <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                            <span className="text-sm font-semibold text-blue-200">Foco em Resultados de Negócio</span>
                        </motion.div>

                        {/* Headline */}
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-semibold text-white mb-5 leading-[1.12] max-w-4xl tracking-tight"
                        >
                            Mais Resultado, Menos Esforço
                            <br />
                            <span className="text-blue-400">Sua Empresa Trabalhando 24/7</span>
                        </motion.h1>

                        {/* Sub */}
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="text-base sm:text-lg md:text-xl text-slate-300 mb-8 max-w-2xl leading-relaxed"
                        >
                            Sua empresa trabalhando 24 horas por dia sem depender apenas de pessoas.
                            Escalone seu faturamento sem destruir sua margem de lucro.
                        </motion.p>

                        {/* CTAs */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.3 }}
                            className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4"
                        >
                            <Button size="lg" onClick={scrollToForm}>
                                Quero Meu Diagnóstico
                            </Button>
                            <Button variant="outline" size="lg" onClick={scrollToForm}>
                                Como Funciona
                            </Button>
                        </motion.div>
                    </div>
                }
            >
                {/* ── Dashboard inside 3D card ── */}
                <div className="h-full flex flex-col overflow-hidden">
                    {/* Browser chrome bar */}
                    <div className="w-full h-11 border-b border-white/[0.08] bg-[#0d1b2a] flex items-center px-5 justify-between shrink-0">
                        <div className="flex items-center gap-3">
                            <div className="flex gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-red-500" />
                                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                                <div className="w-3 h-3 rounded-full bg-emerald-400" />
                            </div>
                            <div className="h-4 w-px bg-white/10 mx-1" />
                            <span className="text-[11px] font-semibold text-slate-400 tracking-wide">Painel de Resultados · BF Labs</span>
                        </div>
                        <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/15 border border-emerald-500/30 rounded-full">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-[10px] font-bold text-emerald-400 tracking-wide uppercase">Live</span>
                        </div>
                    </div>

                    {/* Dashboard body */}
                    <div className="flex-1 overflow-hidden p-4 md:p-6 bg-[#0a1221]">
                        {/* Metrics row */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                            {[
                                { icon: TrendingUp, label: 'Faturamento',        value: '+47%',  sub: 'vs mês anterior', bg: 'bg-emerald-500/10', border: 'border-emerald-500/25', ic: 'text-emerald-400', vc: 'text-emerald-300', sc: 'text-emerald-500/80' },
                                { icon: Users,      label: 'Leads Qualificados', value: '1.284', sub: '+156 novos',       bg: 'bg-blue-500/10',    border: 'border-blue-500/25',    ic: 'text-blue-400',    vc: 'text-blue-300',    sc: 'text-blue-500/80'    },
                                { icon: Clock,      label: 'Horas Economizadas', value: '320h',  sub: 'este mês',         bg: 'bg-violet-500/10',  border: 'border-violet-500/25',  ic: 'text-violet-400',  vc: 'text-violet-300',  sc: 'text-violet-500/80'  },
                                { icon: Target,     label: 'Taxa de Conversão',  value: '23%',   sub: '+5.2%',            bg: 'bg-amber-500/10',   border: 'border-amber-500/25',   ic: 'text-amber-400',   vc: 'text-amber-300',   sc: 'text-amber-500/80'   },
                            ].map((m, i) => (
                                <div key={i} className={`${m.bg} border ${m.border} rounded-xl p-3`}>
                                    <div className="flex items-center gap-1.5 mb-2">
                                        <m.icon className={`w-3.5 h-3.5 ${m.ic}`} />
                                        <span className={`text-[10px] font-medium ${m.sc}`}>{m.label}</span>
                                    </div>
                                    <div className={`text-xl font-display font-bold ${m.vc}`}>{m.value}</div>
                                    <div className="text-[10px] text-slate-500 mt-0.5">{m.sub}</div>
                                </div>
                            ))}
                        </div>

                        {/* Chart + Feed */}
                        <div className="grid md:grid-cols-3 gap-3 h-[calc(100%-108px)]">
                            {/* Revenue Chart */}
                            <div className="md:col-span-2 bg-white/[0.03] border border-white/[0.07] rounded-xl p-4 flex flex-col">
                                <div className="flex items-center justify-between mb-3">
                                    <div>
                                        <p className="text-xs font-bold text-white/90">Crescimento de Receita</p>
                                        <p className="text-[10px] text-slate-500 mt-0.5">Últimos 6 meses</p>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                                        <ArrowUpRight className="w-3 h-3" />
                                        <span className="text-[11px] font-bold">+47%</span>
                                    </div>
                                </div>
                                <div className="flex-1 flex items-end gap-2 pt-2">
                                    {[
                                        { h: 45, color: 'from-blue-700 to-blue-500' },
                                        { h: 52, color: 'from-blue-700 to-blue-500' },
                                        { h: 48, color: 'from-blue-700 to-blue-500' },
                                        { h: 61, color: 'from-violet-600 to-violet-400' },
                                        { h: 73, color: 'from-emerald-600 to-emerald-400' },
                                        { h: 89, color: 'from-emerald-500 to-teal-300' },
                                    ].map((bar, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ height: 0 }}
                                            animate={{ height: `${bar.h}%` }}
                                            transition={{ delay: 0.6 + i * 0.09, duration: 0.55, ease: 'easeOut' }}
                                            className="flex-1 flex flex-col items-center gap-1.5"
                                        >
                                            <div className={`w-full bg-gradient-to-t ${bar.color} rounded-t-lg shadow-lg`} />
                                            <span className="text-[9px] font-medium text-slate-600">{['Jan','Fev','Mar','Abr','Mai','Jun'][i]}</span>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>

                            {/* Activity Feed */}
                            <div className="bg-white/[0.03] border border-white/[0.07] rounded-xl p-4 overflow-hidden flex flex-col">
                                <div className="flex items-center justify-between mb-3">
                                    <p className="text-xs font-bold text-white/90">Automações Ativas</p>
                                    <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">AO VIVO</span>
                                </div>
                                <div className="space-y-2.5 flex-1">
                                    {[
                                        { action: 'Lead qualificado',       detail: 'João Silva — Score 87',    time: '2m',  dot: 'bg-emerald-400' },
                                        { action: 'Follow-up enviado',      detail: 'Proposta Comercial #2341', time: '5m',  dot: 'bg-blue-400'    },
                                        { action: 'Relatório gerado',       detail: 'Análise Semanal',          time: '12m', dot: 'bg-violet-400'  },
                                        { action: 'Alerta de oportunidade', detail: 'Cliente VIP engajado',     time: '18m', dot: 'bg-amber-400'   },
                                        { action: 'Dados sincronizados',    detail: 'CRM + WhatsApp',           time: '24m', dot: 'bg-teal-400'    },
                                    ].map((a, i) => (
                                        <motion.div
                                            key={i}
                                            initial={{ opacity: 0, x: -8 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: 0.9 + i * 0.08 }}
                                            className="flex items-center gap-2.5 bg-white/[0.03] rounded-lg px-2.5 py-2"
                                        >
                                            <div className={`w-1.5 h-1.5 rounded-full ${a.dot} shrink-0`} />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-[10px] font-semibold text-white/80 truncate">{a.action}</p>
                                                <p className="text-[9px] text-slate-600 truncate">{a.detail}</p>
                                            </div>
                                            <span className="text-[9px] font-medium text-slate-600 shrink-0">{a.time}</span>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </ContainerScroll>

            {/* Trust strip below card */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 1 }}
                className="flex flex-col items-center pb-20 px-4"
            >
                <div className="flex gap-1 mb-2">
                    {[1,2,3,4,5].map(s => (
                        <svg key={s} className="w-5 h-5 text-yellow-400 fill-yellow-400" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                        </svg>
                    ))}
                </div>
                <p className="text-slate-400 text-sm">Avaliação média de empresas atendidas</p>
            </motion.div>

        </section>
    );
};

