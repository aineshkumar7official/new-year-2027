# APP_FLOW

## 1. Popup
Opens in the center of the screen as soon as the page loads, with the archery scene dimmed behind it.

### Generic link
1. "Enter your name" (required), then "Next".
2. "Hi Name!" and an optional New Year's resolution, then "Continue".

### Personal link (?to=Name)
1. Skips the name and opens on "Hi Name!" with the optional resolution, then "Continue".

The name is shown in the regular font here. The special name font is a surprise for the end.

## 2. Archery scene
1. The popup closes and shows the view from right behind the arrow: the middle of its three feathers, the arrow running straight ahead through the center of an upright night-blue bow, and a target far across a snowy field. The bow has a golden sight ring to look through, with snow, gold trim and fairy lights. The ring, bow and arrow always share one center line.
2. The bow starts pointing away from the target. The top says "Drag to aim at the target" and the button says "Not Ready".
3. User drags anywhere to line up the aiming ring with the target. The top gives live directions, such as "Keep going up and left", then "Almost! A bit left". The text and ring are color-coded: red for far off, green for getting nearer, gold for lined up and ready to fire.
4. Once lined up, the aim locks on, the ring turns gold, the button says "Launch" and the top says "Hold and pull back".
5. User drags down to pull the string back. The string stretches back towards them in a widening loop, with light racing along it, and the bow's tips bend in. The further they pull, the brighter the bow and arrow get: the sight ring fills with light like a power meter, sparks spiral into the center of the feathers, and power runs up the arrow. The top says "Let go to fire!", and letting go launches the arrow. Letting go too early eases the string forward again, and dragging away from the target unlocks the aim. Pressing "Launch" also works: it pulls the string back slowly, so the power-up can be seen, then fires.
6. The arrow shoots straight to the target in about 1.7 seconds, slowing down as it gets close, with a soft beam of light behind it, and the camera follows. A whoosh plays, and its pitch and volume drop as the arrow slows. Its glow lights up the snow, sky and mountains, and the trees' festive lights switch on as it passes. The tree lights flicker, and wide screens show a fuller forest.
7. Just before the arrow arrives, the golden bullseye opens like a camera shutter. A launched arrow always hits, and the screen flashes softly.

## 3. Finale
1. The arrow flies in through the open bullseye while the target stays in view. The camera stays right behind the arrow, so you see it go in.
2. The camera follows it through the opening to a night sky on the other side.
3. The arrow flies on as a lighter: it streaks across the sky and sets off three fireworks as it passes them.
4. The arrow then swoops down and, held like a pen, writes the name in the special font, one letter at a time, like a sparkler. This takes 1 to 3 seconds. It sounds like a pencil on paper, following each stroke and lifting between letters. When it is done, the arrow flies to open sky, glows white-hot, and bursts into sparks with a sparkling pop. After a short empty moment, so it is clear the arrow is gone, a firework that says "2027" goes up.
5. "Happy New Year 2027!" appears below it, then "MY NEW YEAR'S RESOLUTION:" with the resolution in large text (only if entered), then a "Replay" button that swaps its colors on hover.
6. Fireworks loop in the background, and about every sixth one says "2027". They aim for the open sky, and a soft dark panel keeps them from covering the words. Each burst has its own sound, and a crackle as its sparks twinkle.
7. Replay goes back to aiming, with the same name and resolution.

## Sound
1. Aiming: soft ticks that get quicker and higher near the target, then a click when the aim locks on.
2. Pulling back: a warm hum that rises with the pull.
3. Launch and hit: a bowstring twang, the whoosh, then a thunk as the arrow goes through the target.
4. Fireworks: bursts and crackles, with a calm harp and piano "Auld Lang Syne" looping in the background until Replay.
5. A round button in the bottom-right corner turns all sound off and on.
6. In the finale, a pause button next to it freezes the music and fireworks sounds and continues from the same spot. The fireworks keep going. Replay turns the sound back on.
7. Sound starts only after a tap or key press, because browsers require it.

## Link maker
1. A separate page (links.html).
2. Paste names, one per line.
3. Get one link per name, each with a Copy button.
4. Names are not saved or uploaded.

## What if something is missing
- Empty or blank name in the link: use the generic link flow.
- Popup with no name: show "Please enter your name" and stay open.
- Very long name: limit to 30 characters and shrink to fit.
- No resolution: show nothing for it.
- Device asks for reduced motion: skip the flight and flash, go straight to the hit, and show the finale with still, silent fireworks.
