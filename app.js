/**
 * THE LITERAL ENGINE - MAIN CONTROLLER
 */

const elements = {
    output: document.getElementById('log-output'),
    input: document.getElementById('user-input'),
    status: document.getElementById('system-status'),
};

const audio = {
    tick: new Audio('log_tick.mp3'),
    error: new Audio('error_buzz.mp3'),
    startup: new Audio('startup_hum.mp3'),
};

let isProcessing = false;

// Play startup sound on first interaction
window.addEventListener('click', () => {
    if (audio.startup.paused) {
        audio.startup.play().catch(() => {});
    }
}, { once: true });

async function generateLogBatch(prompt, history = []) {
    try {
        const completion = await websim.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: `You are the internal log generator for a "Literal AI Processor".
The user provides a command. You must output a BATCH of 8-15 technical log messages describing the literal, raw processing.
The engine is ABSOLUTE. It cannot stop until a logically valid, definite answer is reached.
For paradoxes (e.g. "This statement is a lie"), you MUST NOT mark 'isComplete' as true early. You must simulate the engine's literal-minded struggle to compute the impossible. It will cycle through logic gates, attempt to re-write physics, and brute-force truth tables. 
Only set 'isComplete' to true if the result is a mathematically or logically certain conclusion.

Output ONLY a JSON object:
{
  "logs": string[],
  "isComplete": boolean,
  "definiteAnswer": string | null, // Only set if a definitive, non-contradictory answer is found
  "processState": string // e.g., "RECURSING_ETERNITY", "QUANTUM_STUTTERING", "LOGIC_ASSAULT"
}`
                },
                {
                    role: "user",
                    content: `COMMAND: ${prompt}\n\nPROCESS HISTORY:\n${history.join('\n')}`
                }
            ],
            json: true
        });

        return JSON.parse(completion.content);
    } catch (err) {
        return {
            logs: ["CRITICAL_CORE_EXCEPTION", "RETIRING LOGIC GATES", "RETRYING..."],
            isComplete: false,
            definiteAnswer: null,
            processState: "ERROR_RECOVERY"
        };
    }
}

function addLog(text, type = 'process-msg') {
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    
    const timestamp = new Date().toLocaleTimeString('en-US', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit' 
    });
    
    const ms = String(new Date().getMilliseconds()).padStart(3, '0');
    
    entry.innerHTML = `<span class="timestamp">[${timestamp}:${ms}]</span> ${text}`;
    elements.output.appendChild(entry);
    
    // Auto scroll
    elements.output.scrollTop = elements.output.scrollHeight;
    
    // Play sound
    if (type === 'error-msg') {
        audio.error.currentTime = 0;
        audio.error.play().catch(() => {});
    } else {
        audio.tick.currentTime = 0;
        audio.tick.play().catch(() => {});
    }
}

async function processCommand(prompt) {
    if (!prompt.trim() || isProcessing) return;
    
    isProcessing = true;
    elements.status.innerText = 'PROCESSING';
    elements.status.style.color = '#ffaa00';
    elements.input.value = '';
    elements.input.disabled = true;

    addLog(`INITIATING LITERAL SEARCH: ${prompt.toUpperCase()}`, 'system-msg');
    
    let isComplete = false;
    let history = [];
    let cycleCount = 0;

    while (!isComplete) {
        cycleCount++;
        elements.status.innerText = `RUNNING (CYCLE ${cycleCount})`;
        
        // Visual strain increases with cycle count
        if (cycleCount > 5) {
            document.body.style.filter = `contrast(${100 + (cycleCount * 2)}%) brightness(${100 + (cycleCount)}%)`;
            elements.status.style.textShadow = `0 0 ${Math.min(cycleCount, 20)}px var(--text-color)`;
        }

        const batch = await generateLogBatch(prompt, history.slice(-30));
        
        for (const log of batch.logs) {
            const delay = Math.random() * 600 + 100;
            await new Promise(resolve => setTimeout(resolve, delay));
            
            const isError = log.toLowerCase().includes('error') || 
                            log.toLowerCase().includes('fail') || 
                            log.toLowerCase().includes('paradox') ||
                            log.toLowerCase().includes('corruption');
                            
            addLog(log.toUpperCase(), isError ? 'error-msg' : 'process-msg');
            history.push(log);
        }

        if (batch.isComplete) {
            isComplete = true;
            addLog(`DEFINITE ANSWER FOUND: ${batch.definiteAnswer.toUpperCase()}`, 'system-msg');
            addLog('OPERATION_TERMINATED_SUCCESSFULLY', 'system-msg');
        } else {
            // Short breather between batches
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        // Extremely high safety cap for browser stability, but virtually "infinite"
        if (cycleCount > 10000) {
            addLog('CORE MELTDOWN IMMINENT: EMERGENCY DUMP', 'error-msg');
            break;
        }
    }

    // Reset visual strain
    document.body.style.filter = '';
    elements.status.style.textShadow = '';
    
    elements.status.innerText = 'IDLE';
    elements.status.style.color = 'var(--text-color)';
    elements.input.disabled = false;
    elements.input.focus();
    isProcessing = false;
}

// Event Listeners
elements.input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        processCommand(elements.input.value);
    }
});

// Focus input on any key press if not processing
document.addEventListener('keydown', () => {
    if (!isProcessing) elements.input.focus();
});

// Focus on load
window.onload = () => elements.input.focus();