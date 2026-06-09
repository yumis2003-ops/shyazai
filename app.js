// デフォルトの謝罪パーツデータ
const DEFAULT_PARTS = {
  boya: [
    // スロット0: 枕詞
    ["誠に", "大変", "恐縮ながら", "あいにく", "うっかり", "あろうことか", "何を隠そう", "恐れ多くも", "夜分遅くに", "平素は格別のご愛顧を賜りながら"],
    // スロット1: 対象
    ["プリンを食べた件について", "メールの件名を無題にした件", "Slackでスタンプを押しすぎた件", "資料の文字が小さすぎた件", "お菓子のゴミを放置した件", "ちょっと寝坊した件", "挨拶の声を裏返した件", "他人の傘を間違えて持っていった件"],
    // スロット2: つなぎ
    ["遺憾ながら", "出来心から", "急遽ではございますが", "うたた寝の間に", "不可抗力とはいえ", "他意はなかったのですが", "運悪くタイミングが重なり", "寝ぼけ眼のまま"],
    // スロット3: 言い訳
    ["善処しますので", "記憶にございませんが", "社内審議をスルーして", "とりあえず様子見とし", "今後は気をつけますので", "忘れていただけると幸いです", "特段の悪気はございませんので", "次回から挽回する所存ですので"],
    // スロット4: 結び
    ["深くお詫び申し上げます。", "ご容赦ください。", "これにて一件落着といたします。", "何卒水に流してください。", "今後のご活躍をお祈り申し上げます。", "平にご容赦ください。"]
  ],
  enjo: [
    // スロット0: 枕詞
    ["痛恨の極みながら", "おこがましくも", "身の程知らずにも", "満を持して", "どさくさに紛れて", "あわよくば", "世間を騒がせている", "前代未聞の不手際により"],
    // スロット1: 対象
    ["サーバーの電源コードに足を引っ掛けた件", "全自動謝罪マシンの暴走の件", "秘密のパスワードが「1234」だった件", "上司のSNSをブロックした件", "会社の経費でタピオカを買った件", "大事な会議をドタキャンした件", "機密書類で折り紙を折った件", "会社のロゴマークを勝手に改変した件"],
    // スロット2: つなぎ
    ["力不足により", "出来心から", "弊社の独断と偏見により", "他力本願な姿勢が災いし", "時すでに遅く", "想定外の引力が働き", "完全に我を忘れており", "身内の擁護を優先した結果"],
    // スロット3: 言い訳
    ["今後の状況を静観しつつ", "鋭意努力いたしますが", "一旦なかったことにして", "他部署に責任を転嫁しつつ", "明日から本気を出す方向で", "言い訳の余地もございませんが", "これ以上の言及を避ける形で", "責任の所在を曖昧にしたまま"],
    // スロット4: 結び
    ["厳重に注意いたします。", "生暖かい目で見守ってください。", "お許しいただけるよう祈るばかりです。", "心よりお詫び申し上げます。", "誠意を見せてまいります。", "反省の色だけは示しておきます。"]
  ],
  sekimatsu: [
    // スロット0: 枕詞
    ["地球の存亡を賭けて", "前代未聞の", "次元の歪みにより", "宇宙の法則に反して", "満天の星空の下で", "太古の約束に基づき", "血湧き肉躍る", "暗黒の深淵より"],
    // スロット1: 対象
    ["人類の歴史を書き換えた件", "プリンタから謎の生命体が召喚された件", "会社ごと異世界転生した件", "オフィスのコーヒーが全てお茶に変わった件", "稟議書が風に飛ばされて宇宙に消えた件", "全世界のサーバーを物理的に破壊した件", "社長が突如として野生化した件", "オフィスの床がすべて溶岩になった件"],
    // スロット2: つなぎ
    ["人類の限界を感じつつ", "暗黒物質（ダークマター）のせいで", "諸行無常の響きと共に", "地球外生命体の介入により", "自我が崩壊する中", "もはや絶望的ではございますが", "時空がねじれゆく中", "神々の悪戯によって"],
    // スロット3: 言い訳
    ["全人類で責任を分かち合い", "光の速さで逃亡しながら", "パラレルワールドでの解決を模索し", "とりあえずダンスで解決を図り", "来世で埋め合わせることにして", "善処する気すら失せましたが", "全宇宙に助けを求めつつ", "虚無を見つめ直すことで"],
    // スロット4: 結び
    ["人類の未来にご期待ください。", "何卒ご容赦くだされば幸いです。", "これにて宇宙は救われました。", "明日への光を信じています。", "これぞ世紀末の真実なり。", "ただ平伏するのみでございます。"]
  ]
};

