// 移植：SearchForm.vue 的 isAdvanced（欄位層級宣告，元件自己收合）。詳見 ELEMENT-PLUS-MAPPING.md
//
// 進階條件收合。篩選列佔格數大於 12（6 欄 × 2 排）才設進階區，門檻與判準在
// 「搜尋篩選列 SearchForm」規範頁：基本區先補滿兩排 ＝ 12 格，第 13 格起才收。
//
// 收合鈕是 32 × 32 的圖示鈕，放在「重置／搜尋」那一列的最左端。那一列本來就橫跨
// 整個格線（grid-column: 1 / -1），只是靠右對齊、左邊一直空著——收合鈕放進去不會
// 多吃一排，而且與搜尋同列也說明了兩者都是對整張篩選卡的操作。先前它是帶文字的
// 描邊按鈕、自成一整排，為了一顆按鈕吃掉 2.5rem(40px)，外框還讓它看起來像第三顆操作按鈕。
//
// 圖示是 Lucide list-filter（icons.js 的 `filter`）：它說的是「還有篩選條件」，
// 比箭頭貼近這顆鈕在做的事。它不像箭頭會翻面，所以開關狀態改用語意按鈕系統現成的兩個
// 變化表示——**收合時是次要（outline 描邊）、展開時是實色**，不另外調配色或加背景。
// 名稱全靠 aria-label 與同文字的 Tooltip，而且要帶出還剩幾條
//（「展開進階條件（還有 4 條）」）：數量由 DOM 算出來、頁面不必傳，加減條件不會忘記改文案，
// 使用者也能不點開就知道裡面還有東西。再加上「有值就自動展開」，
// 收起來的條件才不會變成查不出原因的隱形篩選。
//
// 抽成一支的理由：規範頁（search-guide.js）、五種長度示範（search-demos.js）與
// 組合範例－搜尋各自寫一份的話，圖示方向、Tooltip 文案與 aria 就會長出三種版本。
// 頁面只要：① 進階欄位加 data-search-advanced hidden、
//          ② 把 advancedToggle() 放進 .source-filter-actions 的最前面。
import { icon } from './icons.js'
import { iconButton } from './icon-button.js'
import { onMatch } from './delegate.js'
import './advanced-filter.css'

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

// 數量寫進名稱裡：使用者不點開就知道裡面還有幾條，不必先展開才發現沒有他要的條件。
export const advancedLabel = (open = false, count = 0) =>
  open ? '收合進階條件' : count ? `展開進階條件（還有 ${count} 條）` : '展開進階條件'

// 開＝實色、關＝描邊。兩種都是 semantic-button-system 既有的狀態，不新增配色。
const TOGGLE_CLASS = 'semantic-btn btn-neutral icon-action'

/**
 * 收合鈕。放在 .source-filter-actions 的最前面（重置／搜尋那一列的最左端）。
 * @param panelId 篩選列（.source-filter）的 id，用於 aria-controls
 * @param open    初始是否展開
 */
export const advancedToggle = (panelId, open = false) => iconButton({
  icon: icon('filter', 16),
  label: advancedLabel(open),
  kind: 'btn-neutral',
  outline: !open,
  attrs: `data-search-advanced-toggle aria-expanded="${open ? 'true' : 'false'}"`
    + (panelId ? ` aria-controls="${esc(panelId)}"` : ''),
})

// 收起來用 hidden 屬性而不是只把視覺藏掉：報讀器與 Tab 鍵也要跟著看不到，
// 否則焦點會跑進一個看不見的欄位。
export function setAdvancedOpen(form, open) {
  if (!form) return
  const fields = [...form.querySelectorAll('[data-search-advanced]')]
  fields.forEach(field => { field.hidden = !open })
  const button = form.querySelector('[data-search-advanced-toggle]')
  if (!button) return
  const label = advancedLabel(open, fields.length)
  button.setAttribute('aria-expanded', String(open))
  // aria-label 與 Tooltip 一定要同一串字——純圖示鈕的名稱只有這兩個地方說得出來。
  button.setAttribute('aria-label', label)
  button.setAttribute('data-tooltip', label)
  // 圖示不變，變的是按鈕本身：展開＝實色、收合＝描邊。
  button.className = open ? TOGGLE_CLASS : `${TOGGLE_CLASS} outline`
}

// 進階欄位有沒有填過東西。下拉以「不等於第一個選項」為準——第一個就是「全部…」那一項。
const hasValue = field => [...field.querySelectorAll('input, select')].some(el => {
  if (el.tagName === 'SELECT') return el.selectedIndex > 0 || [...el.selectedOptions].some(o => o.index > 0)
  if (el.type === 'checkbox' || el.type === 'radio') return el.checked
  return String(el.value ?? '').trim() !== ''
})

/**
 * 有值就自動展開，並把名稱補上條件數。收合狀態下仍然生效的條件等於隱形的篩選——
 * 查不到資料時，使用者看不出是哪一個條件把結果擋掉了。重畫篩選列之後呼叫一次。
 */
export function syncAdvanced(form) {
  if (!form) return
  const fields = [...form.querySelectorAll('[data-search-advanced]')]
  if (!fields.length) return
  // 一律呼叫一次：展開與否由有沒有值決定，但名稱裡的條件數要在這裡才算得出來
  // （render 當下頁面還沒進 DOM，數不到幾個欄位）。
  setAdvancedOpen(form, fields.some(hasValue))
}

onMatch('click', '[data-search-advanced-toggle]', (event, button) => {
  const form = button.closest('.source-filter, [data-search-demo]')
  if (!form) return
  setAdvancedOpen(form, button.getAttribute('aria-expanded') !== 'true')
}, { owner: 'advanced-filter' })

// 路由換頁是 innerHTML 整塊換掉，沒有 afterRender 鉤子，所以跟 select.js、date-picker.js
// 一樣用 MutationObserver 接。每張篩選卡只同步一次（data-advanced-synced）：
// 同步的意思是「開啟時有值就展開」，不是「一直保持展開」——使用者自己收起來之後
// 不能被下一次 DOM 變動又掀開。
const syncAll = () => {
  document.querySelectorAll('.source-filter:not([data-advanced-synced]), [data-search-demo]:not([data-advanced-synced])')
    .forEach(form => {
      if (!form.querySelector('[data-search-advanced]')) return
      form.setAttribute('data-advanced-synced', '')
      syncAdvanced(form)
    })
}
syncAll()
new MutationObserver(syncAll).observe(document.body, { childList: true, subtree: true })
