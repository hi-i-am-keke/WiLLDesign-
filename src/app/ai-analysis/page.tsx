'use client'
import { useState } from 'react'
import { Bot, Sparkles, TrendingUp, Users, Target, BookOpen } from 'lucide-react'
import { useAppStore } from '@/lib/StoreContext'

const MOCK_ANALYSIS = `## 経営改善レポート - WiLConsulting分析

### 主要インサイト

**1. 高パフォーマンス店舗のパターン**
バンコクスパイスおよび龍華飯店において、LINE施策のクーポン利用率が業界平均（約8〜10%）を大幅に上回る15〜26%を記録しています。これらの店舗の共通点として、以下が挙げられます：
- 月次ミーティングを定期的に実施し、施策のPDCAを徹底
- ターゲットセグメントを意識した配信設計
- メニュー改定・イベントとLINE施策を連動させた展開

**2. 要注意店舗への対応優先事項**
ベトナムの風は売上が3ヶ月連続で減少しており、早急な介入が必要です。類似事例から見ると、以下の施策が有効です：
- 多言語対応コンサルティング（ベトナム語サポート）の導入
- 小規模クーポン施策から始めるLINE活性化
- 周辺競合店との差別化ポイントの明確化

**3. オンボーディング効率化**
現在のオンボーディングタスクの完了率データを分析すると、「GBP初期設定」と「LINE公式アカウント開設」が特にボトルネックとなっています。テンプレートに動画マニュアルのリンクを追加することで、完了率が向上すると予測されます。

---

### 推奨アクション（今週）

1. **ベトナムの風**への緊急面談を設定（優先度: 最高）
2. **ソウルキッチン**のPOS操作研修を今週中に完了させる
3. **バンコクスパイス**の成功事例をもとに、他店舗へLINE施策の横展開を検討

---

### コンサルスキル向上のポイント

LINE施策の効果を最大化するために以下のスキルが有効です：
- データ解析力（配信タイミング・セグメント設計）
- 多文化コミュニケーション能力
- 外食産業トレンドの知識（デリバリー・テイクアウト市場動向）`

type AnalysisType = '全店舗サマリー' | '要注意店舗アラート' | '施策効果分析' | 'コンサルマニュアル生成'

const ANALYSIS_TYPES: { type: AnalysisType; icon: React.ReactNode; desc: string }[] = [
  { type: '全店舗サマリー',      icon: <Users size={18} />,   desc: '全店舗の状況を総合的に分析します' },
  { type: '要注意店舗アラート', icon: <Target size={18} />,  desc: 'リスクの高い店舗を特定し対応策を提案します' },
  { type: '施策効果分析',       icon: <TrendingUp size={18} />, desc: 'LINE施策・GBP施策の効果を分析します' },
  { type: 'コンサルマニュアル生成', icon: <BookOpen size={18} />, desc: '蓄積データから業務マニュアルを生成します' },
]

