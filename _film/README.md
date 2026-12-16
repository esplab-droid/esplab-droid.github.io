Film sources for the paper pages (protonic-films/, soec-stack/). Each film is a canvas animation with a deterministic `render(t)`; shared helpers in `lib.js`.

Render: `npm pack @fontsource/cormorant-garamond`, unpack into `fontsource-cormorant-garamond/` here (IBM Plex comes from ../fonts), then
`python3 render.py protonic-films.html ../protonic-films/Protonic_thin_films.mp4 30.5` (Playwright + ffmpeg). Output: 1920x1080, 30 fps, H.264, plus poster.jpg next to the video.
