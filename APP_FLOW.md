# APP_FLOW

## 1. Popup
Opens in the center of the screen as soon as the page loads, with the archery scene dimmed behind it.

### Generic link
1. "Enter your name" (required), then "Next".
2. "Hi Name!" and "Enter your New Year's resolution" (optional), then "Continue". The name is the largest text.
3. "Pick your color": a grid of swatches. It is the same popup window, which glides into place, and nothing behind it is dimmed. Pointing at a color (with a mouse) or tapping it changes the page behind right away, so it is a live preview. Right under the colors, a large glowing "Start aiming" button begins the game.

Steps shown at the top: 1 Name, 2 Resolution, 3 Color, 4 Aim.

### Personal link (wish/?to=Name&id=Number)
- wish/ goes straight to the greeting and keeps everything after the "?". Only the name is used; the number is for the sender's own list.
1. Skips the name and opens on "Hi Name!" and "Enter your New Year's resolution" (optional), then "Continue", and the same color step.

Steps shown at the top: 1 Resolution, 2 Color, 3 Aim. Sample: index.html?to=Ainesh, or "Shared link" in index.html?preview.

The name is shown in the regular font here. The special name font is a surprise for the end.

## 2. Archery scene
1. The popup closes and shows the view from right behind the arrow: the middle of its three feathers, the arrow running straight ahead through the center of an upright golden bow, and a target far across a snowy field. The bow has a golden sight ring to look through, with snow, gold trim and fairy lights. The ring, bow and arrow always share one center line.
2. The bow starts pointing away from the target. The top says "Drag to aim at the target" and the button says "Not Ready".
3. User drags anywhere to line up the aiming ring with the target. The top gives live directions, such as "Keep going up and left", then "Almost! A bit left". The text and ring are color-coded: red for far off, green for getting nearer, gold for lined up and ready to fire.
4. Once lined up, the aim locks on, the ring turns gold, the button says "Launch" and the top says "Hold and pull back".
5. User drags down to pull the string back. The string stretches back towards them in a widening loop, with light racing along it, and the bow's tips bend in. The further they pull, the brighter the bow and arrow get: the sight ring fills with light like a power meter, sparks spiral into the center of the feathers, and power runs up the arrow. The top says "Let go to fire!", and letting go launches the arrow. Letting go too early eases the string forward again, and dragging away from the target unlocks the aim. Pressing "Launch" also works: it pulls the string back slowly, so the power-up can be seen, then fires.
   - In Snapchat, the browser window slides down with the finger, so dragging down doesn't work. There, the bow starts at the right height: the top says "Drag left or right to aim", then "Tap Launch!". In any other app, two drags that end still needing to go down switch to this too.
6. The arrow shoots straight to the target in about 1.7 seconds, slowing down as it gets close, with a soft beam of light behind it, and the camera follows. A whoosh plays, and its pitch and volume drop as the arrow slows. Its glow lights up the snow, sky and mountains, and the trees' festive lights switch on as it passes. The tree lights flicker, and wide screens show a fuller forest.
7. Just before the arrow arrives, the golden bullseye opens like a camera shutter. A launched arrow always hits, and the screen flashes softly.

## 3. Finale
1. The arrow flies in through the open bullseye while the target stays in view. The camera stays right behind the arrow, so you see it go in.
2. The camera follows it through the opening to a night sky on the other side. A lit forest lines the bottom, tall at the sides and low in the middle. On phones it stands just above the button bar, so the buttons don't cover it.
3. The arrow flies on as a lighter: it streaks across the sky and sets off three fireworks as it passes them.
4. The arrow then swoops down and, held like a pen, writes the name in the special font, one letter at a time, like a sparkler. This takes 1 to 3 seconds. It sounds like a pencil on paper, following each stroke and lifting between letters. When it is done, the arrow flies to open sky, glows white-hot, and bursts into sparks with a sparkling pop. After a short empty moment, so it is clear the arrow is gone, a firework that says "2027" goes up.
5. "Happy New Year 2027!" appears below it, then "MY NEW YEAR'S RESOLUTION:" with the resolution in large text (only if entered).
6. Fireworks loop in the background, and about every sixth one says "2027". They aim for the open sky, and a soft dark panel keeps them from covering the words. Each burst has its own sound, and a crackle as its sparks twinkle.
7. Once the name is written and the words have appeared, the buttons and the footer fade in. Until then they are hidden and can't be tapped. With reduced motion they are there right away. Four buttons form one joined bar at the bottom of the screen, with no space between them: "Change color" (filled with the current color), "Replay" (ice blue), "Mute" (frosty lavender) and "Share" (frosted pine). The last three are the same in every theme. On phones the icon sits above the word. They are always at least 44px tall, and turn white on hover.
8. Below the buttons, only on this page, a small quiet footer says "Made by @akpursuitsofficial" (the handle is bold, in the highlight color) and opens Instagram in a new tab. Next to it, a smaller "All my links" opens LINKTREE_URL (in settings.js) in a new tab. It is hidden while that setting is empty. A small note says "Launches are counted anonymously."
9. Replay goes back to aiming, with the same name, resolution and color.

