# Updating the film portfolio

All portfolio text, links, posters, and video URLs live in [`content.json`](./content.json). You can update that file without changing the page code.

## Add or edit a project

In `content.json`, edit an existing project or copy one object in the `projects` list and update these fields:

- `title`: the displayed film or project title.
- `category`: the filter label, such as `Short film`, `Sponsored film`, or `Campaign`.
- `descriptor`: the small format label on the poster.
- `description`: optional one sentence.
- `poster`: a local path such as `assets/my-film.jpg` (add the image to `film/assets/` first) or an HTTPS image URL. For a YouTube thumbnail, use `https://i.ytimg.com/vi/VIDEO_ID/maxresdefault.jpg`.
- `videoUrl`: a YouTube or Vimeo watch/share URL. The site creates the player embed automatically.
- `projectUrl`: the main project page to open when a project has no video or when visitors choose its title link.
- `sourceUrl`: an optional catalogue page link shown beside the player action.

You can paste ordinary YouTube links (`youtube.com/watch?v=…`, `youtu.be/…`, `youtube.com/shorts/…`) or Vimeo links (`vimeo.com/…`, `player.vimeo.com/video/…`). Do not paste embed code.

## Add the hero reel

Set `hero.reelUrl` near the top of the same file to the reel’s YouTube or Vimeo URL. The hero will show a play control and open it in the same player as the gallery. The reel poster and its alternative text are controlled by `hero.poster` and `hero.posterAlt`.

## Publish an update

Edit `film/content.json` in the GitHub web interface or in your editor, then commit the change to `main`. GitHub Pages publishes the update automatically.
