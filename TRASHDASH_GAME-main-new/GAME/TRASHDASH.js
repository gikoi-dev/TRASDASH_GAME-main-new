const biodegradabletrash = [
  "TRASHES/BIODEGRADABLES/apple.png",
  "TRASHES/BIODEGRADABLES/bananapeel.png",
  "TRASHES/BIODEGRADABLES/driedleaf.png",
  "TRASHES/BIODEGRADABLES/eggshells.png",
  "TRASHES/BIODEGRADABLES/fishbones.png"
];
const nonbiodegradabletrash = [
  "TRASHES/NON-BIODEGRADABLES/brokenglass.png",
  "TRASHES/NON-BIODEGRADABLES/chipswrapper.png",
  "TRASHES/NON-BIODEGRADABLES/fabrics.png",
  "TRASHES/NON-BIODEGRADABLES/plasticbag.png",
  "TRASHES/NON-BIODEGRADABLES/plasticbottle.png"
];
const hazardoustrash = [
  "TRASHES/HAZARDOUS/acid.png",
  "TRASHES/HAZARDOUS/battery.png",
  "TRASHES/HAZARDOUS/disinfectant.png",
  "TRASHES/HAZARDOUS/acidrain.png",
  "TRASHES/HAZARDOUS/syringe.png"
];
// arrays ng trash images yan nasa taas

const startBtn = document.getElementById('startbutton');
const playarea = document.querySelector('.playarea');
const binsContainer = document.querySelector('.binscontainer'); //dividers
const statscontainer = document.querySelector('.statscontainer');

let points = 0; //default stats 
let lives = 5;
const pointsDisplay = document.querySelector('.pointer');
const livesDisplay = document.querySelectorAll('.life'); //stats display
const timeDisplay = document.querySelector('.time');

let spawnerIntervalId = null;
const activeIntervals = new Set(); 
let spawnRateMs = 1000;
let fallSpeed = 1; 
let lastSpeedThreshold = 0; 

let gameTimeLeft = 30; 
let timerIntervalId = null;
let gameActive = false;
let gameState = 'idle'; 

//SETNG
const settingBtn = document.querySelector('.setting');
const settingsPanel = document.getElementById('settingsPanel');
const closeSettingsBtn = document.getElementById('closeSettings');
const musicVolumeSlider = document.getElementById('musicVolume');
const sfxVolumeSlider = document.getElementById('sfxVolume');

// AUDIO
const bgm = document.getElementById("bgm");
const clickSFX = document.getElementById("clickSFX");
const correctSFX = document.getElementById("correctSFX");
const wrongSFX = document.getElementById("wrongSFX");
const gameoverSFX = document.getElementById("gameoverSFX");


settingBtn.addEventListener('click', openSettings);
closeSettingsBtn.addEventListener('click', closeSettings);

function openSettings() {
  if (gameState === 'playing') {
    gameState = 'paused'; //pows
    if (timerIntervalId) clearInterval(timerIntervalId);
  }
  settingsPanel.style.display = 'flex';

  settingBtn.addEventListener("click", () => {
  clickSFX.currentTime = 0;
  clickSFX.play();
});

}

function closeSettings() {
  settingsPanel.style.display = 'none';
  if (gameState === 'paused') {
    gameState = 'playing'; // Resume
    timerIntervalId = setInterval(updateTimer, 1000);
  }
}

startBtn.addEventListener('click', startgame); //start button. button yan ah gian hindi image
function startgame() {
  if (spawnerIntervalId) return; //if may makita kang ganito prevention lang yon for double click
    startBtn.style.display = 'none';
    binsContainer.style.display = 'flex';
    statscontainer.style.display = 'flex';

  points = 0; 
  gameTimeLeft = 30; 
  gameActive = true;
  gameState = 'playing'; 
  fallSpeed = 1; 
  lastSpeedThreshold = 0;
  

  pointsDisplay.textContent = "POINTS: " + points;
  timeDisplay.textContent = "TIME: " + gameTimeLeft;
  
  
  playarea.style.backgroundImage = 'url(BACKROUNDS/2.png)';
  
 
  updateBackground();

  spawnerIntervalId = setInterval(spawnTrash, spawnRateMs); //si spawnerIntervalId irerepresent uulitin yung spawnTrash function every 1 second
  

  timerIntervalId = setInterval(updateTimer, 1000);

  bgm.currentTime = 0;
  bgm.play();
  bgm.volume = musicVolumeSlider.value;

  startBtn.addEventListener('click', () => {
  clickSFX.currentTime = 0;
  clickSFX.play(); 
});


}

