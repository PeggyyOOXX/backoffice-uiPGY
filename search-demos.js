// 搜尋篩選列：正式後台實際的五種長度。
// 每一個示範都對應一支真實的 view，欄位、型別與順序照 searchFormConfig 抄，
// 不自己編——規範頁上的「這樣會有幾排」要能拿去跟正式後台對帳。
//
// 統計（66 支用 SearchForm 的 view）：欄位數中位數 5、平均 5.1、最少 1、最多 17；
// 6 欄格線下 38 支一排、10 支兩排、7 支三排，沒有四排（按鈕自成一列，排數＝格數 ÷ 6）。
// 66 支裡只有 playerReport 一支用了 isAdvanced——正式後台幾乎都是全部攤開。
import { icon } from './icons.js'
import { advancedToggle } from './advanced-filter.js'

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

let uid = 0
// 欄位：['標籤', 型別, 選項或 placeholder]
// 型別 select／input／date／amount。每個欄位一律佔一格——正式後台的 colSpan: 2 不照抄：
// 六欄格線下讓日期與金額區間撐成兩格，會把那一排擠歪，而它們一格也放得下。
// 所以「佔幾格」＝「有幾個欄位框」，金額區間的上下限算一個框、兩個條件。
function field([label, type, extra], advanced = false) {
  const id = `sfd-${++uid}`
  const adv = advanced ? ' data-search-advanced hidden' : ''
  if (type === 'date') {
    return `<div class="filter-field"${adv}>
      <label id="${id}-label">${esc(label)}</label>
      <div class="date-range-host" data-date-range data-empty="true" aria-labelledby="${id}-label"></div>
    </div>`
  }
  if (type === 'amount') {
    return `<div class="filter-field amount-range-field"${adv}>
      <label for="${id}">${esc(label)}</label>
      <div class="amount-range-control">
        <input id="${id}" class="control amount" placeholder="最低" aria-label="${esc(label)}最低" inputmode="decimal">
        <span>～</span>
        <input class="control amount" placeholder="最高" aria-label="${esc(label)}最高" inputmode="decimal">
      </div>
    </div>`
  }
  if (type === 'select') {
    const options = (extra || ['全部']).map(o => `<option>${esc(o)}</option>`).join('')
    return `<div class="filter-field"${adv}>
      <label for="${id}">${esc(label)}</label>
      <select id="${id}" class="control guide-select">${options}</select>
    </div>`
  }
  return `<div class="filter-field"${adv}>
    <label for="${id}">${esc(label)}</label>
    <input id="${id}" class="control" placeholder="${esc(extra || '請輸入' + label)}" maxlength="30">
  </div>`
}

