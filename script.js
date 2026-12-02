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
const inventoryList = document.getElementById("inventory-list");
const inventoryDetail = document.getElementById("inventory-detail");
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

// Store the player's progress in one object.
class GameState {
    constructor() {
        this.hasCodeCard = false;
        this.currentScene = "opening";
    
    }

    collectCodeCard() {
        this.hasCodeCard = true;
    }

    reset() {
        this.hasCodeCard = false;
        this.currentScene = "opening";
    }
    save() {
    const progress = {
        currentScene: this.currentScene,
        hasCodeCard: this.hasCodeCard
    };

    try {
        localStorage.setItem(
            "islandSurvivalSave",
            JSON.stringify(progress)
        );

        return true;

    } catch (error) {
        console.warn("Could not save progress:", error);
        return false;
    }
}
collectCodeCard() {
    this.hasCodeCard = true;
}
load() {
    try {
        const json = localStorage.getItem("islandSurvivalSave");

        if (json === null) {
            return false;
        }

        const progress = JSON.parse(json);

        if (!Object.hasOwn(scenes, progress.currentScene) ||
            typeof progress.hasCodeCard !== "boolean") {
            return false;
        }

        this.currentScene = progress.currentScene;
        this.hasCodeCard = progress.hasCodeCard;

        return true;

    } catch (error) {
        console.warn("Could not load saved progress:", error);
        return false;
    }
}
}

const gameState = new GameState();
const beaconCode = "4729";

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

// Match every scene to one of the four illustrations.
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

// Describe what each illustration shows.
const imageDescriptions = {
    beach: "Plane wreckage and emergency supplies on a tropical beach.",
    community: "Island residents sharing supplies and rebuilding their community.",
    beacon: "A weathered distress beacon with a keypad and antenna beside the ocean.",
    rescue: "A survivor waving toward an approaching rescue helicopter."
};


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

    // Default to ocean ambience.
    let nextAmbience = oceanSound;

    // Play jungle ambience for community scenes.
    if (jungleScenes.includes(sceneId)) {
        nextAmbience = jungleSound;
    }

    // Stop background ambience at the rescue ending.
    if (sceneId === "rescue") {
        nextAmbience = null;
    }

    // Stop the previous sound when changing environments.
    if (activeAmbience !== nextAmbience) {

        if (activeAmbience !== null) {
            activeAmbience.pause();
            activeAmbience.currentTime = 0;
        }

        activeAmbience = nextAmbience;
    }

    // Play ambience only when sound is enabled.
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



// Display the selected scene.
function showScene(sceneId) {
    const scene = scenes[sceneId];
    
    gameState.currentScene = sceneId;

      // Switch background ambience based on the scene.
    switchAmbience(sceneId);

    // Play the helicopter sound at the rescue ending.
    if (sceneId === "rescue") {
        playEffect(rescueSound);
    }

    // Change the image and its description.
    const imageName = sceneImages[sceneId];
    sceneImage.src = "images/" + imageName + ".png";
    document.querySelector("main").style.setProperty(
    "--scene-bg",
    'url("images/' + imageName + '.png")'
);
    sceneImage.alt = imageDescriptions[imageName];

    // Remember when the player finds the code card.
    if (sceneId === "shelter") {
    gameState.collectCodeCard();
}
    renderInventory();

    sceneTitle.textContent = scene.title;
    paragraph1.textContent = scene.text;
    paragraph2.textContent = scene.text2 || "";
    paragraph3.textContent = scene.text3 || "";

    // Remove the previous choices and form.
    choicesContainer.replaceChildren();
    keyboardHint.hidden = scene.choices.length === 0;
    if (sceneId === "codeEntry") {
        createCodeForm();
    }

    // Create this scene's choice buttons.
    // Create this scene's choice buttons.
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

    // Text input preserves codes that could start with zero.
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
        // Handle the form without reloading the page.
        event.preventDefault();

        const enteredCode = input.value.trim();

        if (!/^[0-9]{4}$/.test(enteredCode)) {
            message.textContent = "Please enter exactly four digits.";
            input.focus();
        } 	else if (!gameState.hasCodeCard) {
            message.textContent =
                "Find the code card first. Return to the wreckage "
                + "and build a shelter.";
        } else if (enteredCode !== beaconCode) {
            playEffect(wrongCodeSound);

            message.textContent = "Incorrect code. Check your card and try again.";
            input.focus();  
        } else {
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

    gameState.reset();
    renderInventory();
    showScene("opening");
}

restartButton.addEventListener("click", restartGame);

saveButton.addEventListener("click", function() {
    if (gameState.save()) {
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

    // Do not interfere when the player is typing in a form.
    if (
        event.target instanceof HTMLElement &&
        (event.target.matches("input, textarea, select") ||
         event.target.isContentEditable)
    ) {
        return;
    }

    // Ignore shortcuts such as Ctrl+1 and Alt+1.
    if (event.ctrlKey || event.altKey || event.metaKey ||
        event.shiftKey || event.repeat) {
        return;
    }

    // Convert keys 1, 2, and 3 into choice indexes 0, 1, and 2.
    const choiceIndex = Number(event.key) - 1;

    if (!["1", "2", "3"].includes(event.key)) {
        return;
    }

    // Find only the story choice buttons.
    const buttons = choicesContainer.querySelectorAll(":scope > button");

    if (buttons[choiceIndex]) {
        buttons[choiceIndex].click();
    }
});

// Start the game.
showScene("opening");