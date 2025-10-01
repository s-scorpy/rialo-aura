
// ---- Config ----
const QUESTIONS = [
  {
    q: "When you think of AI, what excites you most?",
    a: [
      { text: "Training massive models 📊", tag: "TRADER" },   // map slightly mixed to avoid single-path
      { text: "Running agents that think + act 🤖", tag: "AGENT" },
      { text: "Creating new economies 💸", tag: "TRADER" },
      { text: "Building the rails for it all 🛠️", tag: "BUILDER" },
    ]
  },
  {
    q: "If Rialo were a place, what would it be?",
    a: [
      { text: "A stock exchange for compute 📈", tag: "TRADER" },
      { text: "A futuristic playground for AI agents 🕹️", tag: "AGENT" },
      { text: "A global marketplace buzzing with trades 🌍", tag: "TRADER" },
      { text: "A hidden engine room powering everything ⚙️", tag: "BUILDER" },
    ]
  },
  {
    q: "How do you usually approach new projects?",
    a: [
      { text: "Analyze the infrastructure first 🧑‍💻", tag: "BUILDER" },
      { text: "Imagine the future world it enables ✨", tag: "DREAMER" },
      { text: "Look for profit opportunities 🤑", tag: "TRADER" },
      { text: "Test how agents/people can actually use it 🤝", tag: "AGENT" },
    ]
  },
  {
    q: "Which phrase feels closest to your vibe?",
    a: [
      { text: "“Code is law.” 👨‍💻", tag: "BUILDER" },
      { text: "“Dream big, build bigger.” 🌌", tag: "DREAMER" },
      { text: "“Liquidity unlocks growth.” 💧", tag: "TRADER" },
      { text: "“Agents gonna agent.” 🤖", tag: "AGENT" },
    ]
  },
  {
    q: "What collectible would you want from Rialo?",
    a: [
      { text: "A GPU chip 🖥️", tag: "BUILDER" },
      { text: "A crystal ball 🔮", tag: "DREAMER" },
      { text: "A golden token 🪙", tag: "TRADER" },
      { text: "A robot buddy 🤝", tag: "AGENT" },
    ]
  },
];

const AURAS = {
  BUILDER: {
    name: "🛠️ Builder",
    desc: "You see Rialo as infrastructure. The base layer that makes everything else possible — steady, technical, essential.",
    img: "assets/builder.jpg",
    tweetPrefix: "I found my Rialo Aura ✨ I'm a 🛠️ Builder.",
  },
  DREAMER: {
    name: "🌌 Dreamer",
    desc: "You see Rialo as a new paradigm. More than compute markets — it’s a glimpse into a future where AI + crypto merge.",
    img: "assets/dreamer.jpg",
    tweetPrefix: "I found my Rialo Aura ✨ I'm a 🌌 Dreamer.",
  },
  TRADER: {
    name: "💸 Trader",
    desc: "You see Rialo as a liquid market. Compute is the new asset class, and you thrive where value flows.",
    img: "assets/trader.jpg",
    tweetPrefix: "I found my Rialo Aura ✨ I'm a 💸 Trader.",
  },
  AGENT: {
    name: "🤖 Agent",
    desc: "You see Rialo as a home for agents. From bots to DAOs, everything needs trustless compute — and Rialo is the backbone.",
    img: "assets/agent.jpg",
    tweetPrefix: "I found my Rialo Aura ✨ I'm an 🤖 Agent.",
  },
};

// ---- State ----
let current = 0;
const answers = new Array(QUESTIONS.length).fill(null);

