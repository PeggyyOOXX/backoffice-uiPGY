// 移植：el-switch（CustomSwitch.vue）、el-radio／el-checkbox 與其 group。詳見 ELEMENT-PLUS-MAPPING.md
//
// Switch、Radio、Checkbox 合成一頁，因為它們共用同一個決策——「從有限選項中選一個或多個」。
// 最常見的錯誤是挑錯元件（該用 Radio 的用了 Switch、互斥選項用了 Checkbox），
// 而那個決策只有把三個並排才講得清楚。兩邊的示範內容沿用原模組，不另寫一份。
import { switchBody } from "./switch-layout-guide.js";
import { choiceBody } from "./choice-controls.js";
import { guidePage, decisionTable } from "./guide-page.js";
import "./guide-page.css";
import "./choice-guide.css";

// 先決定生效方式，再決定控制。判準是設定的性質，不是頁面類型。
const TIMING = [
  [
    "列表上單筆的啟用／停用，與其他欄位無關、隨時改得回來",
    "<strong>立即生效</strong>：Switch，切完用 Toast 回報",
    "會員列表的狀態、批量頁的前台顯示；一次只動一筆，誤點馬上切回去就好",
  ],
  [
    "設定頁或表單裡有輸入框",
    "<strong>按儲存</strong>：Checkbox／Radio／輸入框",
    "打字本來就要按儲存，混一顆立即生效的開關，使用者分不出哪些已經存了",
  ],
  [
    "欄位彼此牽動，要全部改完才判斷得了對錯",
    "<strong>按儲存</strong>",
    "例如「至少保留一種登入方式」；逐項立即生效會卡在不合法的中間狀態",
  ],
  [
    "影響前台所有人，或要一次留一筆操作紀錄",
    "<strong>按儲存</strong>",
    "分站設定、存款限制這類，誤點一下就上線的風險太高",
  ],
  [
    "同一張卡片、同一個頁面",
    "<strong>只能有一種</strong>",
    "立即生效與按儲存混在一起，使用者不知道哪些已經生效",
  ],
];

const DECISION = [
  [
    "一個設定的開或關，改了就生效",
    "<strong>Switch</strong>",
    "它代表狀態本身，不需要再按儲存；旁邊不放「確定」",
  ],
  [
    "一個設定的開或關，要按儲存才生效",
    "<strong>Checkbox</strong>",
    "Switch 會讓人以為已經生效了；表單裡的開關一律用 Checkbox",
  ],
  [
    "數個互斥選項擇一（2–6 個）",
    "<strong>Radio</strong>",
    "全部選項同時可見，使用者能一眼比較",
  ],
  [
    "數個互斥選項擇一（超過 6 個）",
    "下拉選單 Dropdown",
    "Radio 會把版面撐長；選項多時改用可搜尋的下拉",
  ],
  [
    "互斥選項但需要說明才選得下去",
    "<strong>選項卡片</strong>",
    "整張可點、已選狀態明顯，適合設定頁的規則選擇",
  ],
  [
    "可複選",
    "<strong>Checkbox</strong>",
    "不要用多個 Switch 排成一列，那看起來像多個獨立設定",
  ],
  [
    "父子層級的全選／部分選取",
    "<strong>Checkbox</strong> + indeterminate",
    "只有 Checkbox 有第三種視覺狀態",
  ],
  [
    "只有兩個選項且互斥，例如「啟用／停用」",
    "Radio 或 Switch",
    "動作會立即生效用 Switch，是表單欄位用 Radio",
  ],
];

