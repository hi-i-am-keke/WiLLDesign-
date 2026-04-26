'use client'
import { useState } from 'react'
import Link from 'next/link'
import { AlertTriangle, CheckCircle, Clock, ChevronRight } from 'lucide-react'
import { useAppStore } from '@/lib/StoreContext'
import type { TaskStatus, TaskPriority } from '@/lib/types'

type FilterStatus = 'all' | TaskStatus | 'today'
type FilterPriority = 'all' | TaskPriority

const TASK_STATUS_CFG: Record<string, { label: string; color: string; bg: string }> = {
  pending:     { label: '未着手',   color: 'text-slate-600',   bg: 'bg-slate-100'  },
  in_progress: { label: '進行中',   color: 'text-blue-700',    bg: 'bg-blue-50'    },
  completed:   { label: '完了',     color: 'text-emerald-700', bg: 'bg-emerald-50' },
  overdue:     { label: '期限切れ', color: 'text-red-700',     bg: 'bg-red-50'     },
}

const PRIORITY_CFG: Record<TaskPriority, { label: string; color: string }> = {
  high:   { label: '高', color: 'text-red-500' },
  medium: { label: '中', color: 'text-amber-500' },
  low:    { label: '低', color: 'text-slate-400' },
}

export default function TasksPage() {
  const { stores, tasks, updateTask } = useAppStore()
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all')
  const [priorityFilter, setPriorityFilter] = useState<FilterPriority>('all')
  const [storeFilter, setStoreFilter] = useState('all')

  const today = new Date().toISOString().split('T')[0]

  const enriched = tasks.map(t => ({
    ...t,
    effectiveStatus: (t.status !== 'completed' && t.dueDate < today ? 'overdue' : t.status) as TaskStatus,
    storeName: stores.find(s => s.id === t.storeId)?.name ?? '—',
  }))

  const filtered = enriched.filter(t => {
    if (storeFilter !== 'all' && t.storeId !== storeFilter) return false
    if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false
    if (statusFilter === 'today')     return t.effectiveStatus !== 'completed' && t.dueDate === today
    if (statusFilter === 'overdue')   return t.effectiveStatus === 'overdue'
    if (statusFilter !== 'all')       return t.effectiveStatus === statusFilter
    return true
  }).sort((a, b) => a.dueDate.localeCompare(b.dueDate))

  const counts = {
    all:         enriched.length,
    today:       enriched.filter(t => t.effectiveStatus !== 'completed' && t.dueDate === today).length,
    overdue:     enriched.filter(t => t.effectiveStatus === 'overdue').length,
    pending:     enriched.filter(t => t.effectiveStatus === 'pending').length,
    in_progress: enriched.filter(t => t.effectiveStatus === 'in_progress').length,
    completed:   enriched.filter(t => t.effectiveStatus === 'completed').length,
  }

  const cycleStatus = (taskId: string, current: TaskStatus) => {
    const cycle: Record<TaskStatus, TaskStatus> = {
      pending: 'in_progress', in_progress: 'completed',
      completed: 'pending', overdue: 'in_progress',
    }
    updateTask(taskId, {
      status: cycle[current],
      completedAt: cycle[current] === 'completed' ? new Date().toISOString() : undefined,
    })
  }

  const filterButtons: { key: FilterStatus; label: string; count: number; alert?: boolean }[] = [
    { key: 'all',         label: 'すべて',     count: counts.all },
    { key: 'today',       label: '本日期限',   count: counts.today,       alert: counts.today > 0 },
    { key: 'overdue',     label: '期限切れ',   count: counts.overdue,     alert: counts.overdue > 0 },
    { key: 'in_progress', label: '進行中',     count: counts.in_progress },
    { key: 'pending',     label: '未着手',     count: counts.pending },
    { key: 'completed',   label: '完了',       count: counts.completed },
  ]

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-full">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">タスク管理</h1>
        <p className="text-slate-500 text-sm mt-1">全店舗のタスクを一覧で確認・管理できます</p>
      </div>

      {/* Alert bar */}
      {(counts.overdue > 0 || counts.today > 0) && (
        <div className="mb-5 flex gap-3">
          {counts.overdue > 0 && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-lg text-sm">
              <AlertTriangle size={14} />
              <span className="font-medium">期限切れのタスクが{counts.overdue}件あります</span>
            </div>
          )}
          {counts.today > 0 && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2.5 rounded-lg text-sm">
              <Clock size={14} />
              <span className="font-medium">本日期限のタスクが{counts.today}件あります</span>
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        {filterButtons.map(f => (
          <button
            key={f.key}
            onClick={() => setStatusFilter(f.key)}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
              statusFilter === f.key
                ? 'bg-indigo-600 text-white'
                : f.alert
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {f.alert && <AlertTriangle size={12} />}
            {f.label}
            <span className="text-xs opacity-70">({f.count})</span>
          </button>
        ))}
      </div>

      {/* Sub-filters */}
      <div className="flex gap-3 mb-5">
        <select
          className="border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={storeFilter}
          onChange={e => setStoreFilter(e.target.value)}
        >
          <option value="all">すべての店舗</option>
          {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select
          className="border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-600 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          value={priorityFilter}
          onChange={e => setPriorityFilter(e.target.value as FilterPriority)}
        >
          <option value="all">すべての優先度</option>
          <option value="high">優先度: 高</option>
          <option value="medium">優先度: 中</option>
          <option value="low">優先度: 低</option>
        </select>
      </div>

      {/* Task List */}
      <div className="space-y-2">
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-400 bg-white rounded-xl border border-slate-100">
            該当するタスクがありません
          </div>
        )}
        {filtered.map(task => {
          const tcfg = TASK_STATUS_CFG[task.effectiveStatus]
          const pcfg = PRIORITY_CFG[task.priority]
          const isToday   = task.effectiveStatus !== 'completed' && task.dueDate === today
          const isOverdue = task.effectiveStatus === 'overdue'

          return (
            <div key={task.id} className={`bg-white rounded-xl border shadow-sm p-4 flex items-start gap-4 ${isOverdue ? 'border-red-200' : isToday ? 'border-amber-200' : 'border-slate-100'}`}>
              <button onClick={() => cycleStatus(task.id, task.effectiveStatus)} className={`mt-0.5 flex-shrink-0 flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${tcfg.bg} ${tcfg.color}`}>
                {task.effectiveStatus === 'completed' ? <CheckCircle size={12} /> : task.effectiveStatus === 'overdue' ? <AlertTriangle size={12} /> : <Clock size={12} />}
                {tcfg.label}
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={`text-sm font-medium ${task.effectiveStatus === 'completed' ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                    {task.title}
                  </p>
                  <span className={`text-xs font-bold shrink-0 ${pcfg.color}`}>{pcfg.label}</span>
                </div>
                {task.description && <p className="text-xs text-slate-400 mt-0.5">{task.description}</p>}
                <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-400 flex-wrap">
                  <span className={isOverdue ? 'text-red-500 font-medium' : isToday ? 'text-amber-500 font-medium' : ''}>
                    期限: {task.dueDate}{isToday ? ' （本日）' : isOverdue ? ' （期限切れ）' : ''}
                  </span>
                  <span>{task.assignedTo}</span>
                </div>
              </div>
              <Link href={`/stores/${task.storeId}`} className="flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-700 shrink-0 mt-0.5">
                {task.storeName} <ChevronRight size={12} />
              </Link>
            </div>
          )
        })}
      </div>
    </div>
  )
}
