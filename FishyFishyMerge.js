// --- GLOBAL VARIABLES ---
let screen = 0;
let activeBubble = null;
let bubbles = [];
let nextLevel;
let score = 0;
let mergesInTurn = 0;
let comboTimer = 0;

// --- Images
let fishbg, titleScreen, settingsIcon, optionsPanel;
let credits, creditsC, done, doneC, home, homeC, track1, track1C, track2, track2C;
let start, startC, options, optionsC, homeCredits, homeCreditsC;
let fishImages = new Array(9);
let transitionFrames = new Array(13);
let crabHelpImages = new Array(9);

let currentFrame = 0;
let isPaused = false;
let transitionTarget = 4; 

// --- Music & Sound ---
let dropSound, mergeSound, menuMusic, gameMusic, clickSound, bubbleSound; 
let musicVol = 0.7;
let sfxVol = 0.7;
let currentTrack = 0; 

// --- Crab Intro ---
let tutorialStep = 0;
let crabX = -800;
let crabTargetX = 0;
let lastStepTime = 0;

// --- Game Over ---
let gameOverFrames = new Array(2);
let gameOverFrame = 0;

// --- Credits ---
let creditUI;
let showCredits = false;
let scoreFont;

// --------------------------- PRELOAD ---------------------------
function preload() {
  // --- Load Backgrounds ---
  fishbg = loadImage("data/fishbg.jpg");
  titleScreen = loadImage("data/titleScreen.jpg");
  optionsPanel = loadImage("data/optionsPanel.png");
  settingsIcon = loadImage("data/settings.png");

  // --- Settings Buttons ---
  credits = loadImage("data/credits.png");
  creditsC = loadImage("data/creditsC.png");
  done = loadImage("data/done.png");
  doneC = loadImage("data/doneClick.png");
  home = loadImage("data/home.png");
  homeC = loadImage("data/homeC.png");
  track1 = loadImage("data/track1.png");
  track1C = loadImage("data/track1C.png");
  track2 = loadImage("data/track2.png");
  track2C = loadImage("data/track2C.png");

  // --- Home Screen Buttons ---
  start = loadImage("data/start.png");
  startC = loadImage("data/startC.png");
  options = loadImage("data/options.png");
  optionsC = loadImage("data/optionsC.png");
  homeCredits = loadImage("data/homeCredits.png");
  homeCreditsC = loadImage("data/homeCreditsC.png");

  // --- Crab ---
  for (let i = 0; i < 7; i++) {
    crabHelpImages[i] = loadImage("data/crabHelp" + (i + 1) + ".png");
  }

  // --- Game Over ---
  gameOverFrames[0] = loadImage("data/gameOver1.png");
  gameOverFrames[1] = loadImage("data/gameOver2.png");

  creditUI = loadImage("data/creditUI.png");

  // --- Load Sounds ---
  menuMusic = loadSound("data/menuMusic.wav");
  gameMusic = loadSound("data/gameMusic.wav");
  clickSound = loadSound("data/click.mp3");
  dropSound = loadSound("data/drop.mp3");
  mergeSound = loadSound("data/merge.wav");
  bubbleSound = loadSound("data/bubble.mp3"); 

  // --- Initialize Arrays ---
  for (let i = 0; i < fishImages.length; i++) fishImages[i] = loadImage("data/fish" + i + ".png");
  for (let i = 0; i < transitionFrames.length; i++) transitionFrames[i] = loadImage("data/transition" + i + ".png");

  scoreFont = loadFont("data/SuperMario256.ttf");
}

// --------------------------- SETUP ---------------------------
function setup() {
  createCanvas(800, 800);
  pixelDensity(displayDensity());
  noStroke();

  crabTargetX = width / 2;
  isPaused = false;

  nextLevel = int(random(1, 3));
  spawnBubble();
}

// --------------------------- DRAW ---------------------------
function draw() {
  manageMusic(); 
  switch(screen) {
    case 0: drawHomeScreen(); break;
    case 1: drawGame(); break;
    case 2: drawGameOver(); break;
    case 3: drawTransition(); break;
    case 4: drawTutorialScreen(); break;
  }
  if (isPaused && (screen == 0 || screen == 1)) drawSettingsMenu();
  if (showCredits) drawCreditsOverlay();
}