// 一支示範 = 一支正式後台的 view
export const DEMOS = [
  {
    key: 'agent',
    view: 'agentManagement',
    title: '代理管理',
    fields: 5, span: 5, rows: 1,
    note: '5 個條件、佔 5 格，一排就放得下，沒有進階區。66 支裡有 35 支是這一型，是最常見的長度。',
    basic: [
      ['站台', 'select', ['101 BEST', 'DEMO03']],
      ['代理類型', 'select', ['全部類型', '總代理', '一般代理']],
      ['代理名稱', 'input', '請輸入代理名稱'],
      ['代理帳號', 'input', '請輸入代理帳號'],
      ['代理狀態', 'select', ['全部狀態', '啟用', '停用']],
    ],
  },
  {
    key: 'login',
    view: 'loginRecord',
    title: '登入紀錄',
    fields: 7, span: 7, rows: 2,
    note: '7 個條件、佔 7 格——六欄放不下第七格，所以溢到第二排。12 支是這一型。',
    basic: [
      ['站台', 'select', ['101 BEST', 'DEMO03']],
      ['帳號類型', 'select', ['全部', '會員', '代理', '管理員']],
      ['UID／帳號', 'input', '請輸入 UID 或帳號'],
      ['登入 IP', 'input', '請輸入 IP'],
      ['登入來源', 'select', ['全部來源', 'Web', 'H5', 'App']],
      ['登入時間', 'date'],
      ['登入狀態', 'select', ['全部狀態', '成功', '失敗']],
    ],
  },
  {
    key: 'player',
    view: 'playerReport',
    title: '玩家報表',
    fields: 13, span: 9, rows: 2,
    note: '13 個條件、佔 9 格（四組金額區間各算一格）。正式後台 66 支裡唯一用了 isAdvanced 的就是這一頁，'
      + '但那是建立在金額區間撐兩格、要排到三排的前提上；一格一欄之後九格兩排就放得下，'
      + '照「補滿兩排才收」這條門檻**不需要收合**——這一頁是規範與正式後台刻意不同的地方。',
    basic: [
      ['站台', 'select', ['101 BEST', 'DEMO03']],
      ['UID／帳號', 'input', '請輸入 UID 或帳號'],
      ['上層代理', 'input', '請輸入代理帳號'],
      ['會員層級', 'select', ['全部層級', 'VIP 1', 'VIP 2']],
      ['統計期間', 'date'],
      ['存款金額', 'amount'],
      ['提款金額', 'amount'],
      ['有效投注', 'amount'],
      ['總輸贏', 'amount'],
    ],
  },
  {
    key: 'member',
    view: 'membersManagement',
    title: '會員列表',
    fields: 14, span: 13, rows: 3, rowsClosed: 2,
    note: '14 個條件、佔 13 格（金額上下限併成一格）。正式後台是全部攤開的三排；'
      + '照門檻要收，但基本區先補滿兩排 ＝ 12 格，第 13 格（設備指紋）才收進進階——'
      + '收合要省的是多出來的那一排，不是把第二排挖空。',
    basic: [
      ['站台', 'select', ['101 BEST', 'DEMO03']],
      ['搜尋欄位', 'select', ['會員帳號', 'UID', '手機號碼']],
      ['搜尋關鍵字', 'input', '請輸入關鍵字'],
      ['上層代理', 'input', '請輸入代理帳號'],
      ['會員狀態', 'select', ['全部狀態', '啟用', '停用']],
      ['會員層級', 'select', ['全部層級', 'VIP 1', 'VIP 2']],
      ['時間類型', 'select', ['註冊時間', '最後登入時間']],
      ['查詢期間', 'date'],
      ['會員標籤', 'select', ['全部標籤', '關注會員', '高價值']],
      ['金額類型', 'select', ['存款金額', '提款金額', '投注金額']],
      ['金額區間', 'amount'],
      ['登入 IP', 'input', '請輸入 IP'],
    ],
    advanced: [
      ['設備指紋', 'input', '請輸入設備指紋'],
    ],
  },
  {
    key: 'withdraw',
    view: 'withdrawalRecord',
    title: '提款紀錄',
    fields: 17, span: 16, rows: 3, rowsClosed: 2,
    note: '全站最長的篩選列，17 個條件、佔 16 格。補滿兩排 ＝ 12 格，第 13 格起收進進階——'
      + '溢出的剛好是提款金額、提款帳號、IP 位址、設備指紋，全是找到之後才用來縮小範圍的條件，'
      + '不必為了收合另外調順序。',
    basic: [
      ['站台', 'select', ['101 BEST', 'DEMO03']],
      ['時間類型', 'select', ['申請時間', '完成時間']],
      ['查詢期間', 'date'],
      ['UID／帳號', 'input', '請輸入 UID 或帳號'],
      ['提款狀態', 'select', ['全部狀態', '待審核', '已完成', '已拒絕']],
      ['提款類型', 'select', ['全部類型', '一般', '優惠']],
      ['提款單號', 'input', '請輸入單號'],
      ['第三方平台', 'select', ['全部平台', '平台 A', '平台 B']],
      ['公司出款', 'select', ['全部', '是', '否']],
      ['出款次數', 'select', ['不限', '首次', '多次']],
      ['帳戶資訊類型', 'select', ['全部', '銀行卡', '電子錢包']],
      ['帳戶名稱', 'input', '請輸入帳戶名稱'],
    ],
    advanced: [
      ['提款金額', 'amount'],
      ['提款帳號', 'input', '請輸入提款帳號'],
      ['IP 位址', 'input', '請輸入 IP'],
      ['設備指紋', 'input', '請輸入設備指紋'],
    ],
  },
]

export function demoBar(demo) {
  const count = demo.fields
  return `<section class="search-demo">
    <div class="search-demo-head">
      <h4>${esc(demo.title)}<code>${esc(demo.view)}/index.vue</code></h4>
      <span class="search-demo-meta">${count} 個條件 · 佔 ${demo.span} 格 · ${demo.rows} 排${demo.advanced ? `（收合後 ${demo.rowsClosed} 排）` : ''}</span>
    </div>
    <p class="search-demo-note">${esc(demo.note)}</p>
    <form class="source-filter card example-filter" data-search-demo onsubmit="return false">
      <div class="source-filter-grid">
        ${demo.basic.map(f => field(f)).join('')}
        ${(demo.advanced ?? []).map(f => field(f, true)).join('')}
        <div class="source-filter-actions">
          ${demo.advanced ? advancedToggle() : ''}
          <button type="button" class="semantic-btn btn-neutral">${icon('reset')}重置</button>
          <button type="submit" class="semantic-btn btn-search">${icon('search')}搜尋</button>
        </div>
      </div>
    </form>
  </section>`
}

export const demoSection = () => DEMOS.map(demoBar).join('')