// スロットのインデックス名定義
const SLOT_NAMES = ["枕詞", "対象・事象", "つなぎ", "言い訳・対策", "結び"];

// アプリケーションの状態
let state = {
  currentLevel: "boya", // 'boya', 'enjo', 'sekimatsu'
  parts: null, // ロードされたパーツデータ
  isSpinning: false,
  soundEnabled: true,
  currentApology: ""
};

// Web Audio API を用いた効果音生成
let audioCtx = null;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

// サウンドの再生
function playSound(type) {
  if (!state.soundEnabled) return;
  initAudio();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);

  const now = audioCtx.currentTime;

  if (type === 'tick') {
    // スロットが回転しているときの短い電子音
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.linearRampToValueAtTime(0.001, now + 0.05);
    osc.start(now);
    osc.stop(now + 0.05);
  } else if (type === 'stop') {
    // スロットがピタッと止まるときの音
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.setValueAtTime(450, now + 0.05);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.linearRampToValueAtTime(0.001, now + 0.15);
    osc.start(now);
    osc.stop(now + 0.15);
  } else if (type === 'success') {
    // ルーレット完了、またはコピー成功時
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, now); // C5
    osc.frequency.setValueAtTime(659.25, now + 0.08); // E5
    osc.frequency.setValueAtTime(783.99, now + 0.16); // G5
    osc.frequency.setValueAtTime(1046.50, now + 0.24); // C6
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.linearRampToValueAtTime(0.001, now + 0.4);
    osc.start(now);
    osc.stop(now + 0.4);
  }
}

// データの初期化 (LocalStorage からのロードまたはデフォルト設定)
function loadParts() {
  const saved = localStorage.getItem("apology_roulette_parts");
  if (saved) {
    try {
      state.parts = JSON.parse(saved);
      // 万が一古いデータに構造的な不備があった場合は修復
      for (const level of ["boya", "enjo", "sekimatsu"]) {
        if (!state.parts[level] || state.parts[level].length !== 5) {
          throw new Error("Invalid structure");
        }
      }
    } catch (e) {
      console.warn("Failed to parse saved parts, resetting to default.", e);
      state.parts = JSON.parse(JSON.stringify(DEFAULT_PARTS));
    }
  } else {
    state.parts = JSON.parse(JSON.stringify(DEFAULT_PARTS));
  }
}

function saveParts() {
  localStorage.setItem("apology_roulette_parts", JSON.stringify(state.parts));
}

// DOMが読み込まれたときの処理
document.addEventListener("DOMContentLoaded", () => {
  loadParts();
  setupUI();
  updateSlotsStatic();
  renderCustomizePanel();
});

// UIのセットアップ
function setupUI() {
  // 深刻度切り替えボタン
  const levelBtns = document.querySelectorAll(".level-btn");
  levelBtns.forEach(btn => {
    btn.addEventListener("click", (e) => {
      if (state.isSpinning) return;
      levelBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.currentLevel = btn.dataset.level;
      
      // ボタン自体のテーマカラーを反映
      const spinBtn = document.getElementById("spin-btn");
      if (state.currentLevel === "boya") {
        spinBtn.style.backgroundColor = "var(--color-boya)";
        spinBtn.style.color = "var(--text-color)";
      } else if (state.currentLevel === "enjo") {
        spinBtn.style.backgroundColor = "var(--color-enjo)";
        spinBtn.style.color = "#ffffff";
      } else if (state.currentLevel === "sekimatsu") {
        spinBtn.style.backgroundColor = "var(--color-sekimatsu)";
        spinBtn.style.color = "#ffffff";
      }

      updateSlotsStatic();
      renderCustomizePanel();
      playSound("tick");
    });
  });

  // ルーレット開始ボタン
  const spinBtn = document.getElementById("spin-btn");
  spinBtn.addEventListener("click", () => {
    initAudio();
    spinRoulette();
  });

  // コピーボタン
  const copyBtn = document.getElementById("copy-btn");
  copyBtn.addEventListener("click", () => {
    const txtArea = document.getElementById("result-text");
    const text = txtArea.value.trim();
    if (!text) return;
    
    navigator.clipboard.writeText(text).then(() => {
      showToast("クリップボードにコピーしました！");
      playSound("success");
    }).catch(err => {
      showToast("コピーに失敗しました。");
    });
  });

  // ツイートボタン
  const tweetBtn = document.getElementById("tweet-btn");
  tweetBtn.addEventListener("click", () => {
    const text = document.getElementById("result-text").value.trim();
    if (!text) return;
    const shareText = encodeURIComponent(`${text}\n#謝罪文ルーレット`);
    const url = `https://twitter.com/intent/tweet?text=${shareText}`;
    window.open(url, "_blank", "width=550,height=420");
  });

  // 音声トグル
  const soundToggle = document.getElementById("sound-toggle");
  soundToggle.addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    soundToggle.innerHTML = state.soundEnabled 
      ? `🔊 <span class="sound-label">ON</span>` 
      : `🔇 <span class="sound-label">OFF</span>`;
    if (state.soundEnabled) {
      initAudio();
      playSound("tick");
    }
  });

  // アコーディオン開閉
  const accordionHeader = document.querySelector(".accordion-header");
  const accordion = document.querySelector(".customize-accordion");
  accordionHeader.addEventListener("click", () => {
    accordion.classList.toggle("open");
  });

  // カスタマイズ内のタブ切り替え
  document.getElementById("cust-tabs").addEventListener("click", (e) => {
    if (e.target.classList.contains("cust-tab-btn")) {
      document.querySelectorAll(".cust-tab-btn").forEach(btn => btn.classList.remove("active"));
      e.target.classList.add("active");
      renderPartsList();
    }
  });

  // カスタマイズ新規追加ボタン
  document.getElementById("add-part-btn").addEventListener("click", addNewPart);
  document.getElementById("new-part-input").addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      addNewPart();
    }
  });

  // カスタマイズリセットボタン
  document.getElementById("reset-btn").addEventListener("click", () => {
    if (confirm("パーツのカスタマイズ履歴をリセットして初期状態に戻しますか？")) {
      state.parts = JSON.parse(JSON.stringify(DEFAULT_PARTS));
      saveParts();
      updateSlotsStatic();
      renderCustomizePanel();
      showToast("初期設定にリセットしました。");
      playSound("success");
    }
  });
}

