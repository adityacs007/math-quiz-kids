document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const screens = {
        setup: document.getElementById('setup-screen'),
        game: document.getElementById('game-screen'),
        end: document.getElementById('end-screen')
    };
    
    const elements = {
        modeSelect: document.getElementById('mode-select'),
        userMinutes: document.getElementById('user-minutes'),
        minusTime: document.getElementById('minus-time'),
        plusTime: document.getElementById('plus-time'),
        startBtn: document.getElementById('start-btn'),
        timerDisplay: document.getElementById('timer-display'),
        scoreDisplay: document.getElementById('score-display'),
        questionText: document.getElementById('question-text'),
        ansInput: document.getElementById('ans-input'),
        submitBtn: document.getElementById('submit-btn'),
        feedbackArea: document.getElementById('feedback-area'),
        finalScore: document.getElementById('final-score'),
        restartBtn: document.getElementById('restart-btn')
    };

    // Game State
    let state = {
        timer: null,
        secondsLeft: 0,
        score: 0,
        currentAnswer: 0
    };

    // Event Listeners
    elements.minusTime.addEventListener('click', () => {
        let val = parseInt(elements.userMinutes.value);
        if (val > 1) elements.userMinutes.value = val - 1;
    });

    elements.plusTime.addEventListener('click', () => {
        let val = parseInt(elements.userMinutes.value);
        if (val < 60) elements.userMinutes.value = val + 1;
    });

    elements.startBtn.addEventListener('click', startGame);
    
    elements.submitBtn.addEventListener('click', checkAnswer);
    
    elements.ansInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') checkAnswer();
    });

    elements.restartBtn.addEventListener('click', showSetup);

    // Functions
    function switchScreen(screenName) {
        Object.values(screens).forEach(s => s.classList.remove('active'));
        screens[screenName].classList.add('active');
    }

    function showSetup() {
        switchScreen('setup');
    }

    function startGame() {
        const mins = parseInt(elements.userMinutes.value);
        if (isNaN(mins) || mins <= 0) return;

        // Reset state
        state.score = 0;
        state.secondsLeft = mins * 60;
        
        // Update UI
        updateScoreDisplay();
        elements.feedbackArea.classList.remove('show');
        elements.ansInput.value = '';
        
        switchScreen('game');
        
        // Start loop
        updateClockDisplay();
        generateQuestion();
        
        clearInterval(state.timer);
        state.timer = setInterval(() => {
            state.secondsLeft--;
            updateClockDisplay();
            if (state.secondsLeft <= 0) {
                endGame();
            }
        }, 1000);
    }

    function updateClockDisplay() {
        const m = Math.floor(state.secondsLeft / 60);
        const s = state.secondsLeft % 60;
        elements.timerDisplay.innerText = 
            (m < 10 ? "0" + m : m) + ":" + (s < 10 ? "0" + s : s);
        
        // Visual warning when time is low
        if (state.secondsLeft <= 10) {
            elements.timerDisplay.style.color = '#E74C3C';
            elements.timerDisplay.classList.add('pulse');
        } else {
            elements.timerDisplay.style.color = 'var(--primary)';
            elements.timerDisplay.classList.remove('pulse');
        }
    }

    function updateScoreDisplay() {
        elements.scoreDisplay.innerText = `⭐ ${state.score}`;
    }

    function generateQuestion() {
        const mode = elements.modeSelect.value;
        let n1, n2;

        if (mode === "mult") {
            const tables = [2, 6, 7, 8, 9, 10];
            n1 = tables[Math.floor(Math.random() * tables.length)];
            n2 = Math.floor(Math.random() * 11);
            state.currentAnswer = n1 * n2;
            elements.questionText.innerText = `${n1} × ${n2} =`;
        } else {
            n1 = Math.floor(Math.random() * 81) + 10;
            n2 = Math.floor(Math.random() * 81) + 10;
            if (Math.random() > 0.5) {
                state.currentAnswer = n1 + n2;
                elements.questionText.innerText = `${n1} + ${n2} =`;
            } else {
                if (n1 < n2) { [n1, n2] = [n2, n1]; } // Swap to avoid negative
                state.currentAnswer = n1 - n2;
                elements.questionText.innerText = `${n1} - ${n2} =`;
            }
        }
        
        elements.ansInput.value = "";
        // Focus input after a short delay for mobile keyboards
        setTimeout(() => elements.ansInput.focus(), 100);
    }

    function checkAnswer() {
        if (!elements.ansInput.value) return;
        
        const val = parseInt(elements.ansInput.value);
        const f = elements.feedbackArea;
        
        f.classList.remove('show', 'correct', 'incorrect');
        // Trigger reflow
        void f.offsetWidth;
        
        if (val === state.currentAnswer) {
            state.score++;
            updateScoreDisplay();
            f.textContent = "Yay! Correct! 🌟";
            f.classList.add('show', 'correct');
            
            // Generate next question immediately
            setTimeout(generateQuestion, 1000);
        } else {
            const currentQ = elements.questionText.innerText;
            f.innerHTML = `Oops! ${currentQ} <b>${state.currentAnswer}</b>.<br>Let's try another!`;
            f.classList.add('show', 'incorrect');
            
            setTimeout(generateQuestion, 2500);
        }
        
        elements.ansInput.value = '';
    }

    function endGame() {
        clearInterval(state.timer);
        elements.finalScore.innerText = state.score;
        switchScreen('end');
    }
});
