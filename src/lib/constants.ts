import type { StoreStatus } from './types'

export const SUBSIDY_STATUSES: StoreStatus[] = [
  'doc_prep', 'gbiz_id', 'applying', 'awaiting_payment', 'installing', 'subsidy_active'
]

export const NORMAL_STATUSES: StoreStatus[] = [
  'onboarding', 'active', 'at_risk', 'churned'
]

export const STATUS_CONFIG: Record<StoreStatus, {
  label: string
  color: string
  bg: string
  border: string
  group: 'normal' | 'subsidy'
}> = {
  // 通常CRMステータス
  active:          { label: '契約中',           color: 'text-emerald-700', bg: 'bg-emerald-50',  border: 'border-l-emerald-500',  group: 'normal'  },
  onboarding:      { label: 'オンボーディング', color: 'text-indigo-700',  bg: 'bg-indigo-50',   border: 'border-l-indigo-500',   group: 'normal'  },
  at_risk:         { label: '要注意',           color: 'text-amber-700',   bg: 'bg-amber-50',    border: 'border-l-amber-500',    group: 'normal'  },
  churned:         { label: '解約',             color: 'text-red-700',     bg: 'bg-red-50',      border: 'border-l-red-500',      group: 'normal'  },
  // 補助金営業フェーズ
  doc_prep:        { label: '書類準備中',       color: 'text-pink-700',    bg: 'bg-pink-50',     border: 'border-l-pink-500',     group: 'subsidy' },
  gbiz_id:         { label: 'gBIzID作成',      color: 'text-purple-700',  bg: 'bg-purple-50',   border: 'border-l-purple-500',   group: 'subsidy' },
  applying:        { label: '申請中',           color: 'text-blue-700',    bg: 'bg-blue-50',     border: 'border-l-blue-500',     group: 'subsidy' },
  awaiting_payment:{ label: '入金待ち',         color: 'text-sky-700',     bg: 'bg-sky-50',      border: 'border-l-sky-500',      group: 'subsidy' },
  installing:      { label: 'レジ導入中',       color: 'text-teal-700',    bg: 'bg-teal-50',     border: 'border-l-teal-500',     group: 'subsidy' },
  subsidy_active:  { label: '補助事業実施中',   color: 'text-lime-700',    bg: 'bg-lime-50',     border: 'border-l-lime-500',     group: 'subsidy' },
}

export const ALL_STATUS_OPTIONS: { value: StoreStatus; label: string }[] = [
  { value: 'onboarding',       label: 'オンボーディング' },
  { value: 'active',           label: '契約中' },
  { value: 'at_risk',          label: '要注意' },
  { value: 'churned',          label: '解約' },
  { value: 'doc_prep',         label: '書類準備中' },
  { value: 'gbiz_id',          label: 'gBIzID作成' },
  { value: 'applying',         label: '申請中' },
  { value: 'awaiting_payment', label: '入金待ち' },
  { value: 'installing',       label: 'レジ導入中' },
  { value: 'subsidy_active',   label: '補助事業実施中' },
]