// --------------------------- MOUSE PRESS ---------------------------
function mousePressed() {
  if (getAudioContext().state === 'suspended') {
    getAudioContext().resume();
  }

  clickSound.play();
  clickSound.amp(sfxVol);

  if (showCredits) {
    showCredits = false;
    return; 
  }

  let centerX = width/2;

  if (screen == 0) {
    if (isPaused) {
      handleSettingsClicks();
    } 
    else {
      let startY = 530; 
      let spacing = 85;  
      let creditsOffset = -15; 
      
      let sY = startY;
      let oY = startY + spacing;
      let cY = startY + (spacing * 2) + creditsOffset;

      let sW = start.width * 0.75;
      let sH = start.height * 0.75;
      let oW = options.width * 0.65;
      let oH = options.height * 0.65;
      let cW = homeCredits.width * 0.65;
      let cH = homeCredits.height * 0.65;

      // Start Button Clicked
      if (mouseX > centerX - sW/2 && mouseX < centerX + sW/2 && mouseY > sY - sH/2 && mouseY < sY + sH/2) {
        screen = 3;
        transitionTarget = 4; 
        currentFrame = 0;
        bubbleSound.play(); 
        bubbleSound.amp(sfxVol);
      } 
      // Options Button Clicked
      else if (mouseX > centerX - oW/2 && mouseX < centerX + oW/2 && mouseY > oY - oH/2 && mouseY < oY + oH/2) {
        isPaused = true;
      } 
      // Credits Button Clicked
      else if (mouseX > centerX - cW/2 && mouseX < centerX + cW/2 && mouseY > cY - cH/2 && mouseY < cY + cH/2) {
        showCredits = true;
      }
    }
  }
  else if (screen == 1) {
    if (mouseX > 25 && mouseX < 135 && mouseY > 675 && mouseY < 775) {
      isPaused = !isPaused;
    } 
    else if (isPaused) {
      handleSettingsClicks();
    }
  }
  else if (screen == 4) {
    if (tutorialStep >= 3 && tutorialStep <= 5) {
      tutorialStep++;
      lastStepTime = millis();
    }
  }
}

function handleSettingsClicks() {
  let cX = width/2;
  let cY = height/2;

  if (dist(mouseX, mouseY, cX - 100, cY + 28) < 65) {
    currentTrack = 1;
    return;
  }
  else if (dist(mouseX, mouseY, cX + 100, cY + 28) < 65) {
    currentTrack = 2;
    return;
  }
  else if (dist(mouseX, mouseY, cX + 5, cY + 80) < 45) {
    isPaused = false;
    bubbles = [];
    activeBubble = null;
    score = 0;
    
    screen = 3; 
    transitionTarget = 0; 
    currentFrame = 0; 
    bubbleSound.play(); 
    bubbleSound.amp(sfxVol);
    return;
  }
  else if (dist(mouseX, mouseY, cX + 6, cY + 140) < 45) {
    showCredits = true; 
    return;
  }
  else if (dist(mouseX, mouseY, cX + 8, cY + 230) < 60) {
    isPaused = false;
    if (screen == 0) {
      screen = 0; 
    }
    return;
  }

  handleSliderLogic(cX + 95, cY - 140, "music");
  handleSliderLogic(cX + 95, cY - 95, "sfx");
}

function handleSliderLogic(sliderCenterX, sliderCenterY, type) {
  let sliderWidth = 150;
  let halfWidth = sliderWidth / 2;
  
  if (mouseX >= sliderCenterX - halfWidth && mouseX <= sliderCenterX + halfWidth &&
      mouseY >= sliderCenterY - 15 && mouseY <= sliderCenterY + 15) {
      
    let val = constrain(map(mouseX, sliderCenterX - halfWidth, sliderCenterX + halfWidth, 0, 1), 0, 1);
    
    if (type === "music") {
      musicVol = val;
      menuMusic.amp(musicVol);
      gameMusic.amp(musicVol);
    } else {
      sfxVol = val;
    }
  }
}

