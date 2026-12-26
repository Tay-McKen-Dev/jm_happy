# Smiling Phrases :)

A small widget that puts a happy phrase where an ad would usually go.

It's a source of simple joy at a time when most of the internet is trying to sell you something. Add it to your site to share a bit of sunshine with whoever visits your corner of the web.

**[See it live](https://jmhappy.vercel.app/test.html)**


![The Smiling Phrases widget in three sizes](screenshot.png)

## Add it to your site

Paste this where you want the widget to appear:

```html
<div class="smiling-phrases" data-size="300x250" data-theme="sunny"></div>
<script src="https://jmhappy.vercel.app/widget.js" async></script>
```

For more than one widget, add more `<div>` lines and keep a single `<script>` line after the last one.

### Options

| Attribute | Values | Default |
| --- | --- | --- |
| `data-size` | `300x250`, `728x90`, `320x50` | `300x250` |
| `data-theme` | `sunny`, `shadow`, `midnight`, `ocean`, `forest`, `edgy` | `sunny` |

Visitors can also pick their own theme with the gear icon. Their choice is saved in their browser and overrides `data-theme`.

## How it works

1. `widget.js` finds every `.smiling-phrases` element on the page and builds a box inside it.
2. It asks `/api/random` for something happy.
3. The API, a Vercel serverless function, reads the approved items from Supabase and picks one at random.
4. The widget shows the phrase and shrinks the text if it doesn't fit.

A few choices behind it:

- **Shadow DOM** keeps the widget's styles and the host site's styles from affecting each other.
- **Weighted picks** make some phrases rarer. A phrase with weight 10 shows up ten times as often as one with weight 1.
- **A built-in fallback** shows "Hello, Internet :)" if the API can't be reached, so the space is never empty.
- **Phrases are inserted as plain text**, never as HTML, so a submitted phrase can't run code on someone's site.

## Built with

- JavaScript, with no front-end framework
- Vercel for hosting and the serverless API
- Supabase (PostgreSQL) for the phrases

## Project files

| File | Purpose |
| --- | --- |
| `widget.js` | The embeddable widget |
| `api/random.js` | API that returns one random approved item |
| `phrases_csv.csv` | Phrase list with weights |
| `test.html` | Test page showing all three sizes |

## Run your own copy

1. Create a Supabase table called `items` with the columns `type`, `text`, `image_url`, `credit`, `weight` and `approved`.
2. Turn on row level security and add a policy that lets the public read approved items only.
3. Import `phrases_csv.csv` into the table.
4. Deploy this repository to Vercel with the environment variables `SUPABASE_URL` and `SUPABASE_ANON_KEY`.
5. Change the `API` address at the top of `widget.js` to your own Vercel address.

## What's next

- Pet photo submissions, with credit to the person who sent them

## Author

Made by Taylor McKenzie ([@Tay-McKen-Dev](https://github.com/Tay-McKen-Dev))
