"use strict";

// Find the HTML elements that display the game.
const sceneTitle = document.getElementById("scene-title");
const paragraph1 = document.getElementById("paragraph1");
const paragraph2 = document.getElementById("paragraph2");
const paragraph3 = document.getElementById("paragraph3");
const choicesContainer = document.getElementById("choices");
const restartButton = document.getElementById("restart-btn");
const saveButton = document.getElementById("save-btn");
const loadButton = document.getElementById("load-btn");
const saveMessage = document.getElementById("save-message");
const sceneImage = document.getElementById("scene-image");
const imageTooltip = document.getElementById("image-tooltip");
const inventoryList = document.getElementById("inventory-list");
const inventoryDetail = document.getElementById("inventory-detail");
const journalList = document.getElementById("journal-list");
const healthDisplay = document.getElementById("health-display");
const scoreDisplay = document.getElementById("score-display");
const timerDisplay = document.getElementById("timer-display");
const cookieStatus = document.getElementById("cookie-status");

const buttonClickSound = new Audio("audio/buttonclick.mp3");
buttonClickSound.volume = 0.35;
const oceanSound = new Audio("audio/oceanambience.mp3");
const jungleSound = new Audio("audio/jungleambience.mp3");
const wrongCodeSound = new Audio("audio/wrongcode.mp3");
const beaconSuccessSound = new Audio("audio/beaconsuccess.mp3");
const rescueSound = new Audio("audio/rescuesound.mp3");
const soundToggle = document.getElementById("sound-toggle");
const keyboardHint = document.getElementById("keyboard-hint");

let soundEnabled = true;

oceanSound.loop = true;
jungleSound.loop = true;

// Background ambience
oceanSound.volume = 1.0;
jungleSound.volume = 0.55;

// Gameplay sound effects
wrongCodeSound.volume = 0.7;
beaconSuccessSound.volume = 0.8;
rescueSound.volume = 1.0;
const allSounds = [
    buttonClickSound,
    oceanSound,
    jungleSound,
    wrongCodeSound,
    beaconSuccessSound,
    rescueSound
];
let activeAmbience = null;

// Cookie helper functions
function setCookie(name, value, days = 7) {
    const maxAge = days * 24 * 60 * 60;
    document.cookie =
        `${encodeURIComponent(name)}=${encodeURIComponent(String(value))}; max-age=${maxAge}; path=/; SameSite=Lax`;
}

function getCookie(name) {
    const target = `${encodeURIComponent(name)}=`;
    const parts = document.cookie ? document.cookie.split("; ") : [];
    for (const part of parts) {
        if (part.startsWith(target)) {
            return decodeURIComponent(part.slice(target.length));
        }
    }
    return null;
}

// Class 2: Tracks player health and survival score.
class SurvivalStats {
    constructor(health = 100, score = 0) {
        this.health = health;
        this.score = score;
    }

    adjustHealth(delta) {
        this.health = Math.max(0, Math.min(100, this.health + delta));
    }

    addScore(points) {
        this.score = Math.max(0, this.score + points);
    }

    reset() {
        this.health = 100;
        this.score = 0;
    }
}

// Class 3: Tracks visited scenes in the Survival Journal.
class SurvivalJournal {
    constructor(entries = []) {
        this.entries = Array.isArray(entries) ? [...entries] : [];
    }

    recordScene(sceneId, sceneTitleText) {
        const alreadyLogged = this.entries.some((entry) => entry.sceneId === sceneId);
        if (!alreadyLogged) {
            this.entries.push({
                sceneId,
                title: sceneTitleText,
                step: this.entries.length + 1
            });
        }
    }

    reset() {
        this.entries = [];
    }
}

// Class 4: Manages countdown ticks (setInterval) and timeout consequence (setTimeout).
class BeaconCountdown {
    constructor() {
        this.intervalId = null;
        this.timeoutId = null;
        this.remainingSeconds = 0;
    }