function keyPressed() {
  if ((screen == 1 || screen == 2) && (key == 'r' || key == 'R')) {
    resetGame();
  }
  
  if (screen == 1 && !isPaused && key === ' ' && activeBubble != null && !activeBubble.falling) {
    dropSound.play(); 
    activeBubble.falling = true; 
    
    if (!bubbles.includes(activeBubble)) {
      bubbles.push(activeBubble);
    }
    
    activeBubble = null; 
  }
}

function resetGame() {
  bubbles = [];
  activeBubble = null;
  score = 0;
  mergesInTurn = 0;
  comboTimer = 0;
  isPaused = false;
  screen = 1; 
  spawnBubble();
}

// --------------------------- BUBBLE CLASS ---------------------------
class Bubble {
  constructor(x, y, level) {
    this.gravity = 0.4; 
    this.floorY = 675;
    this.falling = false;
    this.shouldDelete = false;
    this.velocityX = 0;
    this.velocityY = 0;
    this.aboveLineFrames = 0; 

    if (x === undefined && y === undefined && level === undefined) {
      this.x = 450;
      this.y = 100;
      this.level = int(random(0, 3));
    } else {
      this.x = x;
      this.y = y;
      this.level = level;
      this.falling = true;
    }
    this.initStats();
  }

  initStats() {
    let diameters = [55, 75, 95, 115, 135, 155, 175, 195, 215, 235];
    if (this.level >= 0 && this.level < diameters.length) {
      this.diameter = diameters[this.level];
    }

    this.radiusX = this.diameter / 2;
    this.radiusY = this.diameter / 2;

    if (this.level === 6) {
      this.radiusY = this.radiusX * 0.45; 
    }
  }

  handleInput() {
    if (!this.falling && !isPaused && screen == 1) {
      if (keyIsPressed) {
        if (key === 'a' || keyCode === LEFT_ARROW) this.x -= 5;
        if (key === 'd' || keyCode === RIGHT_ARROW) this.x += 5;
      }
      this.x = constrain(this.x, 150 + this.radiusX + 2, width - this.radiusX);
    }
  }

  applyPhysics() {
    if (!this.falling) return;

    this.velocityY += this.gravity;
    this.x += this.velocityX;
    this.y += this.velocityY;

    this.velocityX *= 0.96;
    this.velocityY *= 0.96;

    if (this.x - this.radiusX <= 150) {
      this.x = 150 + this.radiusX;
      this.velocityX = abs(this.velocityX) * 0.3; 
    }
    if (this.x + this.radiusX >= width) {
      this.x = width - this.radiusX;
      this.velocityX = -abs(this.velocityX) * 0.3;
    }
    if (this.y + this.radiusY >= this.floorY) {
      this.y = this.floorY - this.radiusY;
      this.velocityY = 0;
      this.velocityX *= 0.85; 
    }
  }

  display() {
    imageMode(CENTER);
    if (this.level >= 0 && this.level < fishImages.length) {
      image(fishImages[this.level], this.x, this.y, this.radiusX * 2, this.radiusY * 2);
    }
    imageMode(CORNER); 
  }
}

// --------------------------- EVIL PHYSICS ---------------------------
function resolveCollisions() {
  for (let sim = 0; sim < 5; sim++) {
    for (let i = 0; i < bubbles.length; i++) {
      for (let j = i + 1; j < bubbles.length; j++) {
        let b1 = bubbles[i];
        let b2 = bubbles[j];

        if (b1.shouldDelete || b2.shouldDelete) continue;

        let dx = b2.x - b1.x;
        let dy = b2.y - b1.y;
        let distance = sqrt(dx * dx + dy * dy);

        let angle = atan2(dy, dx);
        let cosA = cos(angle);
        let sinA = sin(angle);

        let r1 = (b1.radiusX * b1.radiusY) / sqrt(pow(b1.radiusY * cosA, 2) + pow(b1.radiusX * sinA, 2));
        let r2 = (b2.radiusX * b2.radiusY) / sqrt(pow(b2.radiusY * cosA, 2) + pow(b2.radiusX * sinA, 2));
        let minDistance = r1 + r2;

        if (distance < minDistance) {
          if (b1.level === b2.level && b1.level < 8) {
            b1.shouldDelete = true;
            b2.shouldDelete = true;
            continue;
          }

          let overlap = minDistance - distance;
          if (distance === 0) {
            dx = random(-1, 1);
            dy = random(-1, 1);
            distance = sqrt(dx * dx + dy * dy);
          }

          let nx = dx / distance;
          let ny = dy / distance;

          b1.x -= nx * overlap * 0.5;
          b1.y -= ny * overlap * 0.5;
          b2.x += nx * overlap * 0.5;
          b2.y += ny * overlap * 0.5;

          let rvx = b2.velocityX - b1.velocityX;
          let rvy = b2.velocityY - b1.velocityY;
          let velAlongNormal = rvx * nx + rvy * ny;

          if (velAlongNormal < 0) {
            let restitution = 0.15; 
            let impulse = -(1 + restitution) * velAlongNormal;
            impulse /= 2;

            b1.velocityX -= nx * impulse;
            b1.velocityY -= ny * impulse;
            b2.velocityX += nx * impulse;
            b2.velocityY += ny * impulse;
          }

          let slideForce = 0.18;
          if (b1.y < b2.y) {
            b1.velocityX -= nx * slideForce;
          } else {
            b2.velocityX += nx * slideForce;
          }
        }
      }
    }
  }
}