export default function AIAnalysisPage() {
  const { stores, tasks, campaigns } = useAppStore()
  const [selected, setSelected] = useState<AnalysisType>('全店舗サマリー')
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)

  const today = new Date().toISOString().split('T')[0]

  const handleAnalyze = async () => {
    setLoading(true)
    setResult('')
    // Simulate AI response (replace with real Claude API call)
    await new Promise(r => setTimeout(r, 1800))
    setResult(MOCK_ANALYSIS)
    setLoading(false)
  }

  const statsForPrompt = {
    totalStores: stores.length,
    activeStores: stores.filter(s => s.status === 'active').length,
    atRiskStores: stores.filter(s => s.status === 'at_risk').length,
    overdueTasks: tasks.filter(t => t.status !== 'completed' && t.dueDate < today).length,
    totalCampaigns: campaigns.length,
    avgCouponRate: campaigns.length > 0
      ? ((campaigns.reduce((a, c) => a + c.couponUsageCount, 0) / campaigns.reduce((a, c) => a + c.deliveryCount, 0)) * 100).toFixed(1)
      : '0.0',
  }

  return (
    <div className="p-8 max-w-7xl mx-auto min-h-full">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">AI分析</h1>
        <p className="text-slate-500 text-sm mt-1">蓄積データをもとにAIがコンサルティング支援情報を生成します</p>
      </div>

      {/* Data Summary */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-6">
        {[
          { label: '総店舗', value: statsForPrompt.totalStores },
          { label: '契約中', value: statsForPrompt.activeStores },
          { label: '要注意', value: statsForPrompt.atRiskStores },
          { label: '期限切れタスク', value: statsForPrompt.overdueTasks },
          { label: 'LINE施策数', value: statsForPrompt.totalCampaigns },
          { label: '平均利用率', value: `${statsForPrompt.avgCouponRate}%` },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-lg border border-slate-100 shadow-sm p-3 text-center">
            <div className="text-lg font-bold text-slate-900">{value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Analysis Type Selector */}
        <div>
          <h3 className="font-bold text-slate-900 mb-3 text-sm">分析タイプを選択</h3>
          <div className="space-y-2">
            {ANALYSIS_TYPES.map(({ type, icon, desc }) => (
              <button
                key={type}
                onClick={() => setSelected(type)}
                className={`w-full text-left p-4 rounded-xl border transition-colors ${
                  selected === type
                    ? 'bg-indigo-50 border-indigo-300 text-indigo-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className={`flex items-center gap-2 font-medium mb-1 ${selected === type ? 'text-indigo-700' : ''}`}>
                  {icon}
                  {type}
                </div>
                <div className="text-xs text-slate-500">{desc}</div>
              </button>
            ))}
          </div>

          <button
            onClick={handleAnalyze}
            disabled={loading}
            className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-sm"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                分析中...
              </>
            ) : (
              <>
                <Sparkles size={16} />
                AI分析を実行
              </>
            )}
          </button>
        </div>

        {/* Result */}
        <div className="xl:col-span-2">
          {loading && (
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-8">
              <div className="flex items-center gap-3 text-indigo-600 mb-4">
                <Bot size={20} />
                <span className="font-medium">AIが分析中です...</span>
              </div>
              <div className="space-y-2">
                {[60, 80, 50, 70, 40].map((w, i) => (
                  <div key={i} className="h-3 bg-slate-100 rounded-full animate-pulse" style={{ width: `${w}%` }} />
                ))}
              </div>
            </div>
          )}

          {result && !loading && (
            <div className="bg-white rounded-xl border border-indigo-100 shadow-sm overflow-hidden">
              <div className="bg-indigo-600 px-6 py-3 flex items-center gap-2">
                <Bot size={18} className="text-white" />
                <span className="text-white font-medium text-sm">AI分析レポート — {selected}</span>
              </div>
              <div className="p-6">
                <div className="prose prose-sm max-w-none text-slate-700 leading-relaxed">
                  {result.split('\n').map((line, i) => {
                    if (line.startsWith('## ')) return <h2 key={i} className="text-lg font-bold text-slate-900 mt-4 mb-2 first:mt-0">{line.slice(3)}</h2>
                    if (line.startsWith('### ')) return <h3 key={i} className="text-base font-bold text-slate-900 mt-4 mb-2">{line.slice(4)}</h3>
                    if (line.startsWith('**')) {
                      const clean = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                      return <p key={i} className="mb-2 text-sm" dangerouslySetInnerHTML={{ __html: clean }} />
                    }
                    if (line.startsWith('- ')) return <li key={i} className="ml-4 text-sm text-slate-600 mb-1">{line.slice(2)}</li>
                    if (line.startsWith('---')) return <hr key={i} className="my-4 border-slate-100" />
                    if (line.trim() === '') return <div key={i} className="h-2" />
                    return <p key={i} className="text-sm text-slate-600 mb-1.5">{line}</p>
                  })}
                </div>
              </div>
            </div>
          )}

          {!result && !loading && (
            <div className="bg-white rounded-xl border border-slate-100 shadow-sm flex flex-col items-center justify-center h-64 text-slate-400">
              <Bot size={48} className="mb-3 text-slate-200" />
              <p className="text-sm">分析タイプを選択して「AI分析を実行」を押してください</p>
              <p className="text-xs mt-1 text-slate-300">蓄積された顧客データをもとに分析を行います</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