    start(seconds, onTick, onExpire) {
        this.clear();
        this.remainingSeconds = seconds;

        if (typeof onTick === "function") {
            onTick(this.remainingSeconds);
        }

        this.intervalId = window.setInterval(() => {
            this.remainingSeconds -= 1;
            if (this.remainingSeconds > 0 && typeof onTick === "function") {
                onTick(this.remainingSeconds);
            } else if (this.remainingSeconds <= 0) {
                this.remainingSeconds = 0;
                if (typeof onTick === "function") {
                    onTick(0);
                }
                this.clearIntervalOnly();
            }
        }, 1000);

        this.timeoutId = window.setTimeout(() => {
            this.clear();
            if (typeof onExpire === "function") {
                onExpire();
            }
        }, seconds * 1000);
    }

    clearIntervalOnly() {
        if (this.intervalId !== null) {
            window.clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }

    clear() {
        this.clearIntervalOnly();
        if (this.timeoutId !== null) {
            window.clearTimeout(this.timeoutId);
            this.timeoutId = null;
        }
        this.remainingSeconds = 0;
    }
}

// Class 1: Store the player's progress and coordinate helper objects.
class GameState {
    constructor() {
        this.hasCodeCard = false;
        this.currentScene = "opening";
        this.stats = new SurvivalStats(100, 0);
        this.journal = new SurvivalJournal([]);
    }

    collectCodeCard() {
        if (!this.hasCodeCard) {
            this.hasCodeCard = true;
            this.stats.addScore(25);
        }
    }

    reset() {
        this.hasCodeCard = false;
        this.currentScene = "opening";
        this.stats.reset();
        this.journal.reset();
    }

    save() {
        const progress = {
            currentScene: this.currentScene,
            hasCodeCard: this.hasCodeCard,
            health: this.stats.health,
            score: this.stats.score,
            journalEntries: this.journal.entries
        };

        try {
            localStorage.setItem(
                "islandSurvivalSave",
                JSON.stringify(progress)
            );
            setCookie("lastSavedScene", this.currentScene, 7);
            return true;
        } catch (error) {
            console.warn("Could not save progress:", error);
            return false;
        }
    }

