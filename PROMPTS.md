# PROMPTS

## 12-31 13:10

~~~~text
Role
You are an expert front-end developer who designs festive celebration websites.

Goal
Help me build a shareable New Year 2027 greeting that makes my friends and family feel personally celebrated

Context
Read PRD.md, APP_FLOW.md, TECH_STACK.md, FRONTEND_GUIDELINES.md
and IMPLEMENTATION_PLAN.md before doing anything.
I'm practicing GitHub and vibecoding, so explain your choices briefly.

Full Experience (for reference)
1. A personal link (?to=Name) shows the name. A generic link asks
   for it. A  new year’s resolution is optional.
2. The user launches an arrow that always hits the target.
3. The camera follows it, like an original pack-opening reveal.
   The flight lasts about 2.5 seconds, leaves a sparkle trail, and
   slows just before impact to build suspense.
4. Impact flash, then fireworks light up the name, with
   "Happy New Year 2027!" below. Fireworks loop.

This task: step 1 only
Set up index.html, style.css and script.js with the winter theme,
falling snow and a preview showing "Ainesh", the greeting and a
"Launch Arrow" button.

Design
- Check the fonts folder and use the exact file names there
- Name: Pesta Tahun Baru. Greeting and button: Cinzel Decorative.
  Other text: Quicksand
- Gold glow button, navy background, per FRONTEND_GUIDELINES.md

# Constraints
- HTML, CSS, and JavaScript only, no libraries
- Phones first, then desktop. No sideways scrolling
- If something is unclear or a font is missing, ask before coding


# Before coding
Give me a short plan and wait for my OK.

# Done when
- It works at phone and desktop widths
- All three fonts load
- You list the files changed and how to test them
~~~~

**What this does:** Sets the role, goal and rules, and asks for a plan for step 1 (page setup and winter theme) before any code.

---

## 12-31 13:13

~~~~text
Yes, this plan is good. Go ahead and start building
~~~~

**What this does:** Approves the plan and tells Claude Code to start building step 1.

---
## 12-31 (step 2)

~~~~text
Okay, step 1 looks good, go ahead and start working on step 2.
~~~~

**What this does:** Approves step 1 and asks Claude Code to build step 2: getting the name from the link or a form.

---
## 12-31 13:41

~~~~text
The overall design looks good, but I want to restructure the user flow.

1. User Flow (Multi-Step Modal):

* Trigger: When the user opens the link, immediately display a centered popup modal overlaying the main screen.
* Step 1 (Name — Standard Link Only): Ask for the user's name with a required text input and a "Next" button.
* Personalized Link Exception: If the user opens a personalized link (where their name is already included), skip Step 1 completely and open the popup directly on Step 2.
* Step 2 (New Year Resolution): Ask for their New Year's resolution. Clearly mark this field as optional and include a "Continue" button.
* Step 3 (Main Canvas): Once submitted or skipped, close the popup to reveal the interactive canvas where the user can aim and launch an arrow at a target.

2. What to Show Right Now:

* Implement the complete multi-step popup logic and UI, including support for the personalized link behavior.
* Provide a visual preview or toggleable state showing both views:
   1. The initial view with the popup modal open and filled in.
   2. The main canvas view right after the popup closes, positioned and ready before the user launches the arrow.
~~~~

**What this does:** Changes the flow to a two-step popup, then shows the arrow and target screen. Update APP_FLOW.md to match"

---
## 12-31 13:47

~~~~text
Okay when user types in their name, right in regular font the special font is a suprise at the end. Also for new year resolution the skip button is not needed so remove that. Than the arrow environment should show the arrow from a first person view with the target far away. Do this before the next step.
~~~~

**What this does:** Change the design of pop-up card, and also design of archery environment. 

---

## 12-31 13:53

~~~~text
Okay the design looks good. Change the text of who we are celebrarting to enter your name. Then at top instead of person's name put text for aim at the target.
~~~~

**What this does:** Changes the name popup heading to "Enter your name" and the heading above the archery scene to "Aim at the target".

---

## 12-31 13:55

~~~~text
Yes update APP_Flow.md before building the launch. 
~~~~

**What this does:** Updates APP_FLOW.md to match the popup flow, then builds the arrow launch with the camera flight, sparkle trail, slow motion and bullseye.


---

## 12-31 14:09

~~~~text

Okay, I will commit to GitHub, so don't do any committing.

The animation is really good. Here are the changes to make. 

1. Arrow Size & Visuals: Increase the size of the arrow so it is more prominent and easier to see on the canvas.
2. Aiming Methods: 
    1. Require the user to actively position the bow/arrow to aim rather than letting them fire immediately.
    2. Status Indicator: Show "Not Ready" until the arrow is properly aligned with the target. Update the status to "Launch" and display a clear on-screen instruction telling the user what action to take to fire
3. Launch Animation & Lighting Effects: 
    1. Slightly increase the size of the sparkles during the launch animation.
    2. Add a dynamic lighting effect where the arrow illuminates the surrounding environment as it travels toward the target.

~~~~

**What this does:** Claude gave a suggestion but overruled it. Enhanced launching of arrow mode.


---

## 12-31 14:40

~~~~text
Okay, the animation has improved, but there are still a few changes to make. 

1. Aiming methods
    1. As the user is positioned, show status at the top, like what direction to keep going until ready to fire
    2. If the user then positions, then put something like release arrow by holding back
    3. Remove the arrow key method for aiming. 
2. Launch animation & lighting effects
    1. Increase the sparkles
    2. As the arrow is traveling, have it light up the trees and more of the surroundings.

~~~~

**What this does:** Further enhancing animation for aims.


---

## 12-31 14:45

~~~~text
Great, now the last thing in this set is just for status; color-code it, like green for close and red for nowhere near.
~~~~

**What this does:** Color-codes the aiming text and ring: red for far off, gold for getting nearer and green for close.

---

## 12-31 14:46

~~~~text
On mobile also make the trees more visible on path to really show the light up effect.
~~~~

**What this does:** Moves the trees closer to the path on phones so the light-up effect is easy to see.

---

## 12-31 14:48

~~~~text
Swap gold and green, green for getting nearer and gold for lined up and ready to fire
~~~~

**What this does:** Swaps the aiming colors: green for getting nearer and gold for lined up and ready to fire.

---
