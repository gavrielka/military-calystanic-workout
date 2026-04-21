/**
 * COMMANDER-AI: Tactical Workout Controller
 * Handles workout data, timer, and interaction
 */

const workoutData = [
    {
        phase: 1,
        exercises: [
            { id: 'p1_1', name: 'Neck & Arm Circles', target: 'Mobility', reps: '20 Each', desc: 'Prepare joints for operational stress.' },
            { id: 'p1_2', name: 'Leg Swings', target: 'Lower Body', reps: '15 Each', desc: 'Activate hip flexors and hamstrings.' },
            { id: 'p1_3', name: 'Cat-Cow Mobility', target: 'Spine', reps: '10 Slow', desc: 'Segmental spinal movement.' }
        ]
    },
    {
        phase: 2,
        exercises: [
            { id: 'p2_1', name: 'Wide Grip Push-ups', target: 'Chest/Shoulders', reps: '40 Reps', desc: 'Controlled explosive reps.' },
            { id: 'p2_2', name: 'Pull-ups', target: 'Back/Pull', reps: '12-15 Reps', desc: 'Full range of motion, no kipping.' },
            { id: 'p2_3', name: 'Bodyweight Squats', target: 'Legs/Engine', reps: '50 Reps', desc: 'Maintain upright posture.' },
            { id: 'p2_4', name: 'Bench Dips', target: 'Triceps', reps: '20 Reps', desc: 'Drive through the palms.' }
        ]
    },
    {
        phase: 3,
        exercises: [
            { id: 'p3_1', name: 'Burpees', target: 'Full Body', reps: '20 Reps', desc: 'Max effort, combat speed.' },
            { id: 'p3_2', name: 'Mountain Climbers', target: 'Core/Cardio', reps: '50 Total', desc: 'Keep hips low and stable.' },
            { id: 'p3_3', name: 'Low Plank hold', target: 'Core/Stability', reps: '1 Minute', desc: 'Brace core, no sagging.' }
        ]
    }
];

let completedExercises = new Set();
let startTime = null;
let timerInterval = null;

// Initialize the workout
let exerciseStates = {}; // id -> 'START' | 'FINISH' | 'SECURED'

function initWorkout() {
    workoutData.forEach(phase => {
        phase.exercises.forEach(ex => {
            exerciseStates[ex.id] = 'START';
        });
    });
    renderExercises();
    setupEventListeners();
}

function renderExercises() {
    workoutData.forEach(phaseData => {
        const grid = document.getElementById(`phase-${phaseData.phase}-grid`);
        grid.innerHTML = phaseData.exercises.map((ex, index) => {
            const state = exerciseStates[ex.id];
            let btnClass = 'btn-start';
            let btnText = 'Start';
            
            if (state === 'FINISH') {
                btnClass = 'btn-finish';
                btnText = 'Finish';
            } else if (state === 'SECURED') {
                btnClass = 'btn-secured';
                btnText = 'Objective Secured';
            }

            return `
                <div class="exercise-card ${state === 'SECURED' ? 'secured' : ''}" id="card-${ex.id}">
                    <span class="exercise-number">0${index + 1} / OBJ_${ex.id.toUpperCase()}</span>
                    <h3>${ex.name}</h3>
                    <p style="font-size: 0.8rem; opacity: 0.8;">${ex.desc}</p>
                    <div class="exercise-meta">
                        <span>REPS: <strong>${ex.reps}</strong></span>
                        <span>TAG: <strong>${ex.target}</strong></span>
                    </div>
                    <button class="complete-btn ${btnClass}" onclick="handleExerciseTransition('${ex.id}')">${btnText}</button>
                </div>
            `;
        }).join('');
    });
}

function handleExerciseTransition(id) {
    const currentState = exerciseStates[id];
    
    if (currentState === 'START') {
        // Start Global Timer if it's the first one
        if (!startTime) {
            startTime = Date.now();
            startTimer();
        }
        exerciseStates[id] = 'FINISH';
    } else if (currentState === 'FINISH') {
        exerciseStates[id] = 'SECURED';
        completedExercises.add(id);
    }
    
    updateStats();
    renderExercises();
}

function completeMission() {
    if (timerInterval) clearInterval(timerInterval);
    
    const finalTime = document.getElementById('timer').innerText;
    const finalCount = completedExercises.size;
    const efficiency = Math.round((finalCount / 10) * 100);
    
    // Update Modal
    document.getElementById('final-time').innerText = finalTime;
    document.getElementById('final-count').innerText = `${finalCount}/10`;
    document.getElementById('final-efficiency').innerText = `${efficiency}%`;
    
    let feedback = "";
    if (efficiency >= 100) feedback = "ELITE PERFORMANCE. MISSION ACCOMPLISHED.";
    else if (efficiency >= 70) feedback = "MISSION SUCCESS. SOLID EFFORT.";
    else feedback = "MISSION LOGGED. PUSH HARDER NEXT TIME.";
    document.getElementById('mission-feedback').innerText = feedback;
    
    // Show Modal
    document.getElementById('results-modal').classList.add('active');
}

function resetMission() {
    // Hide Modal
    document.getElementById('results-modal').classList.remove('active');
    
    // Reset Everything
    startTime = null;
    if (timerInterval) clearInterval(timerInterval);
    document.getElementById('timer').innerText = "00:00";
    
    completedExercises.clear();
    workoutData.forEach(phase => {
        phase.exercises.forEach(ex => {
            exerciseStates[ex.id] = 'START';
        });
    });
    
    updateStats();
    renderExercises();
}

function updateStats() {
    const countEl = document.getElementById('completed-count');
    countEl.innerText = `${completedExercises.size}/10`;
    
    const intensityEl = document.getElementById('intensity');
    if (completedExercises.size > 7) {
        intensityEl.innerText = 'HIGH';
        intensityEl.style.color = 'var(--clr-accent)';
    } else if (completedExercises.size > 3) {
        intensityEl.innerText = 'MED';
        intensityEl.style.color = 'var(--clr-primary)';
    } else {
        intensityEl.innerText = 'LOW';
        intensityEl.style.color = 'var(--clr-secondary)';
    }
}

function startTimer() {
    timerInterval = setInterval(() => {
        const diff = Date.now() - startTime;
        const mins = Math.floor(diff / 60000).toString().padStart(2, '0');
        const secs = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
        document.getElementById('timer').innerText = `${mins}:${secs}`;
    }, 1000);
}

function setupEventListeners() {
    // Add any global listeners here
}

document.addEventListener('DOMContentLoaded', initWorkout);
