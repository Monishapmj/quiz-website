// script.js

let currentUser = '';
let quizData = {};
let currentQuiz = null;
let currentQuestionIndex = 0;
let score = 0;
let timer = null;
let timeLeft = 10;
let userAnswers = [];

// Screen Management
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// Login Function
function login() {
    const username = document.getElementById('username').value.trim();
    if (username) {
        currentUser = username;
        document.getElementById('userDisplay').textContent = username;
        showScreen('mainMenu');
    } else {
        alert('Please enter a username to launch into space!');
    }
}

// Navigation Functions
function showMainMenu() {
    showScreen('mainMenu');
}

function showConductQuiz() {
    showScreen('conductQuiz');
}

function showAttendQuiz() {
    showScreen('attendQuiz');
}

// File Upload Handler
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (file && file.type === 'application/json') {
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const questions = JSON.parse(e.target.result);
                if (validateQuizFormat(questions)) {
                    currentQuiz = questions;
                    document.getElementById('generateLink').disabled = false;
                } else {
                    alert('Invalid quiz format! Please check the format.');
                }
            } catch (error) {
                alert('Error reading file. Please ensure it\'s a valid JSON file.');
            }
        };
        reader.readAsText(file);
    } else {
        alert('Please upload a JSON file.');
    }
}

// Validate Quiz Format
function validateQuizFormat(questions) {
    if (!Array.isArray(questions) || questions.length === 0) return false;
    
    return questions.every(q => 
        q.question && 
        Array.isArray(q.options) && 
        q.options.length >= 2 && 
        typeof q.correct === 'number' && 
        q.correct >= 0 && 
        q.correct < q.options.length
    );
}

// Generate Quiz Link
function generateQuizLink() {
    if (currentQuiz) {
        const quizId = generateQuizId();
        quizData[quizId] = currentQuiz;
        
        const linkDisplay = document.getElementById('quizLinkDisplay');
        linkDisplay.innerHTML = `
            <h3>🚀 Quiz Link Generated!</h3>
            <p>Share this Quiz ID: <span class="quiz-link">${quizId}</span></p>
            <p>Participants can use this ID to join your quiz!</p>
        `;
        linkDisplay.style.display = 'block';
    }
}

// Generate Random Quiz ID
function generateQuizId() {
    return 'SPACE-' + Math.random().toString(36).substr(2, 9).toUpperCase();
}

// Start Quiz Function
function startQuiz() {
    const quizId = document.getElementById('quizId').value.trim();
    if (quizId && quizData[quizId]) {
        currentQuiz = quizData[quizId];
        currentQuestionIndex = 0;
        score = 0;
        userAnswers = [];
        showScreen('quizScreen');
        displayQuestion();
    } else {
        alert('Invalid Quiz ID! Please check and try again.');
    }
}

// Display Current Question
function displayQuestion() {
    if (currentQuestionIndex < currentQuiz.length) {
        const question = currentQuiz[currentQuestionIndex];
        
        document.getElementById('currentQ').textContent = currentQuestionIndex + 1;
        document.getElementById('totalQ').textContent = currentQuiz.length;
        document.getElementById('questionText').textContent = question.question;
        
        const optionsContainer = document.getElementById('optionsContainer');
        optionsContainer.innerHTML = '';
        optionsContainer.className = 'options-grid';
        
        question.options.forEach((option, index) => {
            const button = document.createElement('button');
            button.className = 'option-btn';
            button.textContent = option;
            button.onclick = () => selectOption(index, button);
            optionsContainer.appendChild(button);
        });
        
        startTimer();
    } else {
        showResults();
    }
}

// Select Option
function selectOption(index, button) {
    // Remove previous selection
    document.querySelectorAll('.option-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    
    // Mark current selection
    button.classList.add('selected');
    
    // Store answer and check if correct
    userAnswers[currentQuestionIndex] = index;
    if (index === currentQuiz[currentQuestionIndex].correct) {
        score++;
    }
    
    // Stop timer and move to next question after short delay
    clearInterval(timer);
    setTimeout(() => {
        currentQuestionIndex++;
        displayQuestion();
    }, 1000);
}

// Timer Functions
function startTimer() {
    timeLeft = 10;
    updateTimerDisplay();
    
    timer = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        
        if (timeLeft <= 0) {
            clearInterval(timer);
            // Auto-move to next question if time runs out
            userAnswers[currentQuestionIndex] = -1; // Mark as no answer
            currentQuestionIndex++;
            displayQuestion();
        }
    }, 1000);
}

function updateTimerDisplay() {
    document.getElementById('timeLeft').textContent = timeLeft;
}

// Show Results
function showResults() {
    showScreen('resultsScreen');
    
    const resultsContent = document.getElementById('resultsContent');
    const percentage = Math.round((score / currentQuiz.length) * 100);
    
    if (score < 5) {
        resultsContent.innerHTML = `
            <div class="result-fail">
                <h2>🛸 OOPS! 🛸</h2>
                <div class="score-display">
                    Score: ${score}/${currentQuiz.length} (${percentage}%)
                </div>
                <p>Don't worry, space explorer! Even the best astronauts need practice. Try again and reach for the stars! 🌟</p>
            </div>
        `;
    } else {
        resultsContent.innerHTML = `
            <div class="result-success">
                <h2>🎉 CONGRATULATIONS! 🎉</h2>
                <div class="score-display">
                    Score: ${score}/${currentQuiz.length} (${percentage}%)
                </div>
                <p>Outstanding performance, space commander! You've successfully navigated through the cosmic quiz! 🚀✨</p>
            </div>
        `;
    }
}

// Initialize sample quiz data for testing
quizData['SPACE-DEMO123'] = [
    {
        question: "What is the largest planet in our solar system?",
        options: ["Earth", "Jupiter", "Mars", "Venus"],
        correct: 1
    },
    {
        question: "How many moons does Earth have?",
        options: ["0", "1", "2", "3"],
        correct: 1
    },
    {
        question: "What is the closest star to Earth?",
        options: ["Alpha Centauri", "Sirius", "The Sun", "Proxima Centauri"],
        correct: 2
    },
    {
        question: "Which planet is known as the Red Planet?",
        options: ["Venus", "Mars", "Jupiter", "Saturn"],
        correct: 1
    },
    {
        question: "What is the name of our galaxy?",
        options: ["Andromeda", "Milky Way", "Whirlpool", "Spiral Galaxy"],
        correct: 1
    },
    {
        question: "How long does it take for light from the Sun to reach Earth?",
        options: ["8 minutes", "1 hour", "1 day", "1 year"],
        correct: 0
    },
    {
        question: "Which planet has the most moons?",
        options: ["Jupiter", "Saturn", "Mars", "Neptune"],
        correct: 1
    },
    {
        question: "What is the hottest planet in our solar system?",
        options: ["Mercury", "Venus", "Mars", "Jupiter"],
        correct: 1
    },
    {
        question: "What do we call a group of stars that form a pattern?",
        options: ["Galaxy", "Nebula", "Constellation", "Solar System"],
        correct: 2
    },
    {
        question: "Which astronaut was the first person to walk on the moon?",
        options: ["Buzz Aldrin", "Neil Armstrong", "John Glenn", "Alan Shepard"],
        correct: 1
    }
];

// Add Enter key support for login
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('username').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            login();
        }
    });
    
    document.getElementById('quizId').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            startQuiz();
        }
    });
});