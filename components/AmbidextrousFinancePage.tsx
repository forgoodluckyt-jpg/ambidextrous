
import React, { useState, useEffect } from 'react';
import { BotIcon, TrendingUpIcon } from './icons';

// Types and Initial Data
interface WatchlistItem {
    symbol: string; name: string; price: number; change: number;
    changePercent: number; isUp: boolean; lastPrice?: number;
}
type Timeframe = '1D' | '1W' | '1M' | '1Y';

const initialWatchlistData: WatchlistItem[] = [
    { symbol: "ADAI", name: "Ambidextrous AI", price: 1240.75, change: 32.18, changePercent: 2.67, isUp: true },
    { symbol: "BTC", name: "Bitcoin", price: 68542.10, change: -1201.45, changePercent: -1.72, isUp: false },
    { symbol: "ETH", name: "Ethereum", price: 3561.88, change: 88.02, changePercent: 2.53, isUp: true },
    { symbol: "NVDA", name: "NVIDIA Corp", price: 129.55, change: -2.45, changePercent: -1.86, isUp: false },
];
const generateChartData = (count: number, startPrice: number) => {
    let price = startPrice;
    return Array.from({ length: count }, () => {
        const fluctuation = (Math.random() - 0.49) * (price * 0.05);
        price += fluctuation;
        return { close: price, isUp: fluctuation >= 0 };
    });
};

// Main Component
const AmbidextrousFinancePage: React.FC = () => {
    const [watchlist, setWatchlist] = useState(initialWatchlistData);
    const [selectedSymbol, setSelectedSymbol] = useState('ADAI');
    const [chartData, setChartData] = useState<any[]>([]);
    const [activeTimeframe, setActiveTimeframe] = useState<Timeframe>('1Y');
    const [isBotEnabled, setIsBotEnabled] = useState(true);
    const [botPnl, setBotPnl] = useState(2134.58);

    useEffect(() => {
        const priceIntervalId = setInterval(() => {
            setWatchlist(prev => prev.map(item => {
                const fluctuation = (Math.random() - 0.5) * (item.price * 0.005);
                const newPrice = Math.max(0, item.price + fluctuation);
                return { ...item, lastPrice: item.price, price: newPrice, isUp: newPrice >= item.price };
            }));
            if (isBotEnabled) {
                setBotPnl(prev => prev + (Math.random() - 0.48) * 50);
            }
        }, 1500);
        return () => clearInterval(priceIntervalId);
    }, [isBotEnabled]);

    useEffect(() => {
        const selectedAsset = watchlist.find(w => w.symbol === selectedSymbol);
        if (selectedAsset) {
            const timeframes: Record<Timeframe, number> = { '1D': 24, '1W': 7 * 4, '1M': 30 * 4, '1Y': 52 };
            setChartData(generateChartData(timeframes[activeTimeframe], selectedAsset.price));
        }
    }, [selectedSymbol, activeTimeframe, watchlist]);

    return (
        <div className="py-20 sm:py-28">
            <div className="container mx-auto px-4">
                <h1 className="text-4xl sm:text-5xl font-bold font-orbitron text-center text-text-primary mb-12">Finance Command Deck</h1>
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <div className="lg:col-span-3 p-6 rounded-2xl aura-glass">
                        <InteractiveChart symbol={selectedSymbol} data={chartData} timeframe={activeTimeframe} setTimeframe={setActiveTimeframe} />
                    </div>
                    <div className="lg:col-span-1 space-y-6">
                        <WatchlistPanel watchlist={watchlist} onSelect={setSelectedSymbol} activeSymbol={selectedSymbol}/>
                        <AITradingBotPanel isEnabled={isBotEnabled} setIsEnabled={setIsBotEnabled} pnl={botPnl} />
                    </div>
                </div>
            </div>
        </div>
    );
};