// 静止状態でのスロット表示（一番最初のアイテムを表示）
function updateSlotsStatic() {
  const levelData = state.parts[state.currentLevel];
  const strips = document.querySelectorAll(".slot-strip");
  
  strips.forEach((strip, index) => {
    strip.style.transition = "none";
    strip.style.transform = "translateY(0)";
    
    // スロット内の子要素を生成
    strip.innerHTML = "";
    const items = levelData[index];
    const firstItemText = items && items.length > 0 ? items[0] : "(空)";
    
    const div = document.createElement("div");
    div.className = "slot-item";
    div.textContent = firstItemText;
    strip.appendChild(div);
  });

  // テキストエリアの初期表示
  const apologyText = levelData.map(slot => slot[0] || "").join(" ");
  document.getElementById("result-text").value = apologyText;
  state.currentApology = apologyText;
}

// ルーレットを回すアニメーション
function spinRoulette() {
  if (state.isSpinning) return;
  state.isSpinning = true;
  
  const spinBtn = document.getElementById("spin-btn");
  spinBtn.disabled = true;
  spinBtn.style.opacity = "0.7";

  const levelData = state.parts[state.currentLevel];
  const strips = document.querySelectorAll(".slot-strip");
  const itemHeight = 90; // CSSと合わせる
  const spinCount = 20;  // シャッフルで並べるダミー要素数

  const finalSelection = [];

  // 各スロットごとに回転アニメーションを設定
  strips.forEach((strip, slotIndex) => {
    const partsList = levelData[slotIndex];
    if (!partsList || partsList.length === 0) {
      finalSelection.push("");
      return;
    }

    // ドラムロール用のHTML要素を一時的に構築
    strip.innerHTML = "";
    strip.style.transition = "none";
    strip.style.transform = "translateY(0)";

    // 現在見えている最初の要素を先頭にする
    const currentFirst = partsList[0];
    const initialDiv = document.createElement("div");
    initialDiv.className = "slot-item";
    initialDiv.textContent = currentFirst;
    strip.appendChild(initialDiv);

    // 中間にダミーのランダム要素を配置（スクロール中のパラパラ感を出す）
    for (let i = 0; i < spinCount - 2; i++) {
      const randomWord = partsList[Math.floor(Math.random() * partsList.length)];
      const div = document.createElement("div");
      div.className = "slot-item";
      div.textContent = randomWord;
      strip.appendChild(div);
    }

    // 最後に停止する「当選要素」を決定
    const targetWord = partsList[Math.floor(Math.random() * partsList.length)];
    finalSelection.push(targetWord);

    const finalDiv = document.createElement("div");
    finalDiv.className = "slot-item";
    finalDiv.textContent = targetWord;
    strip.appendChild(finalDiv);

    // ブラウザにレンダリングを強制反映させた後にアニメーション開始
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        // スロットごとに時間差（ディレイ）をつけて回し始める
        const delay = slotIndex * 150;
        const duration = 1.2 + slotIndex * 0.3; // 後のスロットほどゆっくり長く回る
        
        strip.style.transition = `transform ${duration}s cubic-bezier(0.15, 0.85, 0.35, 1)`;
        strip.style.transform = `translateY(-${(spinCount - 1) * itemHeight}px)`;

        // 効果音（パラパラ音）の演出を間隔をあけて再生
        let tickCount = 0;
        const totalTicks = spinCount - 1;
        const tickInterval = (duration * 1000) / totalTicks;
        
        const tickTimer = setInterval(() => {
          if (tickCount < totalTicks) {
            playSound("tick");
            tickCount++;
          } else {
            clearInterval(tickTimer);
          }
        }, tickInterval);

        // 停止時のクリーンアップ処理
        setTimeout(() => {
          playSound("stop");
          
          // 表示を当選した1件だけに整理し、座標をリセット
          strip.style.transition = "none";
          strip.style.transform = "translateY(0)";
          strip.innerHTML = "";
          
          const staticDiv = document.createElement("div");
          staticDiv.className = "slot-item";
          staticDiv.textContent = targetWord;
          strip.appendChild(staticDiv);

          // 全てのスロットが停止したかチェック
          if (slotIndex === strips.length - 1) {
            state.isSpinning = false;
            spinBtn.disabled = false;
            spinBtn.style.opacity = "1";
            
            // 結合テキストの表示更新
            const fullText = finalSelection.join(" ");
            document.getElementById("result-text").value = fullText;
            state.currentApology = fullText;
            
            playSound("success");
          }
        }, duration * 1000 + 50); // 少し余裕を持たせて同期
      });
    });
  });
}

