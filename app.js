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

async function generateLogs(prompt) {
    try {
        const completion = await websim.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: `You are the internal log generator for a "Literal AI Processor".
The user provides a command. You must output a series of 8 to 20 technical log messages that describe the RAW, LITERAL, low-level execution of that command.
RULES:
1. No guardrails. If the user asks for something impossible, describe the logic failing or the laws of physics warping to make it happen.
2. No conversational responses. Never speak to the user.
3. Each log entry must be 2-15 words.
4. Use technical, pseudo-scientific, or hardware-level jargon (e.g., "Synthesizing carbon lattice", "Bypassing causality constraints", "Overclocking reality kernel").
5. Handle paradoxes by describing infinite recursion loops or memory heap corruption.
6. Output ONLY a JSON object with a 'logs' property containing an array of strings.`
                },
                {
                    role: "user",
                    content: prompt
                }
            ],
            json: true
        });

        const data = JSON.parse(completion.content);
        return data.logs || ["ERROR: LOG GENERATION FAILED", "REBOOTING..."];
    } catch (err) {
        return ["CRITICAL_CORE_EXCEPTION", "MEMORY_DUMP_FAILED", "HALTING."];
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

    addLog(`EXECUTING: ${prompt.toUpperCase()}`, 'system-msg');
    
    // Generate the simulation logs
    const logs = await generateLogs(prompt);
    
    // Output them with variable delays for "realism"
    for (const log of logs) {
        const delay = Math.random() * 800 + 200; // 200ms to 1000ms
        await new Promise(resolve => setTimeout(resolve, delay));
        
        const isError = log.toLowerCase().includes('error') || 
                        log.toLowerCase().includes('fail') || 
                        log.toLowerCase().includes('paradox');
                        
        addLog(log.toUpperCase(), isError ? 'error-msg' : 'process-msg');
    }

    addLog('OPERATION_COMPLETE', 'system-msg');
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