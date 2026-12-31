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
1. The popup closes and shows a first-person view: your hands, the bow and arrow, and a target far across a snowy field.
2. The bow starts pointing away from the target. The top says "Drag to aim at the target" and the button says "Not Ready".
3. User drags anywhere to line up the aiming ring with the target. The top gives live directions, such as "Keep going up and left", then "Almost! A bit left". The text and ring are color-coded: red for far off, green for getting nearer, gold for lined up and ready to fire.
4. Once lined up, the aim locks on, the ring turns gold, the button says "Launch" and the top says "Hold and pull back".
5. User drags down to pull the string back. The top says "Let go to fire!", and letting go launches the arrow. Letting go too early eases the string forward again, and dragging away from the target unlocks the aim. Pressing "Launch" also works.
6. The camera follows the arrow for about 2.5 seconds. Its glow lights up the snow, sky and mountains, and the trees' festive lights switch on as it passes. It leaves a thick sparkle trail and slows just before the target.
7. A launched arrow always hits, and the screen flashes softly.

## 3. Finale
1. Fireworks show the name in the special font, then "Happy New Year 2027!" below it.
2. Resolution (if entered) appears in small text. Fireworks loop.
3. A replay button starts the arrow again.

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
- Device asks for reduced motion: skip the flight and flash, and go straight to the hit.