function updateTimer() {
  if (!gameActive || gameState !== 'playing') return;
  
  gameTimeLeft--;
  timeDisplay.textContent = "TIME: " + gameTimeLeft;
  
  if (gameTimeLeft <= 0) {
    gameTimeLeft = 0;
    timeDisplay.textContent = "TIME: 0";
    gameOver();
  }
}

function spawnTrash() {
  const pool = [
    ...biodegradabletrash.map(s => ({src:s, type:'bio'})),
    ...nonbiodegradabletrash.map(s => ({src:s, type:'non'})),   //array of all arrays HAHHAHA basta trash images
    ...hazardoustrash.map(s => ({src:s, type:'haz'}))
  ];

  const pick = pool[Math.floor(Math.random() * pool.length)]; //random pick sa array ng trash images

  const img = document.createElement('img'); //set up ng falling trash image
  img.src = pick.src;
  img.className = 'fallingtrash';
  img.dataset.type = pick.type;
  img.style.position = 'absolute';
  img.style.width = '60px';
  img.style.height = '60px';
  img.style.left = (Math.random() * (playarea.clientWidth - 50)) + 'px';
  img.style.top = '-60px';
  img.style.cursor = 'grab';

  img.dataset._lifeLost = "0"; 

  playarea.appendChild(img);

  const tick = 20;
  let pos = -60;

  let fallInterval = setInterval(() => {
    if (!document.body.contains(img)) {
      clearInterval(fallInterval);
      activeIntervals.delete(fallInterval);
      return;
    }

   
    if (img._isDragging || gameState === 'paused') return;  // pause falling if dragged or game is paused

    pos += fallSpeed;
    img.style.top = pos + 'px';

    if (pos > playarea.clientHeight - 40) { //ground check if nahulog na
      clearInterval(fallInterval);
      activeIntervals.delete(fallInterval);
      if (img.dataset._lifeLost === "0") {
        img.dataset._lifeLost = "1";
        if (img.parentElement) img.remove();
        loseLife();
      } else {
        if (img.parentElement) img.remove();
      }
    }
}, tick);

  activeIntervals.add(fallInterval);
  img._fallInterval = fallInterval;

  makeDraggable(img);
}

// drag and drop function
function makeDraggable(elem) {

  elem.addEventListener('pointerdown', onPointerDown);

  function onPointerDown(e) {
    e.preventDefault();

    elem.style.zIndex = 1000;
    elem._isDragging = true;


    const rect = elem.getBoundingClientRect();
    elem._dragOffsetX = e.clientX - rect.left;
    elem._dragOffsetY = e.clientY - rect.top;


    if (elem._fallInterval) {
      clearInterval(elem._fallInterval);
      activeIntervals.delete(elem._fallInterval);
      elem._fallInterval = null;
    }

    elem.setPointerCapture(e.pointerId);


    elem.addEventListener('pointermove', onPointerMove);
    elem.addEventListener('pointerup', onPointerUp);
    elem.addEventListener('pointercancel', onPointerUp);
  }

  function onPointerMove(e) {
    if (!elem._isDragging) return;

    const areaRect = playarea.getBoundingClientRect();
    let x = e.clientX - areaRect.left - (elem._dragOffsetX || 0);
    let y = e.clientY - areaRect.top - (elem._dragOffsetY || 0);


    x = Math.max(0, Math.min(x, playarea.clientWidth - elem.clientWidth));
    y = Math.max(-80, Math.min(y, playarea.clientHeight - elem.clientHeight));

    elem.style.left = x + 'px';
    elem.style.top = y + 'px';
  }

  function onPointerUp(e) {
    if (!elem._isDragging) return;
    elem._isDragging = false;
    elem.style.zIndex = '';


    try { elem.releasePointerCapture(e.pointerId); } catch (err) {}
    elem.removeEventListener('pointermove', onPointerMove);
    elem.removeEventListener('pointerup', onPointerUp);
    elem.removeEventListener('pointercancel', onPointerUp);


    const droppedBin = getBinUnderPointer(e.clientX, e.clientY);
    if (droppedBin) {
      handleDrop(elem, droppedBin);
      return;
    }


    const tick = 20;
    let resumeInterval = setInterval(() => {
      if (!document.body.contains(elem)) {
        clearInterval(resumeInterval);
        activeIntervals.delete(resumeInterval);
        return;
      }
      if (elem._isDragging || gameState === 'paused') return;

      let top = parseFloat(elem.style.top || '0');
      top += fallSpeed;
      elem.style.top = top + 'px';

      if (top > playarea.clientHeight - 40) {
        clearInterval(resumeInterval);
        activeIntervals.delete(resumeInterval);
        if (elem.dataset._lifeLost === "0") {
          elem.dataset._lifeLost = "1";
          if (elem.parentElement) elem.remove();
          loseLife();
        } else {
          if (elem.parentElement) elem.remove();
        }
      }
    }, tick);

    activeIntervals.add(resumeInterval);
    elem._fallInterval = resumeInterval;
  }
}
function flashFeedback(isCorrect) {
    const overlay = document.getElementById("feedbackOverlay");
    overlay.style.backgroundColor = isCorrect ? "rgba(0, 255, 0, 0.5)" : "rgba(255, 0, 0, 0.5)";
    overlay.style.opacity = 1;

    setTimeout(() => {
        overlay.style.opacity = 0;
    }, 200); 
}

