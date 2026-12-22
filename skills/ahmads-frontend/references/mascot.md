# Mascot

A small cartoon character that sits in the corner of the site, blinks, follows the mouse with its eyes and says something when tapped. It is optional. Add one only when the person says yes or asks for a cartoon, character or pet.

## Help them pick

| Name to use | Character | Suits |
|---|---|---|
| `cat` | A sleepy cat | Personal sites, shops, anything friendly |
| `chai` | A cup of chai | Cafes, restaurants, food |
| `parrot` | A chatty green parrot | Kids, travel, schools, events |
| `robot` | A small robot | Apps, tech, computer services |
| `product` | Their own product with a face | Any business that sells one clear thing |

If they say yes without choosing, use their own product when it draws well: the thing this bakery is known for, scissors for a tailor, a football for a club. Draw it fresh: the loaf in the file is only an example, and two bakeries should not get the same one. Otherwise take the closest fit from the table. They can also describe any other animal or object, and you draw it.

For a clinic, law office, funeral service or another serious place, say in one line that a cartoon may feel out of place, then do as they choose.

## Build it

1. Open `assets/mascots.html`. It is a tested working example of all five.
2. Copy the marked styles, the marked script and **only the one character** you use into the site.
3. Call it once, with the business's own words:

```js
addMascot({ who: "chai", name: "Chai cup", lines: ["Careful, I’m hot.", "We open at 7am.", "Try the naan khatai."] });
```

4. Recolour the character to fit the site. Set `--mascot-bubble` and `--mascot-ink` to the site's own colours, with readable contrast. Use `side: "left"` if the right corner is busy.

**Drawing a new one:** keep the `0 0 120 130` drawing area and flat shapes. Put the body in a group with class `mb`, the pupils in `mp`, the eyelids in `ml` (rectangles in the colour around the eyes) and one part that sways in `mw`. Give it one clear shape that is easy to recognise at 84 px wide.

## Rules

- One mascot per site. The site must work fully without it.
- Write 3 to 6 short lines in the site's language. Mix a joke with something useful. Facts such as hours and prices must be ones the person gave.
- It speaks once by itself, then only when tapped. No sound, no nagging and no fake urgency.
- It speaks by itself only where the bubble covers no words or buttons. Leave a quiet corner in the opening if you want it to be heard.
- Keep the hide button. Keep the code that moves it away from buttons, links and typing.
- Draw original characters only. If they ask for a famous cartoon, offer an original one with the same kind of personality.
- If the site already has a strong main animation, keep the mascot calm so they don't compete.

## Check

At 390 px and 1440 px: it covers no text people need at the end of the page (add space below the footer if it does), it moves away from buttons, tapping changes the line, hide and show both work, and with reduced motion it stays still.
