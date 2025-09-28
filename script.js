const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultsScreen = document.getElementById('results-screen');

const startBtn = document.getElementById('start-btn');
const nextBtn = document.getElementById('next-btn');
const restartBtn = document.getElementById('restart-btn');

const loadingIndicator = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');

const categorySelect = document.getElementById('category-select');
const difficultySelect = document.getElementById('difficulty-select');

const questionNumberEl = document.getElementById('question-number');
const scoreEl = document.getElementById('score');
const timerEl = document.getElementById('timer');
const questionTextEl = document.getElementById('question-text');
const answersContainer = document.getElementById('answers-container');
const finalScoreEl = document.getElementById('final-score');

let questions = [];
let currentQuestionIndex = 0;
let score = 0;
let timer;
let timeLeft = 15;


async function populateCategories() {
    try {
        const response = await fetch('https://opentdb.com/api_category.php');
        const data = await response.json();
        data.trivia_categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            categorySelect.appendChild(option);
        });
    } catch (error) {
        console.error('Failed to load categories:', error);
        errorMessage.textContent = 'Could not load question categories.';
        errorMessage.classList.remove('hidden');
    }
}


async function fetchQuestions() {
    const category = categorySelect.value;
    const difficulty = difficultySelect.value;
    let apiUrl = `https://opentdb.com/api.php?amount=10&type=multiple`;
    if (category) apiUrl += `&category=${category}`;
    if (difficulty) apiUrl += `&difficulty=${difficulty}`;

    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const data = await response.json();

        if (data.response_code !== 0) {
            throw new Error('No questions found for the selected options. Please try a different combination.');
        }

        questions = data.results.map(question => {
            const formattedQuestion = {
                question: question.question,
                answers: [...question.incorrect_answers, question.correct_answer],
                correctAnswer: question.correct_answer
            };
            
            formattedQuestion.answers.sort(() => Math.random() - 0.5);
            return formattedQuestion;
        });
    } catch (error) {
        console.error('Error fetching questions:', error);
        throw error;
    }
}


async function startQuiz() {
    loadingIndicator.classList.remove('hidden');
    errorMessage.classList.add('hidden');
    startBtn.disabled = true;

    try {
        await fetchQuestions();

        currentQuestionIndex = 0;
        score = 0;
        scoreEl.textContent = score;
        startScreen.classList.add('hidden');
        quizScreen.classList.remove('hidden');
        resultsScreen.classList.add('hidden');
        displayQuestion();

    } catch (error) {
        errorMessage.textContent = error.message;
        errorMessage.classList.remove('hidden');
    } finally {
        loadingIndicator.classList.add('hidden');
        startBtn.disabled = false;
    }
}


function displayQuestion() {
    resetState();
    if (currentQuestionIndex < questions.length) {
        const currentQuestion = questions[currentQuestionIndex];
        questionNumberEl.textContent = currentQuestionIndex + 1;
        questionTextEl.innerHTML = currentQuestion.question;

        currentQuestion.answers.forEach(answer => {
            const button = document.createElement('button');
            button.innerHTML = answer;
            button.classList.add('answer-btn', 'w-full', 'p-4', 'text-left', 'bg-gray-100', 'dark:bg-gray-600', 'hover:bg-indigo-100', 'dark:hover:bg-indigo-700', 'rounded-lg', 'border-2', 'border-transparent', 'focus:outline-none', 'focus:ring-2', 'focus:ring-indigo-500');
            button.addEventListener('click', selectAnswer);
            answersContainer.appendChild(button);
        });
        startTimer();
    } else {
        showResults();
    }
}


function startTimer() {
    timeLeft = 15;
    timerEl.textContent = `${timeLeft}s`;
    timer = setInterval(() => {
        timeLeft--;
        timerEl.textContent = `${timeLeft}s`;
        if (timeLeft <= 5) {
            timerEl.classList.add('text-red-500');
        }
        if (timeLeft <= 0) {
            clearInterval(timer);
            showCorrectAnswer();
            answersContainer.classList.add('disabled');
            nextBtn.classList.remove('hidden');
        }
    }, 1000);
}


function resetState() {
    clearInterval(timer);
    timerEl.classList.remove('text-red-500');
    nextBtn.classList.add('hidden');
    while (answersContainer.firstChild) {
        answersContainer.removeChild(answersContainer.firstChild);
    }
    answersContainer.classList.remove('disabled');
}


function selectAnswer(e) {
    clearInterval(timer);
    const selectedBtn = e.target;
    const isCorrect = selectedBtn.innerHTML === questions[currentQuestionIndex].correctAnswer;

    if (isCorrect) {
        score++;
        scoreEl.textContent = score;
        selectedBtn.classList.add('correct');
    } else {
        selectedBtn.classList.add('incorrect');
        showCorrectAnswer();
    }

    answersContainer.classList.add('disabled');
    nextBtn.classList.remove('hidden');
}


function showCorrectAnswer() {
    Array.from(answersContainer.children).forEach(button => {
        if (button.innerHTML === questions[currentQuestionIndex].correctAnswer) {
            button.classList.add('correct');
        }
    });
}


function showResults() {
    quizScreen.classList.add('hidden');
    resultsScreen.classList.remove('hidden');
    finalScoreEl.textContent = `${score}/${questions.length}`;
}


startBtn.addEventListener('click', startQuiz);

nextBtn.addEventListener('click', () => {
    currentQuestionIndex++;
    displayQuestion();
});

restartBtn.addEventListener('click', () => {
    resultsScreen.classList.add('hidden');
    startScreen.classList.remove('hidden');
});

document.addEventListener('DOMContentLoaded', populateCategories);