// functions to check the bintype under pointer
function getBinUnderPointer(clientX, clientY) {
  const binEls = Array.from(document.querySelectorAll('.bins'));
  for (const bin of binEls) {
    const r = bin.getBoundingClientRect();
    if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
      return bin;
    }
  }
  return null;
}

function handleDrop(img, bin) {       
  const binType = bin.dataset.type; 
  const trashType = img.dataset.type; 

  if (binType == trashType) {
    points += 2;
    correctSFX.currentTime = 0;
    correctSFX.play();
    flashFeedback(true);
    gameTimeLeft += 10;
    
    //correct
    bin.classList.add('bin-correct');
    img.classList.add('correctPop');
  } else {
    points = Math.max(0, points - 1);
    wrongSFX.currentTime = 0;
    wrongSFX.play();
    flashFeedback(false);
    gameTimeLeft = Math.max(0, gameTimeLeft - 5);
    
   //wrong
    bin.classList.add('bin-wrong');
    img.classList.add('wrongPop');
  }

  //scoring upd
  pointsDisplay.textContent = "POINTS: " + points;
  timeDisplay.textContent = "TIME: " + gameTimeLeft;


  checkAndApplySpeedIncrease();


  updateBackground();


  setTimeout(() => {
    bin.classList.remove('bin-correct', 'bin-wrong');
  }, 420);

  setTimeout(() => {
    if (img.parentElement) img.remove();
  }, 360);
}

function checkAndApplySpeedIncrease() {

  const threshold = Math.floor(points / 40) * 40;
  
  if (threshold > lastSpeedThreshold && threshold > 0) {

    const newThreshold = Math.floor(points / 40);
    fallSpeed = 1 + (newThreshold * 0.5);
    lastSpeedThreshold = threshold;
  }
}

function updateBackground() {

  const body = document.body;
  if (points >= 60) {
    playarea.style.backgroundImage = 'url(BACKROUNDS/3.png)';
    body.style.backgroundColor = 'rgba(176, 0, 0, 1)';
  } else if (points >= 30) {
    playarea.style.backgroundImage = 'url(BACKROUNDS/4.png)';
    body.style.backgroundColor = 'rgba(255, 230, 0, 1)';
  } else {
    playarea.style.backgroundImage = 'url(BACKROUNDS/2.png)';
    body.style.backgroundColor = 'rgba(160, 255, 250, 1)';
  }
}

// game over functions na to tsaka yung mababawasan life
function loseLife() {
  if (lives <= 0) return;
  lives--;
  if (livesDisplay[lives]) livesDisplay[lives].style.opacity = '0.2';

  if (lives <= 0) {
    gameOver();
  }
}

function gameOver() {
  gameActive = false;
  if (spawnerIntervalId) clearInterval(spawnerIntervalId);
  if (timerIntervalId) clearInterval(timerIntervalId);

  activeIntervals.forEach(interval => clearInterval(interval));
  activeIntervals.clear();

  gameoverSFX.currentTime = 0;
  gameoverSFX.play();
  bgm.pause();

  setTimeout(() => {
    alert("GAME OVER! Your score is: " + points + "  points with " + gameTimeLeft + " seconds remaining.");
    location.reload();
  }, 300);
}

musicVolumeSlider.addEventListener("input", () => {
  bgm.volume = musicVolumeSlider.value;
});

sfxVolumeSlider.addEventListener("input", () => {
  clickSFX.volume = sfxVolumeSlider.value;
  correctSFX.volume = sfxVolumeSlider.value;
  wrongSFX.volume = sfxVolumeSlider.value;
  gameoverSFX.volume = sfxVolumeSlider.value;
});

// Restart at Exit button functions toh from settings panel
const restartBtn = document.getElementById('restartGame');
const exitBtn = document.getElementById('exitGame');

if (restartBtn) restartBtn.addEventListener('click', restartGame);
if (exitBtn) exitBtn.addEventListener('click', exitGame);

