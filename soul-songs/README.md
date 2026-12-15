# Soul Song Playlist feed

`tracks.json` is the live list of every song on https://www.chartsong.com/soul-songs, in playlist order.
The Earthstrology Device reads it at launch from:

https://gemb1123.github.io/GemBstar5813/soul-songs/tracks.json

Each track has `title`, `artist`, and `url` (the playable mp3). Credits always read "Erik Deutsch with Gemini Brett".
Whenever a song joins the chartsong.com playlist, the same song is added here, in the same position, and `updated` and `count` are bumped.
