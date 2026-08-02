let currentSlide = 0;
const totalSlides = 4;
const CORRECT_PASSWORD = "112026";
const SLIDE_INTERVAL = 7000; // ၇ စက္ကန့်တစ်ခါ သီချင်း Rhythm နဲ့ ကွက်တိ ပြောင်းပါမည်
let autoSlideTimer = null;

const passwordOverlay = document.getElementById('passwordOverlay');
const passwordInput = document.getElementById('passwordInput');
const errorMsg = document.getElementById('errorMsg');
const bgMusic = document.getElementById('bgMusic');
const musicToggle = document.getElementById('musicToggle');
const slides = document.querySelectorAll('.slide-page');
const deckContainer = document.getElementById('deckContainer');
const headerBar = document.getElementById('headerBar');

// Shooting Star & Night Sky Canvas
const canvas = document.getElementById('starCanvas');
const ctx = canvas.getContext('2d');
let stars = [];
let shootingStars = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Star {
    constructor() { this.reset(); }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 1.8 + 0.2;
        this.alpha = Math.random();
        this.speed = Math.random() * 0.01 + 0.005;
    }
    update() {
        this.alpha += this.speed;
        if (this.alpha > 1 || this.alpha < 0) this.speed = -this.speed;
    }
    draw() {
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.abs(this.alpha)})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

class ShootingStar {
    constructor() {
        this.x = Math.random() * canvas.width * 0.8;
        this.y = Math.random() * canvas.height * 0.4;
        this.length = Math.random() * 80 + 50;
        this.speed = Math.random() * 10 + 6;
        this.opacity = 1;
    }
    update() {
        this.x += this.speed;
        this.y += this.speed * 0.5;
        this.opacity -= 0.015;
    }
    draw() {
        ctx.strokeStyle = `rgba(56, 189, 248, ${this.opacity})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - this.length, this.y - this.length * 0.5);
        ctx.stroke();
    }
}

for (let i = 0; i < 150; i++) stars.push(new Star());

function triggerShootingStar() {
    shootingStars.push(new ShootingStar());
}

function animateStars() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    stars.forEach(star => { star.update(); star.draw(); });
    
    shootingStars.forEach((s, idx) => {
        s.update();
        s.draw();
        if (s.opacity <= 0) shootingStars.splice(idx, 1);
    });

    requestAnimationFrame(animateStars);
}
animateStars();

// Passcode Unlock
function unlockPresentation() {
    if (passwordInput.value.trim() === CORRECT_PASSWORD) {
        passwordOverlay.classList.add('hidden');
        playMusic();
        triggerSlideAnimations(0);
        startAutoSlide();
    } else {
        errorMsg.classList.add('show');
        passwordInput.value = '';
        setTimeout(() => errorMsg.classList.remove('show'), 3000);
    }
}

function playMusic() {
    bgMusic.volume = 0.6; // အသံ ပမာဏ
    
    // သီချင်းရဲ့ Chorus အပိုင်း (စက္ကန့် ၅၀) ကနေ စတင်ဖွင့်ရန်
    if (bgMusic.currentTime < 50) {
        bgMusic.currentTime = 50; 
    }

    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
        playPromise.then(() => {
            musicToggle.classList.remove('muted');
        }).catch(err => {
            musicToggle.classList.add('muted');
        });
    }
}
    

function toggleAudio() {
    if (bgMusic.paused) {
        bgMusic.play();
        musicToggle.classList.remove('muted');
    } else {
        bgMusic.pause();
        musicToggle.classList.add('muted');
    }
}

// Auto Slide Changer
function startAutoSlide() {
    stopAutoSlide();
    autoSlideTimer = setInterval(() => {
        if (currentSlide < totalSlides - 1) {
            currentSlide++;
            updateSlideUI();
        } else {
            stopAutoSlide(); // Ending slide ရောက်လျှင် အလိုအလျောက် ရပ်ပါမည်
        }
    }, SLIDE_INTERVAL);
}

function stopAutoSlide() {
    if (autoSlideTimer) clearInterval(autoSlideTimer);
}

// Typewriter Function
function runTypewriter(element, callback) {
    const fullText = element.getAttribute('data-text');
    element.textContent = '';
    element.classList.remove('done');
    let index = 0;

    function typeChar() {
        if (index < fullText.length) {
            element.textContent += fullText.charAt(index);
            index++;
            setTimeout(typeChar, 50);
        } else {
            element.classList.add('done');
            if (callback) callback();
        }
    }
    typeChar();
}

function triggerSlideAnimations(slideIdx) {
    const slide = slides[slideIdx];
    const heading = slide.querySelector('.typewriter-heading');
    const lines = slide.querySelectorAll('.reveal-line');

    lines.forEach(l => l.classList.remove('visible'));

    if (heading) {
        runTypewriter(heading, () => {
            lines.forEach(el => {
                const delay = parseInt(el.getAttribute('data-delay')) || 200;
                setTimeout(() => el.classList.add('visible'), delay);
            });
        });
    }

    // Ending Slide Sequence Trigger
    if (slideIdx === 3) {
        // ၁။ ကြယ်ကြွေ Animation ကို ဖန်တီးပေးခြင်း
        setTimeout(() => triggerShootingStar(), 800);
        setTimeout(() => triggerShootingStar(), 1500);

        // ၂။ စာပိုဒ်ဖတ်ပြီးပါက Background Blur နှင့် Final Cinematic Screen သို့ အလိုအလျောက် ပြောင်းလဲခြင်း
        setTimeout(() => {
            document.body.classList.add('blur-bg');
            document.getElementById('letterBlock').classList.add('fade-out');
            deckContainer.classList.add('border-off');
            headerBar.classList.add('fade-out');

            setTimeout(() => {
                document.getElementById('finalEndingScreen').classList.add('show');
            }, 800);

        }, 5500);
    }
}

function updateSlideUI() {
    slides.forEach((s, idx) => s.classList.toggle('active', idx === currentSlide));
    triggerSlideAnimations(currentSlide);
}