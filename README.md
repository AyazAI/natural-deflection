# Natural Deflection

**A pinball table where the bumpers are alive. Hit a mushroom and it eats, then breeds. Miss it and it starves.**

![Twelve families of mushrooms on a pinball table. Balls fly, families die out, and in the end every mushroom is a small yellow one called Keith.](demo.gif)

[Play it](https://ayazai.github.io/natural-deflection/), or download this repository and open `index.html`. Everything runs in your browser, with no server and no API key.

- **Play.** Left and right arrow keys, or tap the left and right half of the table. Leave it alone and it plays itself.
- **Watch who takes over.** Twelve strangers move in, each with a name and a colour. Their children keep both. The coloured chart shows who owns how much of the table.
- **Skip 25 balls** if you can't wait.
- **Meet them.** Point at a mushroom (or tap one while the table plays itself) to see its name, its meals and its babies.
- **Copy link** puts the whole living table in a link.

In the video, ball 49 is the one where everyone alive is a Keith.

## How it works

This is evolution, not a neural network. Nothing scores the mushrooms and nothing tells them what a good table is. There are only these rules:

1. Being alive costs food every second a ball is in play. Big, springy and swaying mushrooms cost more.
2. A hit from the ball is a meal.
3. A mushroom with enough food throws a spore. The child gets its parent's genes with small random changes: size, spring, sway, how far it throws its own spores, colour and spots.
4. No food, no mushroom. Old ones get hungrier.

So whoever stands where the ball goes, and lives cheaply enough, has grandchildren.

## Does the table really change?

Yes. I let a simple computer player play 200 balls on each of 40 new tables (`node tools/study.js`, under a minute):

| | hits on a middling ball |
|---|---|
| the first 12 mushrooms | 11.7 |
| the mushrooms alive after 200 balls | 27.9 |
| those same mushrooms, planted in random places | 19.0 |

Life was stopped while the hits were counted. Part of the gain is that there are more mushrooms, about 20 instead of 12. The last row shows that where they stand matters too. It isn't true of every table: 32 of the 40 got more hits than they started with, and 28 beat the random planting. The "8 hits, now 39" in the video is that one table, measured the same way over 400 balls.

One family owned the whole table on 39 of the 40. It usually took about 50 balls (18 at the quickest, 126 at the slowest). Winning isn't only merit. In a group this small, one family would end up with everything by luck alone sooner or later.

## Good to know

- The player in the video is the computer player. It is a few simple rules with slow reactions, and it doesn't learn.
- A ball that gets stuck, or that the mushrooms pass around among themselves for 25 seconds, gets a shake. Before that rule, one ball stayed up for 47 minutes.
- If fewer than five mushrooms are left, a stray blows in.
- Your table is saved in your browser and nowhere else.
- Tested in Chrome only, at desktop and phone sizes, not yet on a real phone.

## Files

- `src/table.js`: the physics, the mushrooms, the rules of life and the computer player
- `src/draw.js`, `src/sound.js`, `src/page.js`: the page. All pictures and sounds are made in code.
- `build.js`: packs everything into `index.html`
- `tools/`: the study and the film

```
node --test test/table.test.js
node build.js
```

## Others who got here from another side

[Marble Evolution](https://github.com/thomasdepian/marbleevolution) by Thomas Depian breeds marble launches that reach a goal. [Pinball Seed](https://bastation.itch.io/pinball-seed) makes a new pinball table from every seed. [Genetic Pinball](https://purplesloth.itch.io/genetic-pinball) gives every ball its own luck at birth, to talk about fairness.

## Credits

Typefaces: [Caprasimo](font/caprasimo-OFL.txt) and [Nunito](font/nunito-OFL.txt), both SIL Open Font License. Everything else is MIT.