// --------------------------- SCREENS & UI ---------------------------
function drawHomeScreen() {
  imageMode(CORNER);
  image(titleScreen, 0, 0, width, height);
  
  imageMode(CENTER);
  let centerX = width / 2;

  let startY = 530;   
  let spacing = 85;   
  let creditsOffset = -15; 

  // --- START BUTTON ---
  let sW = start.width * 0.75;
  let sH = start.height * 0.75;
  let sY = startY; 
  if (mouseX > centerX - sW/2 && mouseX < centerX + sW/2 && mouseY > sY - sH/2 && mouseY < sY + sH/2) {
    image(startC, centerX, sY, sW, sH);
  } else {
    image(start, centerX, sY, sW, sH);
  }

  // --- OPTIONS BUTTON ---
  let oW = options.width * 0.65;
  let oH = options.height * 0.65;
  let oY = startY + spacing;
  if (mouseX > centerX - oW/2 && mouseX < centerX + oW/2 && mouseY > oY - oH/2 && mouseY < oY + oH/2) {
    image(optionsC, centerX, oY, oW, oH);
  } else {
    image(options, centerX, oY, oW, oH);
  }

  // --- CREDITS BUTTON ---
  let cW = homeCredits.width * 0.65;
  let cH = homeCredits.height * 0.65;
  let cY = startY + (spacing * 2) + creditsOffset; 
  if (mouseX > centerX - cW/2 && mouseX < centerX + cW/2 && mouseY > cY - cH/2 && mouseY < cY + cH/2) {
    image(homeCreditsC, centerX, cY, cW, cH);
  } else {
    image(homeCredits, centerX, cY, cW, cH);
  }

  imageMode(CORNER);
}

function drawGame() {
  background(188, 232, 183);
  drawEnvironment();
  drawPreview();

  textAlign(CENTER, CENTER);
  textFont(scoreFont);
  fill(255);
  textSize(30); 
  text(score, 75, 100);

  imageMode(CORNER);
  image(settingsIcon, 25, 675, 110, 100);

  if (screen == 1 && !isPaused) {
    handleGameLogic();
    checkSpawning();
  }

  for (let b of bubbles) {
    b.display();
  }

  if (activeBubble != null) {
    activeBubble.display();
    if (!isPaused && !activeBubble.falling && screen == 1) {
      activeBubble.handleInput();
    }
  }

  if (isPaused) {
    fill(0, 50);
    rect(0, 0, width, height);
  }

  if (comboTimer > 0 && mergesInTurn > 1) { 
    textAlign(CENTER, CENTER);
    if (mergesInTurn >= 4) fill(255, 50, 50); 
    else fill(255, 255, 0); 

    textFont(scoreFont); 
    textSize(50 + (mergesInTurn * 5)); 
    text(mergesInTurn + "x COMBO!", width/2 + 75, height/2);

    if (!isPaused && screen != 4) comboTimer--;
  }
}

