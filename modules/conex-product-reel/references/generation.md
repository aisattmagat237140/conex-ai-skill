# Generating the product shots (Higgsfield connector)

Costs below are what the reference run paid; always re-quote before spending.

## 1. Upload the cut-outs

`media_upload` for each product PNG, PUT the bytes with curl, then `media_confirm`. Crop the PNGs
to their visible pixels first (threshold the alpha; stray faint pixels make a loose box).

## 2. Five stills - `gpt_image_2_6`, 9:16, about 0.75 credits each

Pass the cut-outs as `image_references`. Every prompt ends with the same two guards, because the
label is what the client checks first:
"Keep the product and its label exactly as in the references, sharp and legible. Do not add any
extra text or logos."

| Shot | Prompt idea |
| --- | --- |
| Plain | Ordinary unedited smartphone snapshot of the products on a plain table at home, flat dull lighting, slightly off-centre, a little everyday clutter. Looks like a seller's phone photo. |
| Studio | Premium studio shot, products centred on a glossy black reflective surface, overhead spotlight, coloured rim light matching each product, soft mist. Products in the middle third. |
| Close-up | Cinematic macro of one product at a slight low angle, water droplets, glowing backlight in the product's colour, floating particles, very shallow depth of field. |
| Lifestyle | The products in the place they are used, golden-hour light, relevant props, soft background blur, no people. |
| Final promo | Key visual on a round podium, bold split or themed background, clean empty space in the top and bottom quarters for text. |

Adapt the props, colours and setting to the product. No people: faces drift and distract.

## 3. Four clips - `seedance_2_5`, mode `omni_reference`, 5 s, 9:16, no audio

Use each still's job id as `start_image`. 720p cost 35 credits each and matches the stills'
resolution; 1080p was 80 each. One camera move plus ambient motion per clip, and the same guard:
"The product stays perfectly still and rigid; its shape, colours and all label text stay exactly as
in the first frame. No new objects, no text, no people."

| Shot | Motion |
| --- | --- |
| Studio | Slow dolly-in, mist drifting, a glint crossing the product |
| Close-up | Slow tilt up, particles rising, droplets sliding |
| Lifestyle | Gentle sideways slide, light flickering through leaves |
| Final promo | Slow push-in, background energy moving |

Generation takes 5-8 minutes. Wait with a background timer rather than polling every 15 seconds.

After download: transcode to 1080x1920 30 fps, sample frames 0, 60 and 110 of each clip to confirm
the label held, and note any dark or wide opening to trim. The plain photo stays a still - it is
meant to look like a snapshot.

## 4. Music - `elevenlabs_music_v2_5`, 30 s, `force_instrumental`

Ask for exactly 120 BPM in 4/4, starting on the downbeat with no intro, clean enough for a
voiceover, with a lift partway through and a clean final hit a few seconds before the end.
