"use strict";

// Find the HTML elements that display the game.
const sceneTitle = document.getElementById("scene-title");
const storyText = document.getElementById("story-text");
const choicesContainer = document.getElementById("choices");
const restartButton = document.getElementById("restart-btn");
const sceneImage = document.getElementById("scene-image");

// Track whether the player has found the code card.
let hasCodeCard = false;
const beaconCode = "4729";

// These 13 scenes follow the README flowchart.
const scenes = {
    // Scene 1
    opening: {
        title: "You Wake on the Beach",
        text: "Waves wash against the wreckage of your plane. "
            + "You have survived, but you do not recognize the island. "
            + "A narrow trail leads inland, while scattered supplies "
            + "lie farther along the beach.",
        choices: [
            { label: "Search inland", nextScene: "inland" },
            { label: "Search the beach", nextScene: "beach" }
        ]
    },

    // Scene 2
    inland: {
        title: "The Island Community",
        text: "Following the trail, you discover a small community. "
            + "The residents offer you water and explain that the storm "
            + "damaged their supplies. They ask if you will help recover "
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
            + "materials above the tide line. Working alongside the "
            + "residents earns their trust. As evening approaches, "
            + "they invite you to join them.",
        choices: [
            { label: "Accept their invitation", nextScene: "offer" }
        ]
    },

    // Scene 4
    offer: {
        title: "A Place to Stay",
        text: "The community offers you a permanent home. They need "
            + "someone to encourage residents during difficult times "
            + "and someone to organize rebuilding efforts. "
            + "You can stay and help, or continue searching for rescue.",
        choices: [
            { label: "Offer spiritual encouragement", nextScene: "guide" },
            { label: "Lead the rebuilding effort", nextScene: "leader" },
            { label: "Look for rescue", nextScene: "beach" }
        ]
    },

    // Scene 5: ending
    guide: {
        title: "Ending: Spiritual Guide",
        text: "You choose to stay and serve the community through "
            + "prayer, encouragement, and listening. Over time, "
            + "the island becomes your home, and the people "
            + "come to know you as a trusted spiritual guide.",
        choices: []
    },

    // Scene 6: ending
    leader: {
        title: "Ending: Community Leader",
        text: "You organize teams to rebuild shelters, protect supplies, "
            + "and prepare for future storms. Your willingness to work "
            + "alongside everyone earns their respect. "
            + "You build a new life as a community leader.",
        choices: []
    },

    // Scene 7
    beach: {
        title: "An Emergency Kit",
        text: "Among the wreckage, you find an emergency kit with "
            + "a flashlight, rope, and a waterproof container. "
            + "You can use the supplies to build shelter or "
            + "continue searching downshore.",
        choices: [
            { label: "Build a shelter", nextScene: "shelter" },
            { label: "Search downshore", nextScene: "beacon" }
        ]
    },

    // Scene 8
    shelter: {
        title: "Shelter and a Clue",
        text: "After building a shelter, you open the waterproof "
            + "container. Inside is a card labeled DISTRESS BEACON. "
            + "Its activation code is 4729. You keep the card "
            + "and notice an antenna farther down the beach.",
        choices: [
            { label: "Take the card to the beacon", nextScene: "codeCard" }
        ]
    },

    // Scene 9
    beacon: {
        title: "The Distress Beacon",
        text: "You discover a distress beacon beside a weathered "
            + "antenna. Its power light still works, but the control "
            + "panel requires a four-digit activation code.",
        choices: [
            { label: "Use the control panel", nextScene: "codeEntry" }
        ]
    },

    // Scene 10
    codeCard: {
        title: "Ready to Send a Signal",
        text: "You reach the beacon with the code card. "
            + "The antenna appears intact, and the control panel "
            + "is waiting for the four-digit activation code.",
        choices: [
            { label: "Enter the activation code", nextScene: "codeEntry" }
        ]
    },

    // Scene 11
    codeEntry: {
        title: "Activate the Beacon",
        text: "Enter the four-digit code from the emergency kit's card. "
            + "If you have not found the card, return to the wreckage "
            + "and build a shelter to examine the supplies.",
        choices: [
            { label: "Return for the clue", nextScene: "beach" }
        ]
    },

    // Scene 12
    signal: {
        title: "Distress Signal Sent",
        text: "The beacon flashes green. A message confirms that "
            + "your distress signal has been transmitted. "
            + "You move onto the open beach where rescuers can see you.",
        choices: [
            { label: "Wait on the open beach", nextScene: "rescue" }
        ]
    },

    // Scene 13: ending
    rescue: {
        title: "Ending: Rescued",
        text: "Hours later, you hear a helicopter approaching. "
            + "You wave from the open beach as the rescue crew "
            + "spots you. Thanks to your search and the working "
            + "beacon, you are finally heading home.",
        choices: []
    }
};

// Match every scene to one of the four illustrations.
const sceneImages = {
    opening: "beach",
    inland: "community",
    supplies: "community",
    offer: "community",
    guide: "community",
    leader: "community",
    beach: "beach",
    shelter: "beach",
    beacon: "beacon",
    codeCard: "beacon",
    codeEntry: "beacon",
    signal: "beacon",
    rescue: "rescue"
};

// Describe what each illustration shows.
const imageDescriptions = {
    beach: "Plane wreckage and emergency supplies on a tropical beach.",
    community: "Island residents sharing supplies and rebuilding their community.",
    beacon: "A weathered distress beacon with a keypad and antenna beside the ocean.",
    rescue: "A survivor waving toward an approaching rescue helicopter."
};

// Display the selected scene.
function showScene(sceneId) {
    const scene = scenes[sceneId];

    function showScene(sceneId) {
    const scene = scenes[sceneId];

    // Change the image and its description for this scene.
    const imageName = sceneImages[sceneId];

    sceneImage.src = "images/" + imageName + ".png";
    sceneImage.alt = imageDescriptions[imageName];

    // Finding the card changes the player's game state.
    if (sceneId === "shelter") {
        hasCodeCard = true;
    }

    sceneTitle.textContent = scene.title;
    storyText.textContent = scene.text;

    // Finding the card changes the player's game state.
    if (sceneId === "shelter") {
        hasCodeCard = true;
    }

    sceneTitle.textContent = scene.title;
    storyText.textContent = scene.text;

    // Clear the previous buttons and any old code form.
    choicesContainer.replaceChildren();

    // Only the code-entry scene needs an input form.
    if (sceneId === "codeEntry") {
        createCodeForm();
    }

    // Loop through the choices and create a button for each.
    scene.choices.forEach(function(choice) {
        const button = document.createElement("button");

        button.type = "button";
        button.textContent = choice.label;

        button.addEventListener("click", function() {
            showScene(choice.nextScene);
        });

        choicesContainer.appendChild(button);
    });

    // Move keyboard focus to the new scene heading.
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
        } else if (!hasCodeCard) {
            message.textContent =
                "Find the code card first. Return to the wreckage "
                + "and build a shelter.";
        } else if (enteredCode !== beaconCode) {
            message.textContent = "Incorrect code. Check your card and try again.";
            input.focus();
        } else {
            showScene("signal");
        }
    });

    choicesContainer.appendChild(form);
}

// Restart both the story and the player's collected clue.
function restartGame() {
    hasCodeCard = false;
    showScene("opening");
}

restartButton.addEventListener("click", restartGame);

// Start the game.
showScene("opening");