function drawPreview() {
  fill(0, 50);
  ellipse(74, 261, 60, 60);
  let previewSize = 40 * 1.2;

  if (nextLevel < 9) {
    imageMode(CENTER);
    image(fishImages[nextLevel], 74, 261, previewSize, previewSize);
    imageMode(CORNER);
  }
}

function handleGameLogic() {
  if (screen == 4) return;

  for (let b of bubbles) {
    b.applyPhysics();
  }

  resolveCollisions();

  for (let i = bubbles.length - 1; i >= 0; i--) {
    let b = bubbles[i];
    if (b.shouldDelete) {
      processMerge(b, i);
      break; 
    }
  }

  for (let b of bubbles) {
    let currentSpeed = sqrt(b.velocityX * b.velocityX + b.velocityY * b.velocityY);
    
    if (b.falling && (b.y - b.radiusY) < 223 && currentSpeed < 0.25) {
      b.aboveLineFrames++;
      if (b.aboveLineFrames > 90) { 
        screen = 2; 
      }
    } else {
      b.aboveLineFrames = 0;
    }
  }
}

function drawEnvironment() {
  image(fishbg, 0, 0, width, height);
}

function drawGameOver() {
  drawGame();
  rectMode(CORNER);
  fill(10, 20, 60, 200);
  rect(0, 0, width, height);

  if (frameCount % 15 == 0) {
    gameOverFrame = (gameOverFrame + 1) % 2;
  }

  imageMode(CENTER);
  image(gameOverFrames[gameOverFrame], width/2, height/2, width, height);
  imageMode(CORNER); 
}

function manageMusic() {
  if (screen === 3 || screen === 4) {
    menuMusic.stop();
    gameMusic.stop();
    return; 
  }

  if (currentTrack === 0) {
    if (screen === 0 || screen === 2) {
      currentTrack = 2; 
    } else if (screen === 1) {
      currentTrack = 1; 
    }
  }

  if (screen === 0 || screen === 2) {
    if (!menuMusic.isPlaying() && !gameMusic.isPlaying()) {
      currentTrack = 2; 
    }
  } else if (screen === 1) {
    if (!menuMusic.isPlaying() && !gameMusic.isPlaying()) {
      currentTrack = 1; 
    }
  }

  if (currentTrack === 1) {
    if (!gameMusic.isPlaying()) {
      menuMusic.stop();
      gameMusic.loop();
      gameMusic.amp(musicVol);
    }
  } else if (currentTrack === 2) {
    if (!menuMusic.isPlaying()) {
      gameMusic.stop();
      menuMusic.loop();
      menuMusic.amp(musicVol);
    }
  }
}

// --------------------------- SETTINGS MENU ---------------------------
function drawSettingsMenu() {
  fill(0, 150);
  rectMode(CORNER);
  rect(0, 0, width, height);
  let cX = width/2;
  let cY = height/2;

  imageMode(CENTER);
  image(optionsPanel, cX, cY);

  drawSlider(cX + 95, cY - 140, musicVol, "");
  drawSlider(cX + 95, cY - 95, sfxVol, "");

  if (currentTrack == 1) {
    image(track1C, cX - 100, cY + 28, 130, 130); 
  } else {
    image(track1, cX - 100, cY + 28, 130, 130);
  }

  if (currentTrack == 2) {
    image(track2C, cX + 100, cY + 28, 130, 130);
  } else {
    image(track2, cX + 100, cY + 28, 130, 130);
  }

  if (dist(mouseX, mouseY, cX + 5, cY + 80) < 45) {
    image(homeC, cX + 5, cY + 80);
  } else {
    image(home, cX + 5, cY + 80);
  }

  if (dist(mouseX, mouseY, cX + 6, cY + 140) < 45) {
    image(creditsC, cX + 6, cY + 140);
  } else {
    image(credits, cX + 6, cY + 140);
  }
  
  if (dist(mouseX, mouseY, cX + 8, cY + 230) < 60) {
    image(doneC, cX + 8, cY + 230);
  } else {
    image(done, cX + 8, cY + 230);
  }
  imageMode(CORNER);
}

