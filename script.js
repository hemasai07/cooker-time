class TimerApp {
    constructor() {
        // UI Elements
        this.presetsGrid = document.getElementById('presetsGrid');
        this.timerDisplay = document.getElementById('timerDisplay');
        this.activeItemName = document.getElementById('activeItemName');
        this.timeDisplay = document.getElementById('timeDisplay');
        this.progressRing = document.getElementById('progressRing');
        this.startPauseBtn = document.getElementById('startPauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.closeTimerBtn = document.getElementById('closeTimerBtn');

        this.whistleDisplay = document.getElementById('whistleCountDisplay');
        this.minusWhistleBtn = document.getElementById('minusWhistle');
        this.plusWhistleBtn = document.getElementById('plusWhistle');

        // State
        this.timeLeft = 0;
        this.totalTime = 0;
        this.interval = null;
        this.isRunning = false;
        this.whistles = 0;

        // Constants (Circle Circumference)
        this.circumference = 2 * Math.PI * 110;
        this.progressRing.style.strokeDasharray = `${this.circumference} ${this.circumference}`;
        this.progressRing.style.strokeDashoffset = this.circumference; // Start full or empty? Let's start full.

        this.init();
    }

    init() {
        // Event Listeners for Presets
        document.querySelectorAll('.preset-card').forEach(card => {
            card.addEventListener('click', () => {
                if (card.id === 'customPresetBtn') {
                    this.startCustomTimer();
                } else {
                    const food = card.dataset.food;
                    const time = parseInt(card.dataset.time, 10);
                    const name = card.querySelector('h3').innerText;
                    this.startPreset(name, time);
                }
            });
        });

        // Controls

        this.resetBtn.addEventListener('click', () => this.resetTimer());
        this.closeTimerBtn.addEventListener('click', () => this.returnToMenu());

        // Whistles
        this.minusWhistleBtn.addEventListener('click', () => {
            if (this.whistles > 0) this.whistles--;
            this.updateWhistleDisplay();
        });
        this.plusWhistleBtn.addEventListener('click', () => {
            this.whistles++;
            this.updateWhistleDisplay();
        });
    }

    startPreset(name, time) {
        this.activeItemName.innerText = `Cooking ${name}`;
        this.totalTime = time;
        this.timeLeft = time;
        this.whistles = 0;
        this.updateWhistleDisplay();

        // Reset States
        this.timerDisplay.classList.remove('timer-finished');
        this.startPauseBtn.onclick = () => this.toggleTimer(); // Restore original handler
        this.startPauseBtn.innerText = "Start";
        this.startPauseBtn.classList.replace('secondary', 'primary');

        this.presetsGrid.classList.add('hidden');
        this.timerDisplay.classList.remove('hidden');

        this.updateDisplay();
        this.setProgress(1); // Full circle
    }

    startCustomTimer() {
        // For now, let's just default custom to 10 mins as a placeholder
        // TODO: Add input for custom time
        this.startPreset("Custom", 600);
    }

    toggleTimer() {
        if (this.isRunning) {
            this.pause();
        } else {
            this.start();
        }
    }

    start() {
        if (this.timeLeft <= 0) return;

        this.isRunning = true;
        this.startPauseBtn.innerText = "Pause";
        this.startPauseBtn.classList.replace('primary', 'secondary'); // Visual feedback

        // Use AudioContext or just simple intervals for now.
        // Precision is key, so we use Date.now() correction? 
        // For distinct seconds, simple interval is fine for a cooker timer.

        this.interval = setInterval(() => {
            this.timeLeft--;
            this.updateDisplay();

            const progress = this.timeLeft / this.totalTime;
            this.setProgress(progress);

            if (this.timeLeft <= 0) {
                this.timerFinished();
            }
        }, 1000);
    }

    pause() {
        this.isRunning = false;
        this.startPauseBtn.innerText = "Start";
        this.startPauseBtn.classList.replace('secondary', 'primary');
        clearInterval(this.interval);
    }

    resetTimer() {
        this.pause();
        this.timeLeft = this.totalTime;
        this.updateDisplay();
        this.setProgress(1);
    }

    returnToMenu() {
        this.resetTimer();
        this.timerDisplay.classList.add('hidden');
        this.presetsGrid.classList.remove('hidden');
    }

    timerFinished() {
        this.pause();
        this.timeLeft = 0;
        this.updateDisplay();
        this.setProgress(0);
        this.playAlarm();

        // Premium Visual Feedback
        this.timerDisplay.classList.add('timer-finished');
        this.timeDisplay.innerText = "DONE";
        this.startPauseBtn.innerText = "Finish";

        // Allow user to click finish to reset
        this.startPauseBtn.onclick = () => this.returnToMenu();
    }

    updateDisplay() {
        const minutes = Math.floor(this.timeLeft / 60);
        const seconds = this.timeLeft % 60;
        this.timeDisplay.innerText = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    setProgress(percent) {
        const offset = this.circumference - (percent * this.circumference);
        this.progressRing.style.strokeDashoffset = offset;
    }

    updateWhistleDisplay() {
        this.whistleDisplay.innerText = this.whistles;
    }

    playAlarm() {
        // Simple Beep using AudioContext
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(440, audioCtx.currentTime); // A4
        oscillator.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.1);

        gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1);

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 1);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    const app = new TimerApp();
});