window.renderChoiceGuide = () =>
  guidePage({
    slug: "choice",
    title: "選擇控制 Selection",
    intro:
      "從有限選項中選一個或多個。三者的視覺差異很小，但語意完全不同——挑錯元件會讓使用者誤判設定有沒有生效，選用前請看「先決定用哪一個」的決策表。",
    sections: [
      { heading: "開關 Switch", body: switchBody() },
      { heading: "Radio 與 Checkbox", body: choiceBody() },
      {
        heading: "先決定立即生效還是按儲存",
        body: `<p class="component-description">這一題先於「用哪個控制」。判準是<strong>設定的性質</strong>，不是頁面類型：一筆、獨立、改得回來的才立即生效，其餘按儲存。</p>${decisionTable(TIMING)}`,
      },
      {
        heading: "先決定用哪一個",
        body: `<p class="component-description">判準是<strong>「改了之後要不要再按儲存」</strong>與<strong>「選項互不互斥」</strong>這兩題，不是哪個比較好看。</p>${decisionTable(DECISION)}`,
      },
    ],
    tokens: [
      ["Switch 尺寸", "42 × 24px"],
      ["Switch 與文案間距", "16px"],
      ["Switch 開啟／關閉", "#927039／#C6D1DB，都是實心；軌道上緣一層暗部漸層加內陰影，看起來凹進去"],
      ["Switch Hover", "#7C5F30／#A2ABB4"],
      ["Switch 停用・開", "底 #F1E9DB，內描邊 #D5C6AE"],
      ["Switch 停用・關", "底 #F1F3F6，內描邊 #D4DBE4"],
      ["Switch Focus", "3px #92703955，offset 3px"],
      ["Switch 旋鈕", "18px 拉絲金屬圓鈕（圓錐漸層）：關為銀色（白＋--line-strong），開為香檳金（--nav-active-from／--nav-active-to）；可操作帶 0 1px 4px 落影與白色內緣，停用為白色平貼"],
      ["控制尺寸", "20 × 20px"],
      ["未選取", "--input-bg 凹槽：1px --input-line 內描邊 ＋ 上緣 inset 0 1px 3px 暗部，與 Switch 軌道同一套"],
      ["已選取", "品牌色由深到亮的漸層（#927039 72%黑 → #927039 → 86%白），白色記號"],
      ["停用", "--input-disabled-bg 淡底加 --input-disabled-line 描邊；已選取改 --brand-tint 底、--brand-line 記號"],
      ["Focus", "3px #92703959 外圈，offset 2px，與按鈕、開關同一個"],
      ["記號", "CSS 邊框畫（打勾為旋轉 45 度的右＋下兩邊、半選為橫線、圓鈕為實心圓），不用 SVG 或文字字元"],
      ["控制與文案間距", "8px"],
      ["文案", "14px / 400，不加粗"],
      ["選項間距", "直排 12px，橫排 12px × 24px"],
      ["Focus", "2px #927039 外框，offset 2px"],
      ["卡片外框／圓角", "1px #DCE2EB / 8px"],
      ["卡片內距", "8px"],
      ["卡片已選取", "底 #F8F3EA，框 #927039"],
      ["卡片標題／說明", "14px / 600 與 12px #718096"],
    ],
    rules: [
      [
        "Switch 代表立即生效",
        "旁邊不放「確定」按鈕。需要按儲存才生效的開關一律改用 Checkbox，否則使用者會以為已經改好了。",
      ],
      [
        "同一個頁面只有一種生效方式",
        "有「儲存設定」的頁面裡不放 Switch；立即生效的 Switch 切完一律用 Toast 回報結果。",
      ],
      [
        "關閉不等於停用",
        "可操作的開關一律實心（開主題色、關中性灰），停用一律淡底加內描邊的空心。不可只把關閉的灰調淡當停用——兩個灰只差亮度，使用者會分不出按不按得動。",
      ],
      [
        "停用的開關要說明原因",
        "掛 Tooltip 講清楚為什麼不能改。停用的按鈕不觸發滑鼠事件，data-tooltip 要掛在外層容器上。",
      ],
      [
        "Radio 一定要有預設值",
        "不留全部未選的狀態；真的沒有合理預設時，代表它應該是可清除的下拉。",
      ],
      [
        "複選不要用多個 Switch",
        "一排 Switch 看起來像多個獨立設定；同一題的複選一律用 Checkbox 群組。",
      ],
      [
        "每組用 fieldset 加 legend",
        "legend 說明群組名稱，必填在 legend 後標記；只靠視覺分組螢幕報讀器讀不出來。",
      ],
      [
        "部分選取只用於父階層",
        "indeterminate 代表下層有部分勾選，不是第三種值，不可拿來表示「未設定」。",
      ],
      [
        "錯誤不可只用顏色",
        "必須附文字說明，並以 aria-invalid 與 aria-describedby 連到那段文字。",
      ],
    ],
  });
