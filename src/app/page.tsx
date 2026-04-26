'use client'
import { useState } from 'react'
import Link from 'next/link'
import { AlertTriangle, CheckCircle, Users, Plus, Trash2, X, Folder, FolderOpen } from 'lucide-react'
import { useAppStore } from '@/lib/StoreContext'
import { STATUS_CONFIG, ALL_STATUS_OPTIONS, SUBSIDY_STATUSES, NORMAL_STATUSES } from '@/lib/constants'
import type { StoreStatus } from '@/lib/types'

const CUISINE_EMOJI: Record<string, string> = {
  '中華料理': '🥡', '韓国料理': '🍖', 'ベトナム料理': '🍜',
  'タイ料理': '🌶️', '台湾料理': '🧋', '日本料理': '🍱',
  'インド料理': '🍛', 'その他': '🍽️',
}

const SUBSIDY_PIPELINE: StoreStatus[] = [
  'doc_prep', 'gbiz_id', 'applying', 'awaiting_payment', 'installing', 'subsidy_active'
]

const EMOJI_OPTIONS = ['📁', '🏪', '⭐', '🔥', '📌', '💼', '🎯', '🌟', '✅', '🏆']

export default function MonitoringPage() {
  const { stores, tasks, folders, addFolder, deleteFolder, ready } = useAppStore()
  const [activeFolderId, setActiveFolderId] = useState('f_all')
  const [statusFilter, setStatusFilter] = useState<StoreStatus | 'all'>('all')
  const [showNewFolder, setShowNewFolder] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [newFolderEmoji, setNewFolderEmoji] = useState('📁')
  const [newFolderStatuses, setNewFolderStatuses] = useState<StoreStatus[]>([])

  if (!ready) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-slate-400">読み込み中...</div>
    </div>
  )

  const today = new Date().toISOString().split('T')[0]
  const activeFolder = folders.find(f => f.id === activeFolderId)

  const folderFilteredStores = stores.filter(store => {
    if (!activeFolder) return true
    if (activeFolder.id === 'f_all') return true
    if (activeFolder.filterStatuses) return activeFolder.filterStatuses.includes(store.status)
    if (activeFolder.storeIds) return activeFolder.storeIds.includes(store.id)
    return true
  })

  const displayStores = statusFilter === 'all'
    ? folderFilteredStores
    : folderFilteredStores.filter(s => s.status === statusFilter)

  const subsidyStores = folderFilteredStores.filter(s => SUBSIDY_STATUSES.includes(s.status))

  const summary = {
    total:      stores.length,
    active:     stores.filter(s => s.status === 'active').length,
    onboarding: stores.filter(s => s.status === 'onboarding').length,
    at_risk:    stores.filter(s => s.status === 'at_risk').length,
    subsidy:    stores.filter(s => SUBSIDY_STATUSES.includes(s.status)).length,
  }

  const getFolderCount = (folder: typeof folders[0]) => {
    if (folder.id === 'f_all') return stores.length
    if (folder.filterStatuses) return stores.filter(s => folder.filterStatuses!.includes(s.status)).length
    if (folder.storeIds) return folder.storeIds.length
    return 0
  }

  const toggleStatus = (s: StoreStatus) => {
    setNewFolderStatuses(prev =>
      prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]
    )
  }

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return
    addFolder({ name: newFolderName, emoji: newFolderEmoji, type: 'custom', filterStatuses: newFolderStatuses })
    setNewFolderName('')
    setNewFolderEmoji('📁')
    setNewFolderStatuses([])
    setShowNewFolder(false)
  }

  const previewCount = newFolderStatuses.length === 0
    ? stores.length
    : stores.filter(s => newFolderStatuses.includes(s.status)).length

  const showPipeline = activeFolder?.id === 'f_subsidy' ||
    (activeFolder?.filterStatuses?.length ? activeFolder.filterStatuses.every(s => SUBSIDY_STATUSES.includes(s)) : false)

  return (
    <div className="flex min-h-full">
      {/* ── Left folder tree ── */}
      <aside className="w-52 shrink-0 border-r border-slate-200 bg-white sticky top-0 h-screen overflow-y-auto flex flex-col">
        <div className="px-4 pt-5 pb-3 border-b border-slate-100">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">フォルダ</h2>
        </div>

        <nav className="flex-1 py-2 px-2 space-y-0.5 overflow-y-auto">
          {folders.map(folder => {
            const isActive = activeFolderId === folder.id
            const count = getFolderCount(folder)
            return (
              <div key={folder.id} className="group flex items-center">
                <button
                  onClick={() => { setActiveFolderId(folder.id); setStatusFilter('all') }}
                  className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors text-left min-w-0 ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 font-medium'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-base shrink-0">{folder.emoji}</span>
                  <span className="truncate flex-1">{folder.name}</span>
                  <span className={`text-xs shrink-0 ${isActive ? 'text-indigo-500' : 'text-slate-400'}`}>
                    {count}
                  </span>
                </button>
                {folder.type === 'custom' && (
                  <button
                    onClick={() => deleteFolder(folder.id)}
                    className="shrink-0 p-1.5 text-slate-300 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 rounded"
                    title="フォルダを削除"
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            )
          })}
        </nav>

        <div className="px-2 py-3 border-t border-slate-100">
          <button
            onClick={() => setShowNewFolder(true)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-400 border border-dashed border-slate-300 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
          >
            <Plus size={14} />
            <span>フォルダを追加</span>
          </button>
        </div>
      </aside>

      {/* ── Right content ── */}
      <div className="flex-1 min-w-0 p-6">
        {/* Header */}
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-slate-900">
            {activeFolder ? `${activeFolder.emoji} ${activeFolder.name}` : 'モニタリング'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {new Date().toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })} 現在
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          {[
            { label: '総店舗数',         value: summary.total,      color: 'text-slate-900',   border: 'border-slate-100' },
            { label: '契約中',           value: summary.active,     color: 'text-emerald-600', border: 'border-emerald-100' },
            { label: 'オンボーディング', value: summary.onboarding, color: 'text-indigo-600',  border: 'border-indigo-100' },
            { label: '要注意',           value: summary.at_risk,    color: 'text-amber-600',   border: 'border-amber-100' },
            { label: '補助金案件',       value: summary.subsidy,    color: 'text-purple-600',  border: 'border-purple-100' },
          ].map(({ label, value, color, border }) => (
            <div key={label} className={`bg-white rounded-xl p-4 shadow-sm border ${border}`}>
              <div className={`text-2xl font-bold ${color}`}>{value}</div>
              <div className="text-xs text-slate-500 mt-0.5">{label}</div>
            </div>
          ))}
        </div>

        {/* 補助金パイプライン */}
        {showPipeline && subsidyStores.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-bold text-slate-700 mb-3">📋 補助金案件パイプライン</h2>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
              {SUBSIDY_PIPELINE.map(status => {
                const cfg = STATUS_CONFIG[status]
                const count = stores.filter(s => s.status === status).length
                return (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(statusFilter === status ? 'all' : status)}
                    className={`rounded-xl p-3 text-center border transition-colors ${
                      statusFilter === status
                        ? `${cfg.bg} ${cfg.color} border-current shadow-sm`
                        : 'bg-white border-slate-100 text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-2xl font-bold">{count}</div>
                    <div className="text-xs mt-0.5 leading-tight">{cfg.label}</div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Status Filter（通常フォルダ） */}
        {!showPipeline && (
          <div className="flex flex-wrap gap-2 mb-5">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                statusFilter === 'all' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              すべて<span className="ml-1.5 text-xs opacity-70">({folderFilteredStores.length})</span>
            </button>
            {(['active', 'onboarding', 'at_risk', 'churned'] as StoreStatus[]).map(s => {
              const cfg = STATUS_CONFIG[s]
              const count = folderFilteredStores.filter(st => st.status === s).length
              return (
                <button
                  key={s}
                  onClick={() => setStatusFilter(statusFilter === s ? 'all' : s)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    statusFilter === s ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {cfg.label}<span className="ml-1.5 text-xs opacity-70">({count})</span>
                </button>
              )
            })}
          </div>
        )}

        {/* Store Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayStores.map(store => {
            const storeTasks = tasks.filter(t => t.storeId === store.id)
            const overdue    = storeTasks.filter(t => t.status !== 'completed' && t.dueDate < today)
            const completed  = storeTasks.filter(t => t.status === 'completed')
            const total      = storeTasks.length
            const progress   = total > 0 ? Math.round((completed.length / total) * 100) : 0
            const cfg        = STATUS_CONFIG[store.status]
            const emoji      = CUISINE_EMOJI[store.cuisine] ?? '🍽️'
            const isSubsidy  = SUBSIDY_STATUSES.includes(store.status)

            return (
              <Link key={store.id} href={`/stores/${store.id}`}>
                <div className={`bg-white rounded-xl shadow-sm border border-slate-100 border-l-4 ${cfg.border} p-5 hover:shadow-md transition-all cursor-pointer h-full flex flex-col ${isSubsidy ? 'ring-1 ring-purple-100' : ''}`}>
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="text-4xl leading-none">{emoji}</div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-base leading-tight">{store.name}</h3>
                        <p className="text-slate-500 text-xs mt-0.5">{store.ownerName}（{store.ownerNationality}）</p>
                      </div>
                    </div>
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 ${cfg.bg} ${cfg.color}`}>
                      {cfg.label}
                    </span>
                  </div>

                  <div className="flex-1 space-y-3">
                    {total > 0 && (
                      <div>
                        <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                          <span>タスク完了率</span>
                          <span className="font-medium">{completed.length}/{total}件 ({progress}%)</span>
                        </div>
                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${progress === 100 ? 'bg-emerald-500' : 'bg-indigo-500'}`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1">
                      {overdue.length > 0 ? (
                        <div className="flex items-center gap-1.5 text-red-600 bg-red-50 px-2.5 py-1 rounded-full">
                          <AlertTriangle size={12} />
                          <span className="text-xs font-medium">期限切れ {overdue.length}件</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                          <CheckCircle size={12} className="text-emerald-500" />
                          <span>{total === 0 ? 'タスクなし' : '期限内'}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1 text-slate-400 text-xs">
                        <Users size={12} />
                        <span>{store.assignedStaff}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}

          {displayStores.length === 0 && (
            <div className="col-span-3 text-center py-16 text-slate-400">
              該当する店舗がありません
            </div>
          )}
        </div>
      </div>

      {/* ── New Folder Modal ── */}
      {showNewFolder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowNewFolder(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md mx-4 p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-bold text-slate-900">新しいフォルダを作成</h3>
              <button onClick={() => setShowNewFolder(false)} className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg">
                <X size={18} />
              </button>
            </div>

            {/* 絵文字 & 名前 */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">絵文字を選択</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {EMOJI_OPTIONS.map(e => (
                  <button
                    key={e}
                    onClick={() => setNewFolderEmoji(e)}
                    className={`w-9 h-9 text-xl rounded-lg border transition-colors ${
                      newFolderEmoji === e ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    {e}
                  </button>
                ))}
              </div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">フォルダ名 <span className="text-red-500">*</span></label>
              <input
                autoFocus
                className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="例: 田中担当、東京エリア..."
                value={newFolderName}
                onChange={e => setNewFolderName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleCreateFolder()}
              />
            </div>

            {/* ステータスフィルター */}
            <div className="mb-5">
              <label className="block text-sm font-medium text-slate-700 mb-1">ステータスで絞り込み</label>
              <p className="text-xs text-slate-400 mb-2">未選択の場合はすべての店舗が対象</p>
              <div className="flex flex-wrap gap-1.5">
                {ALL_STATUS_OPTIONS.map(opt => {
                  const cfg = STATUS_CONFIG[opt.value]
                  const selected = newFolderStatuses.includes(opt.value)
                  return (
                    <button
                      key={opt.value}
                      onClick={() => toggleStatus(opt.value)}
                      className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors border ${
                        selected ? `${cfg.bg} ${cfg.color} border-current` : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* プレビュー */}
            <div className="mb-5 px-3 py-2.5 bg-slate-50 rounded-lg text-sm text-slate-600 flex items-center justify-between">
              <span>対象店舗数</span>
              <span className="font-bold text-indigo-600">{previewCount}件</span>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleCreateFolder}
                disabled={!newFolderName.trim()}
                className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                作成する
              </button>
              <button
                onClick={() => setShowNewFolder(false)}
                className="px-4 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-50 transition-colors"
              >
                キャンセル
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
