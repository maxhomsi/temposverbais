document.addEventListener('DOMContentLoaded', () => {
    // --- 1. ELEMENTOS DO DOM ---
    const startScreen = document.getElementById('start-screen');
    const quizScreen = document.getElementById('quiz-screen');
    const endScreen = document.getElementById('end-screen');
    const startButton = document.getElementById('start-button');
    const resetButton = document.getElementById('reset-button');
    const questionCounterEl = document.getElementById('question-counter');
    const scoreCounterEl = document.getElementById('score-counter');
    const sentenceTextEl = document.getElementById('sentence-text');
    const optionsContainer = document.getElementById('options-container');
    const correctSentenceDisplay = document.getElementById('correct-sentence-display');
    const tenseDisplay = document.getElementById('tense-display');
    const finalScoreEl = document.getElementById('final-score');
    const finalMessageEl = document.getElementById('final-message');
    const confettiCanvas = document.getElementById('confetti-canvas');
    const confettiCannon = confetti.create(confettiCanvas, { resize: true });

    // --- 2. ESTADO DO JOGO ---
    let score = 0;
    let questionIndex = 0;
    let currentQuizQuestions = [];
    const TOTAL_QUESTIONS = 10;
    let speech = new SpeechSynthesisUtterance();
    speech.lang = "pt-BR";
    speech.rate = 0.9;

    // --- 3. FUNÇÕES DO JOGO ---

    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    function startGame() {
        score = 0;
        questionIndex = 0;
        shuffleArray(questions.simpleVerbs);
        shuffleArray(questions.compoundVerbs);
        shuffleArray(questions.tenseIdentification);
        const simple = questions.simpleVerbs.slice(0, 7);
        const compound = questions.compoundVerbs.slice(0, 1);
        const identification = questions.tenseIdentification.slice(0, 2);
        currentQuizQuestions = [...simple, ...compound, ...identification];
        shuffleArray(currentQuizQuestions);
        startScreen.classList.remove('active');
        endScreen.classList.remove('active');
        quizScreen.classList.add('active');
        displayNextQuestion();
    }

    function displayNextQuestion() {
        resetState();
        const currentQuestion = currentQuizQuestions[questionIndex];
        questionCounterEl.textContent = `Pergunta: ${questionIndex + 1}/${TOTAL_QUESTIONS}`;
        scoreCounterEl.textContent = `Acertos: ${score}`;
        sentenceTextEl.textContent = currentQuestion.sentence;
        const uniqueOptions = [...new Set(currentQuestion.options)];
        shuffleArray(uniqueOptions);
        uniqueOptions.forEach(option => {
            const button = document.createElement('button');
            button.innerText = option;
            button.classList.add('btn', 'option-btn');
            button.addEventListener('click', selectAnswer);
            optionsContainer.appendChild(button);
        });
    }

    function resetState() {
        correctSentenceDisplay.classList.remove('visible');
        tenseDisplay.classList.remove('visible');
        while (optionsContainer.firstChild) {
            optionsContainer.removeChild(optionsContainer.firstChild);
        }
    }

    function selectAnswer(e) {
        const selectedButton = e.target;
        const currentQuestion = currentQuizQuestions[questionIndex];
        const correctAnswer = currentQuestion.correct;
        const isCorrect = selectedButton.innerText === correctAnswer;
        
        if (isCorrect) {
            score++;
            selectedButton.classList.add('correct');
        } else {
            selectedButton.classList.add('incorrect');
        }
        
        Array.from(optionsContainer.children).forEach(button => {
            if (button.innerText === correctAnswer) {
                button.classList.add('correct');
            }
            button.disabled = true;
        });
        
        // --- LÓGICA ATUALIZADA PARA EXIBIR O TEXTO E FALAR APENAS A FRASE ---
        let sentenceToDisplay = correctAnswer;
        if (currentQuestion.sentence.includes('___')) {
            sentenceToDisplay = currentQuestion.sentence.replace('___', `<strong>${correctAnswer}</strong>`);
        }
        
        correctSentenceDisplay.innerHTML = sentenceToDisplay;
        tenseDisplay.textContent = `Tempo Verbal: ${currentQuestion.tense}`;
        
        correctSentenceDisplay.classList.add('visible');
        tenseDisplay.classList.add('visible');

        // Prepara a fala APENAS com a frase ou a resposta correta
        const textToSpeak = correctSentenceDisplay.textContent;
        speak(textToSpeak.replace(/<[^>]*>/g, '')); // Remove tags HTML antes de falar

        // Aguarda 3 segundos antes de avançar para a próxima pergunta
        setTimeout(() => {
            questionIndex++;
            if (questionIndex < TOTAL_QUESTIONS) {
                displayNextQuestion();
            } else {
                endGame();
            }
        }, 4500); 
    }

    function endGame() {
        quizScreen.classList.remove('active');
        endScreen.classList.add('active');
        finalScoreEl.textContent = `Você acertou ${score} de ${TOTAL_QUESTIONS} perguntas.`;

        if (score === TOTAL_QUESTIONS) {
            finalMessageEl.textContent = "Parabéns!!! Acertou todas!!!";
            fireConfetti();
        } else if (score >= 7) {
            finalMessageEl.textContent = "Quase lá, está na média mas pode melhorar!";
        } else {
            finalMessageEl.textContent = "O que aconteceu? Vamos tentar de novo?";
        }
    }

    function speak(text) {
        window.speechSynthesis.cancel();
        speech.text = text;
        window.speechSynthesis.speak(speech);
    }
    
    function fireConfetti() {
        confettiCannon({ particleCount: 200, spread: 90, origin: { y: 0.6 } });
    }

    // --- ESTILO ADICIONAL (para não precisar mudar o CSS) ---
    const style = document.createElement('style');
    style.innerHTML = `
        #tense-display {
            font-size: 1.2rem;
            color: #555;
            font-family: var(--font-handwriting);
            margin-top: -15px;
            visibility: hidden;
            font-style: italic;
        }
        #tense-display.visible {
            visibility: visible;
            animation: fadeIn 0.5s;
        }
        #correct-sentence-display strong {
            color: var(--green-color);
        }
    `;
    document.head.appendChild(style);

    // --- EVENT LISTENERS ---
    startButton.addEventListener('click', startGame);
    resetButton.addEventListener('click', startGame);
});