    load() {
        try {
            const json = localStorage.getItem("islandSurvivalSave");
            if (json === null) {
                return false;
            }

            const progress = JSON.parse(json);
            if (
                !Object.hasOwn(scenes, progress.currentScene) ||
                typeof progress.hasCodeCard !== "boolean"
            ) {
                return false;
            }

            this.currentScene = progress.currentScene;
            this.hasCodeCard = progress.hasCodeCard;
            this.stats.health =
                typeof progress.health === "number" ? progress.health : 100;
            this.stats.score =
                typeof progress.score === "number" ? progress.score : 0;
            this.journal = new SurvivalJournal(
                Array.isArray(progress.journalEntries) ? progress.journalEntries : []
            );
            return true;
        } catch (error) {
            console.warn("Could not load saved progress:", error);
            return false;
        }
    }
}

const gameState = new GameState();
const beaconCountdown = new BeaconCountdown();
const beaconCode = "4729";

const sceneScoreDeltas = {
    inland: 10,
    supplies: 20,
    offer: 15,
    guide: 30,
    leader: 30,
    beach: 10,
    shelter: 20,
    beacon: 15,
    codeCard: 15,
    signal: 35,
    rescue: 50
};

const endingScenes = ["guide", "leader", "rescue"];

// These 13 scenes follow the README flowchart.
const scenes = {
    // Scene 1
    opening: {
        title: "You Wake on the Beach",
        text: "Waves wash against the wreckage of your plane.",
        text2: "You have survived, but you do not recognize the island.",
        text3: "A narrow trail leads inland, while scattered supplies "
            + "lie farther along the beach.",
        choices: [
            { label: "Search inland", nextScene: "inland" },
            { label: "Search the beach", nextScene: "beach" }
        ]
    },

    // Scene 2
    inland: {
        title: "The Island Community",
        text: "Following the trail, you discover a small community.",
        text2: "The residents offer you water and explain that the storm "
            + "damaged their supplies.",
        text3: "They ask if you will help recover "
            + "what washed onto the shore.",
        choices: [
            { label: "Offer to help", nextScene: "supplies" },
            { label: "Return to the beach", nextScene: "beach" }
        ]
    },

    // Scene 3
    supplies: {
        title: "Recovering Supplies",
        text: "You spend the afternoon carrying food, tools, and "
            + "materials above the tide line.",
        text2: "Working alongside the residents earns their trust.",
        text3: "As evening approaches, they invite you to join them.",
        choices: [
            { label: "Accept their invitation", nextScene: "offer" }
        ]
    },

    // Scene 4
    offer: {
        title: "A Place to Stay",
        text: "The community offers you a permanent home.",
        text2: "They need someone to encourage residents during difficult times "
            + "and someone to organize rebuilding efforts.",
        text3: "You can stay and help, or continue searching for rescue.",
        choices: [
            { label: "Offer spiritual encouragement", nextScene: "guide" },
            { label: "Lead the rebuilding effort", nextScene: "leader" },
            { label: "Look for rescue", nextScene: "beach" }
        ]
    },

    // Scene 5: ending
    guide: {
        title: "Ending: Spiritual Guide",
        text: "You choose to stay and serve the community through prayer, "
            + "encouragement, and listening.",
        text2: "Over time, the island becomes your home,",
        text3: "and the people come to know you as a trusted spiritual guide.",
        choices: []
    },

    // Scene 6: ending
    leader: {
        title: "Ending: Community Leader",
        text: "You organize teams to rebuild shelters, protect supplies, "
            + "and prepare for future storms.",
        text2: "Your willingness to work alongside everyone earns their respect.",
        text3: "You build a new life as a community leader.",
        choices: []
    },

    // Scene 7
    beach: {
        title: "An Emergency Kit",
        text: "Among the wreckage, you find an emergency kit with "
            + "a flashlight, rope, and a waterproof container.",
        text2: "You can use the supplies to build shelter",
        text3: "or continue searching downshore.",
        choices: [
            { label: "Build a shelter", nextScene: "shelter" },
            { label: "Search downshore", nextScene: "beacon" }
        ]
    },

    // Scene 8
    shelter: {
        title: "Shelter and a Clue",
        text: "After building a shelter, you open the waterproof container.",
        text2: "Inside is a card labeled DISTRESS BEACON. "
            + "Its activation code is 4729.",
        text3: "You keep the card and notice an antenna farther down the beach.",
        choices: [
            { label: "Take the card to the beacon", nextScene: "codeCard" }
        ]
    },

    // Scene 9
    beacon: {
        title: "The Distress Beacon",
        text: "You discover a distress beacon beside a weathered antenna.",
        text2: "Its power light still works,",
        text3: "but the control panel requires a four-digit activation code.",
        choices: [
            { label: "Use the control panel", nextScene: "codeEntry" }
        ]
    },

    // Scene 10
    codeCard: {
        title: "Ready to Send a Signal",
        text: "You reach the beacon with the code card.",
        text2: "The antenna appears intact,",
        text3: "and the control panel is waiting for the four-digit activation code.",
        choices: [
            { label: "Enter the activation code", nextScene: "codeEntry" }
        ]
    },

    // Scene 11
    codeEntry: {
        title: "Activate the Beacon",
        text: "Enter the four-digit code from the emergency kit's card.",
        text2: "If you have not found the card, return to the wreckage",
        text3: "and build a shelter to examine the supplies.",
        choices: [
            { label: "Return for the clue", nextScene: "beach" }
        ]
    },

    // Scene 12
    signal: {
        title: "Distress Signal Sent",
        text: "The beacon flashes green.",
        text2: "A message confirms that your distress signal has been transmitted.",
        text3: "You move onto the open beach where rescuers can see you.",
        choices: [
            { label: "Wait on the open beach", nextScene: "rescue" }
        ]
    },

    // Scene 13: ending
    rescue: {
        title: "Ending: Rescued",
        text: "Hours later, you hear a helicopter approaching.",
        text2: "You wave from the open beach as the rescue crew spots you.",
        text3: "Thanks to your search and the working beacon, "
            + "you are finally heading home.",
        choices: []
    }
};

// Match every scene to an illustration name.
const sceneImages = {
    opening: "opening",
    inland: "community",
    supplies: "supplies",
    offer: "offer",
    guide: "guide",
    leader: "leader",
    beach: "beach-wreckage",
    shelter: "shelter",
    beacon: "beacon",
    codeCard: "code-card",
    codeEntry: "code-entry",
    signal: "signal",
    rescue: "rescue"
};

// Provide descriptions for all image keys so alt and hover tooltips stay populated.
const imageDescriptions = {
    opening: "Plane wreckage and emergency supplies on a tropical beach.",
    beach: "Plane wreckage and emergency supplies on a tropical beach.",
    community: "Island residents sharing supplies and rebuilding their community.",
    supplies: "Recovering food, tools, and materials above the high tide line.",
    offer: "Community members gathered to discuss staying or seeking rescue.",
    guide: "A peaceful island gathering with a trusted spiritual guide.",
    leader: "Islanders rebuilding shelters and preparing for future storms.",
    "beach-wreckage": "Scattered emergency supplies and debris along the shoreline.",
    shelter: "A makeshift coastal shelter beside a waterproof supply container.",
    beacon: "A weathered distress beacon with a keypad and antenna beside the ocean.",
    "code-card": "A waterproof distress beacon card showing the four-digit code.",
    "code-entry": "The beacon control panel waiting for a four-digit activation code.",
    signal: "The distress beacon flashing a green signal toward the sky.",
    rescue: "A survivor waving toward an approaching rescue helicopter."
};

// Hover & focus tooltip logic for scene image
function showImageTooltip() {
    if (!imageTooltip || !sceneImage) {
        return;
    }
    const currentKey = sceneImages[gameState.currentScene] || "opening";
    const description =
        imageDescriptions[currentKey] ||
        sceneImage.alt ||
        "Island survival scene illustration.";
    imageTooltip.textContent = `Scene view: ${description}`;
    imageTooltip.hidden = false;
}

function hideImageTooltip() {
    if (!imageTooltip) {
        return;
    }
    imageTooltip.hidden = true;
}

if (sceneImage) {
    sceneImage.addEventListener("mouseenter", showImageTooltip);
    sceneImage.addEventListener("mouseleave", hideImageTooltip);
    sceneImage.addEventListener("focus", showImageTooltip);
    sceneImage.addEventListener("blur", hideImageTooltip);
}

// Render health, score, and cookie status
function renderStatsAndCookies() {
    if (healthDisplay) {
        healthDisplay.textContent = `Health: ${gameState.stats.health}`;
    }
    if (scoreDisplay) {
        scoreDisplay.textContent = `Score: ${gameState.stats.score}`;
    }
    if (cookieStatus) {
        const lastEnding = getCookie("lastEnding");
        cookieStatus.textContent = lastEnding
            ? `Last Ending (Cookie): ${lastEnding}`
            : "Last Ending (Cookie): None yet";
    }
}

// Render Survival Journal
function renderJournal() {
    if (!journalList) {
        return;
    }

    journalList.replaceChildren();

    if (gameState.journal.entries.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.textContent = "No scenes logged yet.";
        journalList.appendChild(emptyItem);
        return;
    }

    gameState.journal.entries.forEach((entry) => {
        const li = document.createElement("li");
        li.textContent = `${entry.step}. ${entry.title}`;
        journalList.appendChild(li);
    });
}

// Inventory display
function renderInventory() {
    if (!inventoryList || !inventoryDetail) {
        return;
    }

    inventoryList.replaceChildren();
    inventoryDetail.textContent = "";

    if (!gameState.hasCodeCard) {
        const emptyMessage = document.createElement("li");
        emptyMessage.textContent = "No items collected yet.";
        inventoryList.appendChild(emptyMessage);
        return;
    }

    const item = document.createElement("li");
    const viewCardButton = document.createElement("button");

    viewCardButton.type = "button";
    viewCardButton.textContent = "View Code Card";

    viewCardButton.addEventListener("click", function() {
        inventoryDetail.textContent =
            "DISTRESS BEACON card — Activation code: " + beaconCode;
    });

    item.appendChild(viewCardButton);
    inventoryList.appendChild(item);
}

function playEffect(sound) {
    if (!soundEnabled) {
        return;
    }
    sound.currentTime = 0;

    sound.play().catch(function(error) {
        console.warn("Sound could not play:", error);
    });
}

/* Sound On/Off button */
soundToggle.addEventListener("click", function() {
    soundEnabled = !soundEnabled;

    soundToggle.textContent =
        soundEnabled ? "Sound On" : "Sound Off";

    soundToggle.setAttribute(
        "aria-pressed",
        String(!soundEnabled)
    );

    if (!soundEnabled) {
        allSounds.forEach(function(sound) {
            sound.pause();
            sound.currentTime = 0;
        });
    } else if (activeAmbience !== null) {
        activeAmbience.play().catch(function(error) {
            console.warn("Could not resume ambience:", error);
        });
    }
});

/* Switch background audio based on the current scene */
function switchAmbience(sceneId) {
    const jungleScenes = [
        "inland",
        "supplies",
        "offer",
        "guide",
        "leader"
    ];

    let nextAmbience = oceanSound;

    if (jungleScenes.includes(sceneId)) {
        nextAmbience = jungleSound;
    }

    if (sceneId === "rescue") {
        nextAmbience = null;
    }

    if (activeAmbience !== nextAmbience) {
        if (activeAmbience !== null) {
            activeAmbience.pause();
            activeAmbience.currentTime = 0;
        }

        activeAmbience = nextAmbience;
    }

    if (
        soundEnabled &&
        activeAmbience !== null &&
        activeAmbience.paused
    ) {
        activeAmbience.play().catch(function(error) {
            console.warn("Ambience could not play:", error);
        });
    }
}

function updateTimerDisplay(secondsLeft, active = true) {
    if (!timerDisplay) {
        return;
    }
    if (!active) {
        timerDisplay.hidden = true;
        timerDisplay.textContent = "";
        return;
    }
    timerDisplay.hidden = false;
    timerDisplay.textContent = `Beacon Window: ${secondsLeft}s`;
}

// Display the selected scene.
function showScene(sceneId) {
    const scene = scenes[sceneId];
    if (!scene) {
        return;
    }

    // Clear any active countdown whenever leaving a timed scene.
    beaconCountdown.clear();
    updateTimerDisplay(0, false);

    gameState.currentScene = sceneId;

    if (sceneScoreDeltas[sceneId]) {
        gameState.stats.addScore(sceneScoreDeltas[sceneId]);
    }

    if (endingScenes.includes(sceneId)) {
        setCookie("lastEnding", scene.title, 30);
    }

    switchAmbience(sceneId);

    if (sceneId === "rescue") {
        playEffect(rescueSound);
    }

    const imageName = sceneImages[sceneId] || "opening";
    sceneImage.src = "images/" + imageName + ".png";
    document.querySelector("main").style.setProperty(
        "--scene-bg",
        'url("images/' + imageName + '.png")'
    );
    sceneImage.alt = imageDescriptions[imageName] || scene.title;
    hideImageTooltip();

    if (sceneId === "shelter") {
        gameState.collectCodeCard();
    }

    gameState.journal.recordScene(sceneId, scene.title);

    renderStatsAndCookies();
    renderInventory();
    renderJournal();

    sceneTitle.textContent = scene.title;
    paragraph1.textContent = scene.text;
    paragraph2.textContent = scene.text2 || "";
    paragraph3.textContent = scene.text3 || "";

    choicesContainer.replaceChildren();
    keyboardHint.hidden = scene.choices.length === 0;

    if (sceneId === "codeEntry") {
        createCodeForm();
        beaconCountdown.start(
            30,
            (secondsLeft) => {
                updateTimerDisplay(secondsLeft, true);
            },
            () => {
                // Consequence when countdown expires: lose health & return to beach.
                playEffect(wrongCodeSound);
                gameState.stats.adjustHealth(-20);
                gameState.stats.addScore(-10);
                renderStatsAndCookies();
                showScene("beach");
                saveMessage.textContent =
                    "Time ran out at the beacon! You lost 20 health and fell back to the beach.";
            }
        );
    }

    scene.choices.forEach(function(choice) {
        if (
            sceneId === "codeEntry" &&
            gameState.hasCodeCard &&
            choice.nextScene === "beach"
        ) {
            return;
        }

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = choice.label;

        button.addEventListener("click", function() {
            playEffect(buttonClickSound);
            showScene(choice.nextScene);
        });

        choicesContainer.appendChild(button);
    });

    sceneTitle.tabIndex = -1;
    sceneTitle.focus();
}

// Create the beacon's code-entry form.
function createCodeForm() {
    const form = document.createElement("form");
    form.id = "code-form";
    form.noValidate = true;

    const label = document.createElement("label");
    label.htmlFor = "beacon-code";
    label.textContent = "Four-digit activation code:";

    const input = document.createElement("input");
    input.id = "beacon-code";
    input.type = "text";
    input.inputMode = "numeric";
    input.autocomplete = "off";
    input.setAttribute("aria-describedby", "code-message");

    const submitButton = document.createElement("button");
    submitButton.type = "submit";
    submitButton.textContent = "Activate Beacon";

    const message = document.createElement("p");
    message.id = "code-message";
    message.setAttribute("role", "status");

    form.append(label, input, submitButton, message);

    form.addEventListener("submit", function(event) {
        event.preventDefault();

        const enteredCode = input.value.trim();

        if (!/^[0-9]{4}$/.test(enteredCode)) {
            message.textContent = "Please enter exactly four digits.";
            input.focus();
        } else if (!gameState.hasCodeCard) {
            message.textContent =
                "Find the code card first. Return to the wreckage "
                + "and build a shelter.";
        } else if (enteredCode !== beaconCode) {
            playEffect(wrongCodeSound);
            gameState.stats.adjustHealth(-10);
            renderStatsAndCookies();
            message.textContent =
                "Incorrect code (-10 health). Check your card and try again.";
            input.focus();
        } else {
            beaconCountdown.clear();
            updateTimerDisplay(0, false);
            playEffect(beaconSuccessSound);
            showScene("signal");
        }
    });

    choicesContainer.appendChild(form);
}

// Restart both the story and the player's collected clue after confirmation.
function restartGame() {
    const confirmed = window.confirm(
        "Are you sure you want to restart the story? Your current progress will be lost."
    );

    if (!confirmed) {
        return;
    }

    beaconCountdown.clear();
    gameState.reset();
    saveMessage.textContent = "";
    renderStatsAndCookies();
    renderInventory();
    renderJournal();
    showScene("opening");
}

restartButton.addEventListener("click", restartGame);

saveButton.addEventListener("click", function() {
    if (gameState.save()) {
        renderStatsAndCookies();
        saveMessage.textContent = "Progress saved successfully!";
    } else {
        saveMessage.textContent = "Could not save progress.";
    }
});

loadButton.addEventListener("click", function() {
    if (gameState.load()) {
        showScene(gameState.currentScene);
        saveMessage.textContent = "Saved progress loaded!";
    } else {
        saveMessage.textContent = "No valid saved progress found.";
    }
});

// Allow players to select story choices using number keys.
document.addEventListener("keydown", function(event) {
    if (
        event.target instanceof HTMLElement &&
        (event.target.matches("input, textarea, select") ||
         event.target.isContentEditable)
    ) {
        return;
    }

    if (event.ctrlKey || event.altKey || event.metaKey ||
        event.shiftKey || event.repeat) {
        return;
    }

    const choiceIndex = Number(event.key) - 1;

    if (!["1", "2", "3"].includes(event.key)) {
        return;
    }

    const buttons = choicesContainer.querySelectorAll(":scope > button");

    if (buttons[choiceIndex]) {
        buttons[choiceIndex].click();
    }
});

// Start the game.
showScene("opening");