// Sub-Components
const InteractiveChart: React.FC<any> = ({ symbol, data, timeframe, setTimeframe }) => {
    const width = 500, height = 250, padding = 20;
    const dataMax = Math.max(...data.map((d:any) => d.close));
    const dataMin = Math.min(...data.map((d:any) => d.close));
    const toY = (val:number) => height - padding - ((val - dataMin) / (dataMax - dataMin) || 0) * (height - 2*padding);
    const toPath = (d:any) => d.map((p:any, i:number) => `${i === 0 ? 'M' : 'L'}${padding + (i / (d.length -1)) * (width - 2*padding)} ${toY(p.close)}`).join(' ');

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold font-orbitron text-text-primary">{symbol} Chart</h2>
                <div className="flex p-1 rounded-lg bg-bg-primary/50">
                    {(['1D', '1W', '1M', '1Y'] as Timeframe[]).map(t => <button key={t} onClick={() => setTimeframe(t)} className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${timeframe === t ? 'bg-accent-primary text-white' : 'text-text-secondary hover:text-text-primary'}`}>{t}</button>)}
                </div>
            </div>
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
                <defs>
                    <linearGradient id="chart-glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.5"/><stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0"/></linearGradient>
                    <filter id="chart-line-glow"><feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                </defs>
                <path d={`${toPath(data)} L ${width - padding} ${height - padding} L ${padding} ${height - padding} Z`} fill="url(#chart-glow)"/>
                <path d={toPath(data)} fill="none" stroke="var(--accent-primary)" strokeWidth="2" filter="url(#chart-line-glow)"/>
            </svg>
        </div>
    );
};

const WatchlistPanel: React.FC<any> = ({ watchlist, onSelect, activeSymbol }) => (
    <div className="p-4 rounded-2xl aura-glass">
        <h2 className="text-lg font-bold font-orbitron text-text-primary mb-2">Watchlist</h2>
        <div className="space-y-1">
            {watchlist.map((item: WatchlistItem) => (
                <button key={item.symbol} onClick={() => onSelect(item.symbol)} className={`w-full p-2 rounded-md flex justify-between items-center transition-colors ${activeSymbol === item.symbol ? 'bg-accent-primary/20' : 'hover:bg-accent-primary/10'}`}>
                    <div className="text-left"><p className="font-bold text-sm text-text-primary">{item.symbol}</p><p className="text-xs text-text-secondary truncate">{item.name}</p></div>
                    <div className={`text-right font-mono text-sm ${item.isUp ? 'text-green-400' : 'text-red-400'}`}>
                        <p className={item.price > (item.lastPrice ?? item.price) ? 'animate-price-up' : item.price < (item.lastPrice ?? item.price) ? 'animate-price-down' : ''}>${item.price.toFixed(2)}</p>
                    </div>
                </button>
            ))}
            <style>{`@keyframes price-up { from { color: #4ade80; } } @keyframes price-down { from { color: #f87171; } } .animate-price-up { animation: price-up 1.5s ease-out; } .animate-price-down { animation: price-down 1.5s ease-out; }`}</style>
        </div>
    </div>
);

const AITradingBotPanel: React.FC<any> = ({ isEnabled, setIsEnabled, pnl }) => (
    <div className="p-4 rounded-2xl aura-glass">
        <div className="flex justify-between items-center mb-2">
            <h2 className="text-lg font-bold font-orbitron flex items-center gap-2 text-text-primary"><BotIcon className="w-5 h-5"/> AI Bot</h2>
            <button onClick={() => setIsEnabled(!isEnabled)} className={`relative w-11 h-6 rounded-full p-1 transition-colors ${isEnabled ? 'bg-accent-primary' : 'bg-bg-primary/50'}`}>
                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${isEnabled ? 'transform translate-x-5' : ''}`}></div>
            </button>
        </div>
        <p className={`text-sm mb-2 ${isEnabled ? 'text-green-400' : 'text-text-secondary'}`}>{isEnabled ? 'Active' : 'Inactive'}</p>
        <div>
            <p className="text-xs text-text-secondary">Today's P/L</p>
            <p className={`font-mono text-2xl font-bold ${pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>${pnl.toFixed(2)}</p>
        </div>
    </div>
);

export default AmbidextrousFinancePage;