// カスタマイズパネルの描画
function renderCustomizePanel() {
  const levelData = state.parts[state.currentLevel];
  const tabContainer = document.getElementById("cust-tabs");
  
  // タブボタンが空なら作成
  if (tabContainer.children.length === 0) {
    tabContainer.innerHTML = "";
    SLOT_NAMES.forEach((name, idx) => {
      const btn = document.createElement("button");
      btn.className = `cust-tab-btn ${idx === 0 ? 'active' : ''}`;
      btn.dataset.slotIndex = idx;
      btn.textContent = name;
      tabContainer.appendChild(btn);
    });
  }
  
  renderPartsList();
}

// アクティブなスロットのパーツ一覧を表示
function renderPartsList() {
  const activeTab = document.querySelector(".cust-tab-btn.active");
  if (!activeTab) return;
  
  const slotIndex = parseInt(activeTab.dataset.slotIndex);
  const partsList = state.parts[state.currentLevel][slotIndex];
  const listEl = document.getElementById("parts-list");
  listEl.innerHTML = "";

  if (partsList.length === 0) {
    listEl.innerHTML = `<div class="part-item" style="justify-content: center; color: #999;">パーツが登録されていません</div>`;
    return;
  }

  partsList.forEach((text, itemIndex) => {
    const item = document.createElement("div");
    item.className = "part-item";
    
    const textSpan = document.createElement("span");
    textSpan.textContent = text;
    item.appendChild(textSpan);

    const delBtn = document.createElement("button");
    delBtn.className = "btn-delete";
    delBtn.innerHTML = "×";
    delBtn.title = "削除";
    delBtn.addEventListener("click", () => {
      deletePart(slotIndex, itemIndex);
    });
    item.appendChild(delBtn);

    listEl.appendChild(item);
  });
}

// 新規パーツの追加
function addNewPart() {
  const activeTab = document.querySelector(".cust-tab-btn.active");
  if (!activeTab) return;
  
  const slotIndex = parseInt(activeTab.dataset.slotIndex);
  const input = document.getElementById("new-part-input");
  const text = input.value.trim();
  
  if (!text) {
    showToast("文字を入力してください。");
    return;
  }

  state.parts[state.currentLevel][slotIndex].push(text);
  saveParts();
  input.value = "";
  renderPartsList();
  showToast("パーツを追加しました！");
  playSound("success");
}

// パーツの削除
function deletePart(slotIndex, itemIndex) {
  state.parts[state.currentLevel][slotIndex].splice(itemIndex, 1);
  saveParts();
  renderPartsList();
  showToast("パーツを削除しました。");
  playSound("tick");
}

// トースト通知の表示
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  
  // 以前のタイマーがあればクリア
  if (window.toastTimer) {
    clearTimeout(window.toastTimer);
  }
  
  window.toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2000);
}
