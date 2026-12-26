# Indiranagar on a Yulu

Ride a Yulu around Indiranagar, Bengaluru, in your browser. The streets, buildings and metro line are laid out from OpenStreetMap, with more than 70 real eating places along them, from Toit and MTR 1924 to Corner House. Autos try to hit you, so keep dodging, or switch that off in the menu.

The roads have potholes and the footpaths have garbage, placed the way news photos of the neighbourhood show them. Get off the Yulu whenever you like and walk. Founders stand talking on almost every street, and you hear them once you come close. If a pitch goes on too long, you can punch whoever is next to you. They fall over, complain about it and get up again. [Watch all of that in 10 seconds](https://rishabhjaiz.github.io/indiranagar-on-a-yulu/new-features.mp4).

![The Yulu on 100 Feet Road as a BMTC bus goes past](docs/indiranagar.jpg)

## Play

**[Play it in your browser](https://rishabhjaiz.github.io/indiranagar-on-a-yulu/)**

To run your own copy:

```sh
python3 serve.py
```

Then open http://localhost:8347. There is nothing to install or build. Either way you need a browser with WebGL 2, and an internet connection for three.js and the fonts.

| Key | What it does |
|---|---|
| W or up | Ride |
| S or down | Brake, then back up |
| A and D, or left and right | Steer |
| Shift | Full speed, 60 km/h |
| E | Get off the Yulu, or back on it |
| W A S D on foot | Walk, with Shift to run |
| F, or a click on foot | Punch whoever is next to you, also from the Yulu |
| C | Change the view |
| P | Places and map |
| B | Horn |
| R | Back on the road, with your Yulu |
| H | Hide everything on screen |

## What's in here

- `game/` is the whole game, as plain files that any web server can serve.
- `data/` has the OpenStreetMap extracts, and the scripts that build the street map from them.
- `tools/` has the scripts that test the game and film the videos. They need `npm install`, and Google Chrome on a Mac.

The walkthrough video is not here because it is over GitHub's limit of 100 MB per file. The 3D models in `game/assets` are the finished, smaller copies. [3d-models-list.md](3d-models-list.md) lists the full-size originals.

## Credits

Map data is from OpenStreetMap contributors, under the ODbL. The people are from Microsoft Rocketbox (MIT). The vehicles, buildings, trees, street stalls, potholes and garbage are from artists on Sketchfab under CC BY 4.0, changed for this game. The founders and autowalas speak with the voices on your own computer or phone, so they sound different from one device to the next. Every maker, link and licence is in [game/js/credits.js](game/js/credits.js), which is also the Credits page in the game.

The restaurants, Yulu and BMTC have nothing to do with this project. The S. Raghu banners are cartoons, not campaign material.