### Share
1. Share opens a small window with "Send to a friend" (with an arrow and "Create a personal link to share with others"), "Share to Story" and "Share link" (with "One link for anyone, without a name"). The X, a tap outside or Esc closes it.
2. "Share link" shares the general link: SITE_URL, in settings.js. If that is empty, it uses the current page address with everything after "?" or "#" removed.
3. "Send to a friend" asks for a name and makes SITE_URL + wish/?to=Name&id=friend. Its one button, "Share", copies the link, closes the window and shows "Link copied!". An empty name shows "Please enter a name".
4. Sharing the general link opens the device's share menu with a short message and the link. Where there is no menu, or it fails, the link is copied and "Link copied!" shows for a moment. If copying is blocked too, the link itself is shown so it can be copied by hand.
5. Closing the share menu does nothing, and the window stays open to try again.
6. The friend's name only goes into the link. It is never saved or counted, and the box is emptied when the window closes. The user's own name and resolution are never shared.

### Share to Story
1. About a second after the name is written, a 1080 x 1920 picture of the final page is made on the device: the chosen color, snow, lit trees, fireworks at their fullest with a clear "2027", the name, "Happy New Year 2027!" and @akpursuitsofficial. It has no resolution or buttons, and no text in the top and bottom 250 pixels. It is never uploaded.
2. A new name or color throws the picture away and makes a new one. The "Share to Story" buttons are off for that moment.
3. "Share to Story" shares only the picture, through the device's share menu. Closing that menu shows no error.
4. Where files can't be shared, the picture is downloaded and "Add this to your Instagram Story" shows.
5. About 4 seconds after the name is written, a small message fades in near the buttons: "Share your 2027 on your Instagram Story ✨ Tag @akpursuitsofficial", with a softly glowing gold "Share to Story" button and an X. It takes the shape that leaves the words uncovered, and doesn't show if none fits. Once closed or used, it stays away until the page is reloaded. With reduced motion the button doesn't glow.

### Changing the color later
1. While aiming, a large button with a rainbow ring around its swatch sits in the bottom left corner (with the words "Change color" on wide screens). On the final page it is the first of the four buttons at the bottom. It opens the same swatches: Gold (default), Red, Orange, Yellow, Green, Blue, Indigo, Violet, Pink, Silver, Brown, Black, Gray. A bubble with an arrow, "Change color here", points to it for 7 seconds when aiming starts.
2. The whole theme changes right away. The bow, arrow and highlights take the bright color, and the surroundings a calmer, darker version, so the bow and arrow stand out.
3. The aiming colors (red, green, gold) stay the same in every theme, because they have a meaning.
4. The choice lasts until the page is reloaded.

## Launch counter
1. Only the greeting (index.html) uses GoatCounter. Opening the page sends nothing.
2. When an arrow launches, it sends one event: "launch-7" for a link with id=7, "launch-friend" for links made with "Send to a friend" (all together, never who), or "launch-general" without an id. It counts once per page load, so Replay doesn't count again.
3. The name, the resolution, the page address and the page before it are never sent.
4. If the counter is blocked or doesn't load, the greeting works the same and that launch isn't counted.
5. Opening the file from a computer, and the ?preview page, are not counted.

## Sound
1. Aiming: soft ticks that get quicker and higher near the target, then a click when the aim locks on.
2. Pulling back: a warm hum that rises with the pull.
3. Launch and hit: a bowstring twang, the whoosh, then a thunk as the arrow goes through the target.
4. Fireworks: bursts and crackles, with a calm harp and piano "Auld Lang Syne" looping in the background until Replay.
5. A Mute button turns all sound off and on: a round one in the bottom right corner while aiming, and one of the four buttons at the bottom on the final page.
6. Sound starts only after a tap or key press, because browsers require it.

## Link maker
1. A separate page (links.html), which search engines are asked to leave out.
2. The general link is at the top, with Copy and Share.
3. Paste names, one per line. Blank lines are skipped. The list appears right away.
4. Each name gets a number, a link (SITE_URL + wish/?to=Name&id=Number) the message "Happy New Year! Get your New Year wish ✨" below it (PERSONAL_MESSAGE in settings.js), and its own Copy and Share buttons. Both send the link first, then the message on the line below. Share opens the share menu, or copies if there is none.
5. "Copy all" copies every number, name and link, one per line.
6. Names over 30 characters get a warning that shows how the greeting will cut them.
7. Numbers follow the order of the list, so new names go at the end. Old links keep working either way.
8. Names stay in the open page only. They are not saved or uploaded, and are gone after a reload.

## Link previews and icon
1. Chat apps show a cover with the link: "Happy New Year 2027! Make your wish" for the general link, and "Your New Year wish is here" for personal links (wish/).
2. Everyone with a personal link sees the same cover. The name is never in the preview.
3. The tab icon is a gold "2027" on navy, as 20 over 27 so it can be read when small. It is also the icon on an iPhone home screen.

## What if something is missing
- Empty or blank name in the link: use the generic link flow.
- Popup with no name: show "Please enter your name" and stay open.
- Very long name: limit to 30 characters and shrink to fit.
- No resolution: show nothing for it.
- Device asks for reduced motion: skip the flight and flash, go straight to the hit, and show the finale with still, silent fireworks.
