/**
 * Calculateur Simple - JavaScript
 * Projet d'apprentissage : DOM, événements, conditions, calculs
 */

// ==================== DOM Elements ====================
const screen = document.getElementById('screen');
const historyDiv = document.getElementById('history');
const buttons = document.querySelectorAll('button');

// ==================== État de l'application ====================
let currentInput = '0';      // Valeur affichée à l'écran
let previousInput = '';      // Premier nombre de l'opération
let operator = null;          // Opérateur choisi (+, -, ×, ÷)
let shouldResetScreen = false; // Indique si on doit reset l'écran avant le prochain nombre
let lastCalculation = '';     // Dernier calcul effectué (pour historique)

// ==================== Fonctions utilitaires ====================

/**
 * Met à jour l'affichage de l'écran principal
 */
function updateScreen() {
    screen.value = currentInput;
}

/**
 * Met à jour l'historique
 */
function updateHistory() {
    if (lastCalculation) {
        historyDiv.textContent = lastCalculation;
    } else {
        historyDiv.textContent = '&nbsp;';
    }
}

/**
 * Ajoute un chiffre ou un point décimal
 */
function appendNumber(number) {
    // Si on doit reset l'écran après un calcul
    if (shouldResetScreen) {
        currentInput = '';
        shouldResetScreen = false;
    }
    
    // Empêche plusieurs points décimaux
    if (number === '.' && currentInput.includes('.')) return;
    
    // Gère le cas où l'écran affiche 0
    if (currentInput === '0' && number !== '.') {
        currentInput = number;
    } else {
        currentInput += number;
    }
    
    updateScreen();
}

/**
 * Change le signe (+/-)
 */
function toggleSign() {
    const num = parseFloat(currentInput);
    if (isNaN(num)) return;
    
    currentInput = (-num).toString();
    updateScreen();
}

/**
 * Calcule le pourcentage
 */
function percentage() {
    const num = parseFloat(currentInput);
    if (isNaN(num)) return;
    
    currentInput = (num / 100).toString();
    updateScreen();
    shouldResetScreen = true;
}

/**
 * Choisit un opérateur (+, -, ×, ÷)
 */
function chooseOperator(op) {
    // Si un opérateur existe déjà, on calcule d'abord
    if (operator !== null && !shouldResetScreen) {
        calculate();
    }
    
    previousInput = currentInput;
    operator = op;
    shouldResetScreen = true;
    
    // Met à jour l'historique visuel
    lastCalculation = `${previousInput} ${getOperatorSymbol(op)}`;
    updateHistory();
}

/**
 * Retourne le symbole de l'opérateur pour l'affichage
 */
function getOperatorSymbol(op) {
    const symbols = {
        'add': '+',
        'subtract': '−',
        'multiply': '×',
        'divide': '÷'
    };
    return symbols[op] || op;
}

/**
 * Effectue le calcul selon l'opérateur stocké
 */
function calculate() {
    if (operator === null || shouldResetScreen) return;
    
    const prev = parseFloat(previousInput);
    const current = parseFloat(currentInput);
    
    if (isNaN(prev) || isNaN(current)) return;
    
    let result;
    let operationSymbol = '';
    
    switch (operator) {
        case 'add':
            result = prev + current;
            operationSymbol = '+';
            break;
        case 'subtract':
            result = prev - current;
            operationSymbol = '−';
            break;
        case 'multiply':
            result = prev * current;
            operationSymbol = '×';
            break;
        case 'divide':
            if (current === 0) {
                result = 'Erreur (division par zéro)';
            } else {
                result = prev / current;
            }
            operationSymbol = '÷';
            break;
        default:
            return;
    }
    
    // Sauvegarde le calcul dans l'historique
    if (typeof result === 'number') {
        // Arrondi à 8 décimales max
        result = Math.round(result * 100000000) / 100000000;
        lastCalculation = `${previousInput} ${operationSymbol} ${currentInput} = ${result}`;
    } else {
        lastCalculation = result;
    }
    
    // Mise à jour de l'affichage
    currentInput = result.toString();
    operator = null;
    previousInput = '';
    shouldResetScreen = true;
    
    updateScreen();
    updateHistory();
}

/**
 * Efface tout (reset complet)
 */
function clearAll() {
    currentInput = '0';
    previousInput = '';
    operator = null;
    shouldResetScreen = false;
    lastCalculation = '';
    
    updateScreen();
    updateHistory();
}

/**
 * Efface le dernier caractère
 */
function deleteLast() {
    if (currentInput === 'Erreur (division par zéro)') {
        clearAll();
        return;
    }
    
    if (currentInput.length === 1 || currentInput === '0') {
        currentInput = '0';
    } else {
        currentInput = currentInput.slice(0, -1);
    }
    
    updateScreen();
}

// ==================== Gestion des événements ====================

/**
 * Gère les clics sur les boutons
 */
buttons.forEach(button => {
    button.addEventListener('click', () => {
        // Nombre ou point décimal
        if (button.classList.contains('number')) {
            const num = button.getAttribute('data-num');
            if (num) appendNumber(num);
        }
        
        // Opérateur
        else if (button.classList.contains('operator')) {
            const op = button.getAttribute('data-op');
            if (op === 'percent') percentage();
            else if (op === 'sign') toggleSign();
            else if (op) chooseOperator(op);
        }
        
        // Égal
        else if (button.classList.contains('equals')) {
            calculate();
        }
        
        // Effacement total
        else if (button.classList.contains('clear')) {
            clearAll();
        }
        
        // Effacement dernier caractère
        else if (button.classList.contains('delete')) {
            deleteLast();
        }
    });
});

// ==================== Support clavier ====================

document.addEventListener('keydown', (e) => {
    const key = e.key;
    
    // Chiffres 0-9
    if (key >= '0' && key <= '9') {
        e.preventDefault();
        appendNumber(key);
    }
    
    // Point décimal
    if (key === '.') {
        e.preventDefault();
        appendNumber('.');
    }
    
    // Opérateurs
    if (key === '+') {
        e.preventDefault();
        chooseOperator('add');
    }
    if (key === '-') {
        e.preventDefault();
        chooseOperator('subtract');
    }
    if (key === '*') {
        e.preventDefault();
        chooseOperator('multiply');
    }
    if (key === '/') {
        e.preventDefault();
        chooseOperator('divide');
    }
    
    // Égal / Entrée
    if (key === 'Enter' || key === '=') {
        e.preventDefault();
        calculate();
    }
    
    // Effacement
    if (key === 'Escape') {
        e.preventDefault();
        clearAll();
    }
    if (key === 'Backspace') {
        e.preventDefault();
        deleteLast();
    }
    
    // Pourcentage
    if (key === '%') {
        e.preventDefault();
        percentage();
    }
});

// Initialisation
console.log('✅ Calculateur prêt !');