function restartGame() {
  try { clickSFX.currentTime = 0; clickSFX.play(); } catch(e) {}

  
  gameActive = false;
  gameState = 'idle';
  if (spawnerIntervalId) { clearInterval(spawnerIntervalId); spawnerIntervalId = null; }
  if (timerIntervalId) { clearInterval(timerIntervalId); timerIntervalId = null; }

  activeIntervals.forEach(interval => clearInterval(interval));
  activeIntervals.clear();

  document.querySelectorAll('.fallingtrash').forEach(el => { if (el.parentElement) el.remove(); });

  points = 0;
  lives = 5;
  gameTimeLeft = 30;
  fallSpeed = 1;
  lastSpeedThreshold = 0;

  pointsDisplay.textContent = "POINTS: " + points;
  timeDisplay.textContent = "TIME: " + gameTimeLeft;

  livesDisplay.forEach(l => { l.style.opacity = '1'; });

  playarea.style.backgroundImage = 'url(BACKROUNDS/2.png)';
  bgm.pause();
  bgm.currentTime = 0;

  
  if (settingsPanel) settingsPanel.style.display = 'none';

  pointsDisplay.textContent = "POINTS: " + points;
  timeDisplay.textContent = "TIME: " + gameTimeLeft;

  gameActive = true;
  gameState = 'playing';


  spawnerIntervalId = setInterval(spawnTrash, spawnRateMs);
  timerIntervalId = setInterval(updateTimer, 1000);

  try { bgm.currentTime = 0; bgm.volume = musicVolumeSlider.value; bgm.play(); } catch (e) {}
}

function exitGame() {
  try { clickSFX.currentTime = 0; clickSFX.play(); } catch(e) {}

  gameActive = false;
  gameState = 'idle';
  if (spawnerIntervalId) { clearInterval(spawnerIntervalId); spawnerIntervalId = null; }
  if (timerIntervalId) { clearInterval(timerIntervalId); timerIntervalId = null; }
  activeIntervals.forEach(interval => clearInterval(interval));
  activeIntervals.clear();
  bgm.pause();
  bgm.currentTime = 0;

  // Exit display toh kapag pinindot yung exit button
  const exitHtml = `
    <video autoplay muted loop playsinline style="position:fixed;top:0;left:0;width:100%;height:100%;object-fit:cover;z-index:1;pointer-events:none;">
      <source src="SOUNDS/67116-521253275_small.mp4" type="video/mp4">
    </video>
    <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;position:fixed;top:0;left:0;width:100%;height:100%;z-index:2;pointer-events:auto;">
      <div style="width:100%;max-width:640px;background:linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.02));border:1px solid rgba(255,255,255,0.06);backdrop-filter: blur(8px);box-shadow:0 8px 30px rgba(15,15,15,0.45);padding:28px;border-radius:14px;color:#fff;text-align:center;">
        <h1 style="margin:0 0 8px;font-size:28px;letter-spacing:0.4px;">Thanks for playing TRASHDASH!</h1>
        <p style="margin:0 0 18px;font-size:15px;opacity:0.95;">We hope you had fun sorting the trash. You can close this tab, or restart the game below.</p>
        <div style="display:flex;gap:12px;justify-content:center;margin-top:8px;flex-wrap:wrap;">
          <button id="exitRestartBtn" style="background:#f1c40f;border:none;color:#0b0b0b;padding:10px 16px;border-radius:8px;cursor:pointer;font-weight:700;box-shadow:0 6px 14px rgba(241,196,15,0.14);">Back to Game</button>
        </div>
      </div>
    </div>
  `;

  try {
    window.open('', '_self');
    window.close();
    setTimeout(() => {
      if (!window.closed) {
        document.body.innerHTML = exitHtml;
        const closeBtn = document.getElementById('exitCloseBtn');
        const restartBtnLocal = document.getElementById('exitRestartBtn');
        if (closeBtn) closeBtn.addEventListener('click', () => { try { window.open('', '_self'); window.close(); } catch(e){} });
        if (restartBtnLocal) restartBtnLocal.addEventListener('click', () => { location.reload(); });
      }
    }, 200);
  } catch (err) {
    document.body.innerHTML = exitHtml;
    const closeBtn = document.getElementById('exitCloseBtn');
    const restartBtnLocal = document.getElementById('exitRestartBtn');
    if (closeBtn) closeBtn.addEventListener('click', () => { try { window.open('', '_self'); window.close(); } catch(e){} });
    if (restartBtnLocal) restartBtnLocal.addEventListener('click', () => { location.reload(); });
  }
}
