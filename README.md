<p align="right"><a href="README.es.md">Español</a></p>

# Calco

**Trace the guitar sound of any song.** Search for a song and Calco pulls out the guitar, finds the amp, cab and settings that come closest, and lets you play through them, all in the browser.

### [Open Calco](https://leofdezzz.github.io/calco/)

![Tracing the demo song, switching between the record and the rig, and turning a knob](docs/demo.gif)

*Calco* is Spanish for a carbon copy.

## What it does

1. **Takes any song.** Search by name, open it on YouTube, and Calco listens to that tab for 30 seconds. Or use an audio file of your own.
2. **Pulls out the guitar.** You frame 8 to 45 seconds of the song and [Demucs](https://github.com/facebookresearch/demucs) separates it on your own machine.
3. **Finds the rig.** The guitar is compared with 22 real amps, captured with [Neural Amp Modeler](https://www.neuralampmodeler.com/) A2 by [TONE3000](https://www.tone3000.com) and [VoLum](https://github.com/guitarlum/VoLum), at seven gain settings and through four cabs. If there is a delay pedal on the record, it finds its time and level.
4. **Writes down the settings.** Drive, five EQ bands and cab, marked in red pen like a studio recall sheet. Copy them as text, or download the capture and an impulse response with the EQ inside, ready for the NAM plugin.
5. **Lets you play it.** Plug in your guitar, or use one of six dry riffs, and switch between the record and your rig at matched volume. You can also play over the song with its guitar turned down.

**Share it.** Copy a link that opens your sound ready to play, or add it to the library on the home page. A link holds the title and the knobs, never audio.

Add any `.nam` file and Calco listens to it and ranks it with the rest.

There is no server and no account. The audio never leaves your computer; only the words you search for go to Apple's catalogue search.

![The rig sheet: amp, knobs with the traced settings in red, closest amps and spectrum](docs/rig.png)

## How close does it get?

I tested it with riffs the matcher had never seen, played through known amps at random gain, cab and EQ. The scripts to repeat it are in the repository.

| | Right amp first | Right amp in the top three | By chance |
| --- | --- | --- | --- |
| Guitar on its own (592 cases) | 28% | 54% | 5% / 14% |
| Guitar pulled out of a full mix (51 cases) | 24% | 41% | 5% / 14% |

Naming the amp is hard, because many of the 22 sound alike once cab and EQ are fitted. Getting near the sound goes better: on those 51 mixes the suggested rig landed 3.3 dB from the original spectrum on average. One fixed amp for everything landed at 5.7 dB, and separation alone already adds 2.7 dB. With only seven amps the figure was 3.4 dB, so the extra amps add choice more than closeness.

The delay detector found the right time in all six test mixes with an added delay, and raised no false alarm in 111 dry guitars.

All of this uses mixes made for the test. Nobody has yet compared the results with real songs by ear.

So treat the result as a strong starting point, and try all three amps. In particular:

- **Drive is a rough guess.** It is off by 7 dB on average, hardly better than leaving it at zero. Set it by ear.
- **It only knows the amps it has.** If nothing is close, Calco says so. Add a capture that suits the song.
- **Delay is the only effect it detects.** Reverb, chorus, wah and fuzz can still confuse it. A loop that repeats exactly can pass for a delay.
- **Two guitars count as one.** Pick a part where one of them stands out.

## Playing through it

Use an audio interface and headphones. Choose **My guitar** in the bar at the bottom, pick the input, then press **Set my level** and play hard for four seconds. That brings your guitar to the level the amps were compared at, so the drive setting means the same thing for you.

Shortcuts: <kbd>Space</kbd> plays and stops, <kbd>X</kbd> switches between the record and your rig. To return a knob to its red mark, double-click it or press <kbd>Delete</kbd> while it has focus.

## Browser support

Listening to a tab needs Chrome, Edge or another Chromium browser on a computer. Elsewhere, use an audio file.

Tested in Chrome 159 on Linux. Firefox and Safari should work but have not been tested yet; reports are welcome.

The first trace downloads a 55 MB model, which the browser keeps. After that, 16 seconds of music took about 9 seconds on an integrated Intel GPU (WebGPU) and 18 seconds on the CPU of the same laptop.

## Run it yourself

Needs Node 24 or later.

```sh
git clone https://github.com/leofdezzz/calco
cd calco
npm install
npm run dev
```

### TONE3000 catalog

With an API key, the rig sheet gets a **Browse TONE3000** button that opens the full catalog and brings the chosen capture back. Create a publishable key on tone3000.com under Settings, API Keys, and put it in `.env.local`:

```sh
VITE_TONE3000_KEY=t3k_pub_...
```

Without a key, download a `.nam` from TONE3000 and add it by hand. This round trip has been tested against simulated responses, not yet with a live key.

## How it works

| | |
| --- | --- |
| `src/search.ts` | Finds songs by name. Titles only: catalogue previews are not licensed for this use |
| `src/audio/listen.ts` | Records the sound of a tab you pick |
| `src/dsp/demucs.ts` | STFT and inverse around the HTDemucs graph |
| `src/dsp/echo.ts` | Finds a delay: an echo is an exact copy, which no player can repeat by hand |
| `src/dsp/cab-ir.ts` | Bakes cab and EQ into one impulse response for the NAM plugin |
| `src/share.ts` | Turns a sound into a link, and checks the ones that come in |
| `src/workers/separate.ts` | Runs the model on WebGPU, or on the CPU if that fails |
| `src/dsp/features.ts` | Turns audio into a print: 21 bands of spectrum and 3 measures of saturation |
| `src/dsp/match.ts` | Compares the print with 3,626 reference prints, fitting the EQ for each amp and cab |
| `src/dsp/nam-offline.ts` | Hosts the NAM worklet outside an AudioContext, so amps are measured with the engine that plays them |
| `scripts/build-prints.ts` | Renders the reference prints |

To rebuild the prints or repeat the evaluation, clone [nam-wasm](https://github.com/tone-3000/nam-wasm) and have `ffmpeg` installed:

```sh
export NAM_LIBRARY=/path/to/nam-wasm/library EVAL_DIR=/tmp/calco-eval
mkdir -p $EVAL_DIR
node scripts/build-prints.ts
node scripts/eval-render.ts
python scripts/eval-mix.py backing.wav htdemucs_6s_fp16weights.onnx  # see the file for both inputs
node scripts/evaluate.ts
```

## The library

**Add to the library** opens a GitHub issue with your link filled in. When a maintainer labels it `approved`, a workflow checks the link, adds the sound to `public/sounds.json` and publishes the site. The issue also asks how close the sound is and whether the real gear is documented, which is how Calco gets checked against real songs.

## Contributing

The most useful things right now: reports from Firefox, Safari and real guitars, songs where the answer is known and Calco gets it wrong, and better ways to estimate drive. Run `npm test` and `npm run build` before opening a pull request.

## Credits and license

MIT. The captures come from TONE3000's open library and from VoLum, by Lum. The cabs and riffs are TONE3000's, and the demo song was made for Calco from one of those riffs. See [THIRD_PARTY.md](THIRD_PARTY.md). Calco is not affiliated with TONE3000 or any amp maker.