// ---- Elements ----
const introScreen = document.getElementById("intro-screen");
const quizScreen = document.getElementById("quiz-screen");
const resultScreen = document.getElementById("result-screen");
const startBtn = document.getElementById("start-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const progressBar = document.getElementById("progress-bar");
const progressText = document.getElementById("progress-text");
const qText = document.getElementById("question-text");
const answersWrap = document.getElementById("answers");
const resultName = document.getElementById("result-name");
const resultDesc = document.getElementById("result-desc");
const resultImg = document.getElementById("result-image");
const shareBtn = document.getElementById("share-btn");
const replayBtn = document.getElementById("replay-btn");

// ---- Sound FX via WebAudio ----
const AudioCtx = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioCtx();
function ping(freq=880, dur=0.09, type="sine", vol=0.12){
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.value = vol;
  o.connect(g).connect(audioCtx.destination);
  o.start();
  setTimeout(()=>{ o.stop(); }, dur*1000);
}
function successChime(){
  // two quick beeps
  ping(880, .08); setTimeout(()=>ping(1320, .08), 120);
}

// ---- Helpers ----
function show(el){ el.classList.remove("hidden"); }
function hide(el){ el.classList.add("hidden"); }

function updateProgress(){
  const pct = ((current) / QUESTIONS.length) * 100;
  progressBar.style.width = Math.min(100, pct) + "%";
  progressText.textContent = `Q${Math.min(current+1, QUESTIONS.length)} / ${QUESTIONS.length}`;
}

function renderQuestion(){
  const obj = QUESTIONS[current];
  qText.textContent = obj.q;
  answersWrap.innerHTML = "";
  obj.a.forEach((opt, idx)=>{
    const btn = document.createElement("button");
    btn.className = "answer";
    btn.setAttribute("type","button");
    btn.textContent = opt.text;
    if(answers[current] === idx) btn.classList.add("selected");
    btn.addEventListener("click", ()=>{
      answers[current] = idx;
      document.querySelectorAll(".answer").forEach(el=>el.classList.remove("selected"));
      btn.classList.add("selected");
      ping(700, .06, "triangle", .08);
    });
    answersWrap.appendChild(btn);
  });
  prevBtn.disabled = current===0;
  nextBtn.textContent = (current===QUESTIONS.length-1) ? "See Result" : "Next";
  updateProgress();
}

function tallyAura(){
  // count tags
  const counts = {BUILDER:0,DREAMER:0,TRADER:0,AGENT:0};
  QUESTIONS.forEach((q, i)=>{
    const idx = answers[i];
    if(idx==null) return;
    const tag = q.a[idx].tag;
    counts[tag]++;
  });
  // pick max; tie-breaker order favor depth: BUILDER, DREAMER, TRADER, AGENT
  const order = ["BUILDER","DREAMER","TRADER","AGENT"];
  let best = order[0], bestVal = -1;
  for(const k of order){
    if(counts[k] > bestVal){ best = k; bestVal = counts[k]; }
  }
  return best;
}

function buildShareURL(auraKey){
  const gameLink = encodeURIComponent(window.location.origin + window.location.pathname);
  const baseText = AURAS[auraKey].tweetPrefix + "\\nFind out your Rialo Aura, made by @sscorpy_\\n" + decodeURIComponent(gameLink);
  const url = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(baseText);
  return url;
}

// ---- Navigation ----
startBtn.addEventListener("click", ()=>{
  hide(introScreen);
  show(quizScreen);
  renderQuestion();
  successChime();
});

prevBtn.addEventListener("click", ()=>{
  if(current>0){ current--; renderQuestion(); }
});

nextBtn.addEventListener("click", ()=>{
  // Require an answer
  if(answers[current]==null){ ping(200, .12, "square", .1); return; }
  if(current < QUESTIONS.length-1){
    current++; renderQuestion();
  } else {
    // Result
    const aura = tallyAura();
    const data = AURAS[aura];
    resultName.textContent = data.name;
    resultDesc.textContent = data.desc;
    resultImg.src = data.img;
    shareBtn.href = buildShareURL(aura);
    hide(quizScreen); show(resultScreen);
    successChime();
    setTimeout(successChime, 160); // little flourish
  }
});

replayBtn.addEventListener("click", ()=>{
  for(let i=0;i<answers.length;i++) answers[i]=null;
  current = 0;
  hide(resultScreen); show(quizScreen);
  renderQuestion();
});

// Enable audio on first user interaction on iOS
document.addEventListener('click', ()=>{
  if (audioCtx.state === 'suspended') audioCtx.resume();
},{ once:true });
