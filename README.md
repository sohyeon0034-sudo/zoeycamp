<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1NmuBlTRA56l4zZG-p9HBhvh-lBIIt2Vn

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Island retreat features

- Add a rain shelter from EDIT > Equipment. Outside edit mode, click it to rest inside; rain particles are hidden beneath its roof.
- Choose the Hawaiian flower lei in the avatar accessories panel.
- Click the wooden dock at the front of the island, or the sailboat button, to call a boat. After arrival, visit Sora's beach garden or Yuja's woodland retreat and return home with the home button.
- Friend destinations are local game characters, not other players or online multiplayer. Each destination has its own browser save; visiting does not overwrite the home island.
- The save button saves to browser localStorage and shows a success toast. Changes also save automatically after 1.5 seconds of inactivity and on page exit. Clearing browser data removes these saves.
- A six-page introduction tells the story of an exhausted office worker arriving for a quiet island holiday. Replay it with the island guide button.

### Future retreat stories

- A sunrise coffee ritual: grind beans, brew coffee, and watch the first light.
- A rainy afternoon: shelter with an animal companion and listen to the roof.
- A shoreline collection: gather shells and turn them into a small keepsake.
- A slow dinner: cook ramen or grill vegetables, with no timer or score.
- An evening letter: write one good thing from the day and release a bottle message.
- A stargazing night: lie down, spot constellations, and make a wish.

### Sauna, garden and cooking

- Add a Nordic sauna, Japanese open-air bath or outdoor kitchen from Equipment. Place vegetable plots from Plants. Leave edit mode and click the item to use it.
- Plant free tomato or asparagus seeds; harvest two vegetables after 45 seconds. Growth uses saved timestamps, including time away from the game.
- The kitchen offers vegetable pasta, drip coffee, rolled omelet and rice balls. Ingredients are deducted at the start, cooking takes 8–12 seconds, and completed dishes can be eaten from the kitchen menu. Basic pantry staples can be replenished for free; vegetables come from the garden.
- Cooking includes character hand movements, utensils, steam and a progress display. Cancel to recover ingredients. Finish or cancel before editing or travelling. Active cooking and inventory are included in browser saves.
- Click a tent outside edit mode to open/close its entrance or rest inside.

### Seven-chapter retreat story

Open the letter button to follow seven untimed chapters: first rest, drip coffee, a rainy shelter break with a pet, a friend's invitation, a homemade meal, a night garden with friends, and a sunset rest. Completed experiences unlock a claim button on the current letter. Claiming adds a written memory card (not a screenshot) and places a decorative gift on the home island. Gifts can be moved in edit mode. Previous experiences count, there is no daily deadline, and story progress follows the player between islands and persists with the browser save.

### Sims-style timed activities

Activities are defined in `services/timedActivities.ts`. When you start one from an item, the character moves into position and performs a motion. A small progress bubble follows above the character's head; × cancels it. When the time is up, the reward is applied. Timestamps are stored, so progress keeps counting while the game is closed.

- **Snorkelling** (Snorkel Point): swim face-down offshore and log the sea creatures you meet in the sea guide. A sea turtle swims alongside.
- **Swim ring** (Swim Ring Rack): float in a ring and kick your feet. Rest goes up.
- **Reading** (Reading Chair and Bookshelf): read five books across different genres. Each session raises Knowledge, and reading a book five times gives a completion bonus. The character has an "aha!" moment while reading.
- **Yoga** (Yoga Mat): 10 seconds alternating between tree pose, warrior pose and a forward fold.
- **Onsen/sauna**: each soak refills Rest. In the sauna you can do löyly, pouring water on the hot stones.
- **Nomad work** (Nomad Work Desk): pick an IT role (frontend, backend, designer, PM, data, AI). Each role has three tasks that earn 🐚 shell pieces and use up Rest.
- **Cooking → eating**: carry a finished dish to the nearest table and eat it.
- **Cocktail bar**: mix gradient cocktails from harvested fruit and crops with a shaker, then drink them on the guest stools.
- **Harvesting**: vegetable patches (6 crops) and fruit trees (lemon, lime, orange, cherry).
- **Status gauges**: Rest (drains slowly over time), Knowledge level and 🐚 shell pieces are shown at the top left. Shells come from the beach, work and water play, and can buy pantry staples.

Friend islands: Kaikōura coast, Iceland snow mountains (aurora at night) and Bora's Bora Bora (overwater bungalows and a volcanic peak) are available from the dock.
