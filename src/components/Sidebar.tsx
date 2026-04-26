'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutGrid, Store, CheckSquare, MessageSquare,
  BarChart2, Bot, Bell, Star, ChevronLeft, ChevronRight,
} from 'lucide-react'
import { useAppStore } from '@/lib/StoreContext'

const navItems = [
  { href: '/',               icon: LayoutGrid,   label: 'モニタリング' },
  { href: '/stores',         icon: Store,         label: '店舗管理'     },
  { href: '/tasks',          icon: CheckSquare,   label: 'タスク管理'   },
  { href: '/line-campaigns', icon: MessageSquare, label: 'LINE施策'     },
  { href: '/google-reviews', icon: Star,          label: 'Google連携'   },
  { href: '/dashboard',      icon: BarChart2,     label: 'ダッシュボード'},
  { href: '/ai-analysis',    icon: Bot,           label: 'AI分析'       },
]

interface Props {
  open: boolean
  onToggle: () => void
}

export default function Sidebar({ open, onToggle }: Props) {
  const pathname = usePathname()
  const { overdueTasks, todayTasks } = useAppStore()
  const alertCount = overdueTasks.length + todayTasks.length

  return (
    <aside
      className={`${
        open ? 'w-64' : 'w-14'
      } bg-slate-900 text-white flex flex-col h-screen fixed left-0 top-0 z-20 transition-all duration-300 overflow-hidden`}
    >
      {/* Header */}
      <div
        className={`flex items-center border-b border-slate-700 shrink-0 ${
          open ? 'px-5 py-4 justify-between' : 'px-0 py-4 justify-center'
        }`}
      >
        {open && (
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-white truncate">WiLConsulting</h1>
            <p className="text-slate-400 text-xs mt-0.5">社内業務ツール</p>
          </div>
        )}
        <button
          onClick={onToggle}
          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors shrink-0"
          title={open ? 'メニューを閉じる' : 'メニューを開く'}
        >
          {open ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>
      </div>

      {/* Alert banner (open only) */}
      {open && alertCount > 0 && (
        <Link href="/tasks" className="mx-3 mt-3 shrink-0 block">
          <div className="bg-red-900/40 border border-red-700/50 rounded-lg px-3 py-2 text-xs text-red-300">
            {overdueTasks.length > 0 && <div>期限切れ: {overdueTasks.length}件</div>}
            {todayTasks.length > 0  && <div>本日期限: {todayTasks.length}件</div>}
          </div>
        </Link>
      )}

      {/* Nav */}
      <nav className={`flex-1 overflow-y-auto mt-2 ${open ? 'px-3 space-y-0.5' : 'px-2 space-y-1'}`}>
        {navItems.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href || (href !== '/' && pathname.startsWith(href))
          const isTask   = href === '/tasks'
          return (
            <Link
              key={href}
              href={href}
              title={!open ? label : undefined}
              className={`flex items-center rounded-lg transition-colors relative ${
                open ? 'gap-3 px-3 py-2.5 text-sm' : 'justify-center p-3'
              } ${
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={18} className="shrink-0" />
              {open && <span className="truncate">{label}</span>}

              {/* badge */}
              {isTask && overdueTasks.length > 0 && (
                <span
                  className={`bg-red-500 text-white text-xs rounded-full font-bold flex items-center justify-center ${
                    open
                      ? 'ml-auto w-5 h-5'
                      : 'absolute -top-1 -right-1 w-4 h-4 text-[10px]'
                  }`}
                >
                  {overdueTasks.length > 9 ? '9+' : overdueTasks.length}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      {open && (
        <div className="px-5 py-4 border-t border-slate-700 shrink-0">
          <p className="text-slate-500 text-xs">WiLLDesign株式会社</p>
          <p className="text-slate-600 text-xs mt-0.5">カスタマーサクセス部門</p>
        </div>
      )}
    </aside>
  )
}