function drawTransition() {
  if (transitionTarget === 0) {
    background(188, 232, 183);
    drawEnvironment();
  } else if (currentFrame < 7) {
    drawHomeScreen();
  } else {
    background(188, 232, 183);
    drawEnvironment();

    textAlign(CENTER, CENTER);
    fill(255);
    textSize(30);
    text(score, 75, 100);
  }

  imageMode(CORNER);
  image(transitionFrames[currentFrame], 0, 0, width, height);

  if (frameCount % 3 == 0) {
    currentFrame++;
  }

  if (currentFrame >= transitionFrames.length) {
    currentFrame = 0; 
    
    screen = transitionTarget; 
    
    if (screen === 4) {
      tutorialStep = 0;
      crabX = -300;      
      lastStepTime = millis();
    }
  }
}

function spawnBubble() {
  activeBubble = new Bubble();
  activeBubble.level = nextLevel;
  activeBubble.initStats();

  if (score >= 10000) {
    nextLevel = int(random(0, 4));
  } else {
    nextLevel = int(random(0, 3));
  }
  mergesInTurn = 0;
}

// --------------------------- PROCESS MERGE ---------------------------
function processMerge(b, index) {
  bubbles.splice(index, 1); 
  for (let j = bubbles.length - 1; j >= 0; j--) {
    let partner = bubbles[j];
    if (partner.shouldDelete) {
      mergeSound.play();

      let pointsEarned = (b.level == 9) ? 1000 : (60 + (b.level * 20));
      let multiplier = mergesInTurn + 1;
      score += (pointsEarned * multiplier);

      mergesInTurn++; 
      comboTimer = 60; 

      if (b.level < 8) {
        let mX = (b.x + partner.x) / 2;
        let mY = (b.y + partner.y) / 2;
        let next = new Bubble(mX, mY, b.level + 1);
        next.velocityY = -2.0; 
        bubbles.push(next);
      }

      bubbles.splice(j, 1);
      break;
    }
  }
}

function checkSpawning() {
  if (activeBubble == null) {
    let spawnZoneClear = true;
    
    for (let b of bubbles) {
      if (b.falling && b.y < 180) {
        spawnZoneClear = false;
        break;
      }
    }
    
    if (spawnZoneClear) {
      spawnBubble();
    }
  }
}

function drawSlider(x, y, vol, label) {
  let sliderWidth = 150;
  fill(255);
  textSize(16);
  textAlign(RIGHT);
  text(label, x - 90, y + 5);

  stroke(255, 180); 
  strokeWeight(5);
  line(x - sliderWidth/2, y, x + sliderWidth/2, y);
  noStroke();

  let circleX = map(vol, 0, 1, x - sliderWidth/2, x + sliderWidth/2);
  fill(255, 255, 0); 
  ellipse(circleX, y, 20, 20);
}

function drawTutorialScreen() {
  imageMode(CORNER);
  drawGame();

  fill(10, 20, 50, 180);
  rect(0, 0, width, height);

  if (tutorialStep == 0) {
    crabX = lerp(crabX, 0, 0.07);
    image(crabHelpImages[0], crabX, 0, width, height);
    if (abs(crabX - 0) < 1) {
      tutorialStep = 1;
      lastStepTime = millis();
    }
  }
  else if (tutorialStep >= 1 && tutorialStep <= 2) {
    image(crabHelpImages[tutorialStep - 1], 0, 0, width, height);
    if (millis() - lastStepTime > 500) {
      tutorialStep++;
      lastStepTime = millis(); 
    }
  }
  else if (tutorialStep >= 3 && tutorialStep <= 5) {
    image(crabHelpImages[tutorialStep - 1], 0, 0, width, height);
  }
  else if (tutorialStep == 6) {
    image(crabHelpImages[5], 0, 0, width, height);
    if (millis() - lastStepTime > 500) {
      tutorialStep = 7;
      lastStepTime = millis();
    }
  }
  else if (tutorialStep == 7) {
    crabX += 30;
    image(crabHelpImages[6], crabX, 0, width, height);
    if (crabX > width) {
      screen = 1; 
      tutorialStep = 0; 
    }
  }
}

function drawCreditsOverlay() {
  rectMode(CORNER);
  fill(0, 150); 
  rect(0, 0, width, height);

  imageMode(CENTER);
  image(creditUI, width/2, height/2);
  imageMode(CORNER); 
}