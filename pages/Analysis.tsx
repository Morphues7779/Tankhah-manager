
import React from 'react';
import { Transaction, TransactionType } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface AnalysisProps {
  transactions: Transaction[];
  theme?: 'dark' | 'light';
}

const Analysis: React.FC<AnalysisProps> = ({ transactions, theme = 'dark' }) => {
  const isLight = theme === 'light';

  // 1. Expense by Category Data
  const expenses = transactions.filter(t => t.type === TransactionType.EXPENSE);
  const categoryDataMap = expenses.reduce((acc, curr) => {
    const cat = curr.itemName || 'سایر';
    acc[cat] = (acc[cat] || 0) + curr.totalPrice;
    return acc;
  }, {} as Record<string, number>);

  const categoryChartData = Object.entries(categoryDataMap)
    .map(([name, value]) => ({ name, value: value as number }))
    .filter(item => item.value > 0);

  // 2. Monthly Expenses
  const monthlyDataMap = expenses.reduce((acc, curr) => {
    const month = curr.date.substring(0, 7); // YYYY-MM
    acc[month] = (acc[month] || 0) + curr.totalPrice;
    return acc;
  }, {} as Record<string, number>);
  
  const monthlyChartData = Object.entries(monthlyDataMap)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, value]) => ({ name, value }));

  // 3. Monthly Deposits
  const deposits = transactions.filter(t => t.type === TransactionType.DEPOSIT);
  const monthlyDepositMap = deposits.reduce((acc, curr) => {
    const month = curr.date.substring(0, 7); // YYYY-MM
    acc[month] = (acc[month] || 0) + curr.amount;
    return acc;
  }, {} as Record<string, number>);
  
  const monthlyDepositData = Object.entries(monthlyDepositMap)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, value]) => ({ name, value }));

  const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6366f1', '#14b8a6'];

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, name }: any) => {
    const RADIAN = Math.PI / 180;
    // Move label further out to ensure it doesn't overlap with the pie
    const radius = outerRadius + 35;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
  
    return (
      <text 
        x={x} 
        y={y} 
        fill={isLight ? "#475569" : "#94a3b8"} 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central" 
        fontSize={11}
        fontWeight={500}
      >
        {`${name} (${(percent * 100).toFixed(0)}%)`}
      </text>
    );
  };

  // Chart Styling based on theme
  const chartAxisColor = isLight ? "#64748b" : "#94a3b8";
  const chartGridColor = isLight ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.1)";
  const tooltipStyle = { 
    backgroundColor: isLight ? 'rgba(255, 255, 255, 0.95)' : 'rgba(15, 23, 42, 0.95)', 
    border: isLight ? '1px solid #cbd5e1' : '1px solid rgba(255,255,255,0.1)', 
    borderRadius: '12px', 
    color: isLight ? '#1e293b' : '#f8fafc',
    direction: 'rtl' as const,
    textAlign: 'right' as const,
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
  };

  return (
    <div className="space-y-6 pb-10">
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Category Chart */}
        <div className="glass-panel p-6 rounded-2xl h-96 flex flex-col relative overflow-hidden">
          {/* Blob */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-500/20 dark:bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-6 text-center relative z-10">هزینه به تفکیک کالا/خدمات</h3>
          <div className="flex-1 min-h-0 relative z-10" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryChartData}
                  cx="50%"
                  cy="50%"
                  label={renderCustomizedLabel}
                  labelLine={{ stroke: isLight ? '#cbd5e1' : '#64748b', strokeWidth: 1 }}
                  outerRadius={75}
                  fill="#8884d8"
                  dataKey="value"
                  stroke="none"
                  paddingAngle={2}
                >
                  {categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => value.toLocaleString()} 
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: isLight ? '#334155' : '#e2e8f0' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Expenses Chart */}
        <div className="glass-panel p-6 rounded-2xl h-96 flex flex-col relative overflow-hidden">
          {/* Blob */}
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-red-500/20 dark:bg-red-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-6 text-center relative z-10">روند هزینه‌ها در ماه‌های گذشته</h3>
          <div className="flex-1 min-h-0 relative z-10" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyChartData}
                margin={{ top: 20, right: 10, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGridColor} />
                <XAxis dataKey="name" stroke={chartAxisColor} tick={{ fill: chartAxisColor }} />
                <YAxis 
                  stroke={chartAxisColor} 
                  tick={{ fill: chartAxisColor }} 
                  tickFormatter={(value) => value.toLocaleString()} 
                  width={90}
                />
                <Tooltip 
                  formatter={(value: number) => value.toLocaleString()} 
                  cursor={{fill: isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)'}} 
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: '#ef4444' }}
                />
                <Bar dataKey="value" name="مبلغ (ریال)" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Deposits Chart (New) */}
        <div className="glass-panel p-6 rounded-2xl h-96 flex flex-col lg:col-span-2 relative overflow-hidden">
          {/* Blob */}
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-64 bg-emerald-500/20 dark:bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-6 text-center relative z-10">روند واریزی‌ها در ماه‌های گذشته</h3>
          <div className="flex-1 min-h-0 relative z-10" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyDepositData}
                margin={{ top: 20, right: 10, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGridColor} />
                <XAxis dataKey="name" stroke={chartAxisColor} tick={{ fill: chartAxisColor }} />
                <YAxis 
                  stroke={chartAxisColor} 
                  tick={{ fill: chartAxisColor }} 
                  tickFormatter={(value) => value.toLocaleString()} 
                  width={90}
                />
                <Tooltip 
                  formatter={(value: number) => value.toLocaleString()} 
                  cursor={{fill: isLight ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)'}} 
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: '#10b981' }}
                />
                <Bar dataKey="value" name="مبلغ (ریال)" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        
      </div>
    </div>
  );
};

export default Analysis;
