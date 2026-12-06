

## Team Members and Roles

- **Mark Lewis** — Set up the shared GitHub repository and drafts the README overview. For the game, Mark handles the opening and inland scenes, including the choices that lead to the spiritual guide and community leader endings.
- **Adair Ezekial Barrios-Perez** — Reviews the story flowchart and checks that all three endings are reachable. For the game, they handle the beach and rescue scenes, including the clue, beacon code, and what happens when the player enters an incorrect code.
- **Both team members** — Write their assigned scenes, contribute code on separate branches, review each other’s pull requests, and test all three endings before submission.

## Application Overview: 

**Story & Concept**
Our game is a text-based interactive survival adventure set on a remote island after a plane crash. You wake up on the beach and have to decide whether to explore inland or stick to the coastline to look for a way off the island. Depending on the choices you make, the story leads to one of three different endings: becoming a **Spiritual Guide** for the island community, stepping up as a **Community Leader**, or finding and activating a rescue beacon to get **Rescued**.

**Gameplay & Mechanics**
- **Branching Choices:** Players move through 13 connected scenes by clicking buttons to make decisions at each step (like searching inland vs. searching the beach, building a shelter, or waiting by the shore).
- **Clue & Code Puzzle:** On the beach route, players search the wreckage for an emergency kit, build a shelter, and find a four-character code card needed to operate a distress beacon downshore.
- **Code Input & Retry Loop:** When you reach the beacon, you have to enter the four-character code. If you enter the wrong code or don't have it yet, the game lets you try again or head back to look for the clue. Entering the right code sends out the distress signal and unlocks the Rescue ending.
- **Replayability:** At the end of any path, players can restart from the beginning to try different choices and see all three endings.

## Added Mechanics & Technical Features

- *Survival Status (Health & Score):* Tracks player health and survival score across scenes, updating on key discoveries, endings, and beacon mistakes/timeouts.
- *Survival Journal:* Logs visited scenes in order using a loop so players can see where they have been during their playthrough.
- *Countdown Timer & Consequence:* Uses `setInterval` and `setTimeout` on the beacon code screen to tick down a live timer and trigger a health/score penalty and return to the beach if time expires.
- *Cookies & JSON Save/Load:* Uses `document.cookie` helpers (`setCookie` / `getCookie`) to track ending/save cookies alongside `localStorage` JSON serialization (`JSON.stringify()` / `JSON.parse()`) wrapped in `try-catch` error handling.
- *Object-Oriented Classes:* Organizes game state, stats, journal entries, and countdown timers with dedicated JavaScript classes.
- *Image Hover Tooltip:* Displays a descriptive tooltip on `mouseover`/`mouseout` (and `focus`/`blur`) for the current scene illustration.

## Story Flowchart

## Story Flowchart

```mermaid
flowchart TD
    N1("1. Wake on the beach after the plane crash")
    N2("2. Meet the island community")
    N3("3. Help recover washed-up supplies")
    N4("4. Offered a place to stay")
    N5("5. ENDING — Spiritual guide")
    N6("6. ENDING — Community leader")
    N7("7. Find an emergency kit in the wreckage")
    N8("8. Build shelter and find a four-character code")
    N9("9. Find a beacon downshore")
    N10("10. Bring the code card to the beacon")
    N11{"11. Enter the beacon code"}
    N12("12. Beacon confirms the distress signal")
    N13("13. ENDING — Rescue")

    N1 -->|Search inland| N2
    N1 -->|Search the beach| N7
    N2 -->|Offer to help| N3
    N2 -->|Return to beach| N7
    N3 --> N4
    N4 -->|Spiritual role| N5
    N4 -->|Leadership role| N6
    N4 -->|Look for rescue| N7
    N7 -->|Build shelter| N8
    N7 -->|Search downshore| N9
    N8 --> N10
    N9 --> N11
    N10 --> N11
    N11 -->|Invalid or wrong code — retry| N11
    N11 -->|Return for clue| N7
    N11 -->|Correct code| N12
    N12 -->|Wait on open beach| N13

    classDef opening fill:#dbeafe,stroke:#7893a6,color:#142638;
    classDef ending fill:#dcfce7,stroke:#7893a6,color:#142638;
    classDef decision fill:#ffedd5,stroke:#7893a6,color:#142638;
    class N1 opening;
    class N5,N6,N13 ending;
    class N11 decision;
```
