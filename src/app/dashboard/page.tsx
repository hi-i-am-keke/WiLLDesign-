'use client'
import { useState } from 'react'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { useAppStore } from '@/lib/StoreContext'

const STATUS_LABELS: Record<string, string> = {
  active: '契約中', onboarding: 'オンボーディング', at_risk: '要注意', churned: '解約'
}
const STATUS_COLORS: Record<string, string> = {
  active: '#10B981', onboarding: '#6366F1', at_risk: '#F59E0B', churned: '#EF4444'
}
const PIE_COLORS = ['#10B981', '#6366F1', '#F59E0B', '#EF4444']

const MONTHS = ['11月', '12月', '1月', '2月', '3月', '4月']

function genRevenue(base: number) {
  return MONTHS.map((month, i) => {
    const factors = [0.85, 1.1, 0.78, 0.92, 0.96, 1.0]
    return { month, revenue: Math.round(base * factors[i] / 10000) }
  })
}

export default function DashboardPage() {
  const { stores, tasks, campaigns } = useAppStore()
  const [selectedStore, setSelectedStore] = useState('all')

  const today = new Date().toISOString().split('T')[0]

  // Store status distribution
  const statusData = Object.entries(STATUS_LABELS).map(([key, label]) => ({
    name: label,
    value: stores.filter(s => s.status === key).length,
  })).filter(d => d.value > 0)

  // Monthly revenue (aggregate or per-store)
  const targetStores = selectedStore === 'all' ? stores : stores.filter(s => s.id === selectedStore)
  const revenueData = MONTHS.map((month, i) => {
    const factors = [0.85, 1.1, 0.78, 0.92, 0.96, 1.0]
    const total = targetStores.reduce((sum, s) => sum + s.monthlyRevenue * factors[i], 0)
    return { month, revenue: Math.round(total / 10000) }
  })

  // Task completion by store
  const taskData = stores.map(s => {
    const storeTasks = tasks.filter(t => t.storeId === s.id)
    const completed  = storeTasks.filter(t => t.status === 'completed').length
    const overdue    = storeTasks.filter(t => t.status !== 'completed' && t.dueDate < today).length
    const remaining  = storeTasks.length - completed - overdue
    return { name: s.name.length > 6 ? s.name.slice(0, 6) + '…' : s.name, completed, overdue, remaining }
  })

  // LINE campaign performance
  const campaignData = stores.map(s => {
    const sc = campaigns.filter(c => c.storeId === s.id)
    const delivery = sc.reduce((a, c) => a + c.deliveryCount, 0)
    const usage    = sc.reduce((a, c) => a + c.couponUsageCount, 0)
    const rate     = delivery > 0 ? parseFloat(((usage / delivery) * 100).toFixed(1)) : 0
    return {
      name: s.name.length > 6 ? s.name.slice(0, 6) + '…' : s.name,
      配信数: delivery,
      クーポン利用数: usage,
      利用率: rate,
    }
  }).filter(d => d.配信数 > 0)

  // Revenue by store (selected store)
  const storeRevenueData = selectedStore !== 'all'
    ? genRevenue(stores.find(s => s.id === selectedStore)?.monthlyRevenue ?? 0)
    : null

  const fmt = (v: number) => `¥${v.toLocaleString()}万`

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">ダッシュボード</h1>
          <p className="text-slate-500 text-sm mt-1">店舗の経営状況とタスク進捗を可視化します</p>
        </div>
        <select
          className="border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={selectedStore}
          onChange={e => setSelectedStore(e.target.value)}
        >
          <option value="all">全店舗</option>
          {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: '総店舗数', value: stores.length, unit: '店舗', color: 'text-slate-900' },
          {
            label: '総タスク完了率',
            value: tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100) : 0,
            unit: '%', color: 'text-emerald-600'
          },
          {
            label: '期限切れタスク',
            value: tasks.filter(t => t.status !== 'completed' && t.dueDate < today).length,
            unit: '件', color: 'text-red-600'
          },
          {
            label: '平均クーポン利用率',
            value: campaigns.length > 0
              ? ((campaigns.reduce((a, c) => a + c.couponUsageCount, 0) / campaigns.reduce((a, c) => a + c.deliveryCount, 0)) * 100).toFixed(1)
              : 0,
            unit: '%', color: 'text-indigo-600'
          },
        ].map(({ label, value, unit, color }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
            <div className={`text-3xl font-bold ${color}`}>{value}<span className="text-base ml-0.5">{unit}</span></div>
            <div className="text-sm text-slate-500 mt-1">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
          <h3 className="font-bold text-slate-900 mb-4">月商推移（万円）</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} tickFormatter={v => `${v}万`} />
              <Tooltip formatter={(v: number) => [`¥${v}万`, '月商']} />
              <Line type="monotone" dataKey="revenue" stroke="#6366F1" strokeWidth={2.5} dot={{ fill: '#6366F1', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Store Status Pie */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
          <h3 className="font-bold text-slate-900 mb-4">店舗ステータス分布</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" outerRadius={85} dataKey="value" label={({ name, value }) => `${name}: ${value}`} labelLine={true}>
                {statusData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Task Completion */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
          <h3 className="font-bold text-slate-900 mb-4">店舗別タスク進捗</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={taskData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} width={60} />
              <Tooltip />
              <Legend />
              <Bar dataKey="completed" name="完了" stackId="a" fill="#10B981" radius={[0, 0, 0, 0]} />
              <Bar dataKey="remaining" name="未完了" stackId="a" fill="#E2E8F0" />
              <Bar dataKey="overdue"   name="期限切れ" stackId="a" fill="#EF4444" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* LINE Campaign Performance */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
          <h3 className="font-bold text-slate-900 mb-4">LINE施策 配信・利用実績</h3>
          {campaignData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={campaignData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="配信数" fill="#E0E7FF" radius={[4, 4, 0, 0]} />
                <Bar dataKey="クーポン利用数" fill="#6366F1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-48 text-slate-400 text-sm">
              LINE施策データがありません
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
