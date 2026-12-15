# Operation Nova: Evacuate Kepler-7

A Phaser 3 math adventure game for middle school students (grades 6–8).

**Live URL:** https://ahuffaker-lang.github.io/operation-nova/

## Gameplay

- Walk your astronaut through Rescue Station Alpha using **WASD** or **arrow keys**
- Approach a terminal and press **E** to access it
- Solve the rate/time/distance problem (d = r × t) to unlock the launch bay door
- Complete all 3 terminals, then reach your ship and press **E** to escape
- Beat the 10-minute countdown before Kepler-7 goes supernova!

## GitHub Pages Deployment

```bash
# In your terminal:
git init
git add .
git commit -m "Initial Operation Nova build"
git branch -M main
git remote add origin https://github.com/ahuffaker-lang/operation-nova.git
git push -u origin main
```

Then go to your repo on GitHub → **Settings → Pages → Source: main branch / root** → Save.

Your game will be live at `https://ahuffaker-lang.github.io/operation-nova/` within a minute.

## Google Sheets Logging (optional)

To log student answers to your Google Sheet:

1. Open your existing Apps Script project (or create a new one)
2. Add this `doPost()` function to `Code.gs`:

```javascript
function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var ss = SpreadsheetApp.openById('YOUR_SHEET_ID');
  var sheet = ss.getSheetByName('NovaAttempts') ||
              ss.insertSheet('NovaAttempts');

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Timestamp','Student','Terminal','Correct','Answer','Attempts','TimeLeft','Event']);
  }

  sheet.appendRow([
    new Date(),
    data.student || '',
    data.terminal || data.event || '',
    data.correct !== undefined ? (data.correct ? 'Yes' : 'No') : '',
    data.answer || '',
    data.attempts || '',
    data.timeLeft || '',
    data.event || ''
  ]);

  return ContentService
    .createTextOutput(JSON.stringify({ success: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

3. Deploy as a web app (Execute as: **Me**, Who has access: **Anyone**)
4. Copy the deployment URL
5. In `js/config.js`, uncomment and set:
   ```javascript
   window.GAS_ENDPOINT = 'https://script.google.com/.../exec';
   ```
6. Push the update to GitHub

## Controls

| Key | Action |
|-----|--------|
| WASD / Arrow keys | Move astronaut |
| E | Interact with terminal / board ship |
| Enter | Submit answer (in problem panel) |
| ESC | Close problem panel |

## Extending the Game

- **Add more problems:** Edit `js/data/problems.js`
- **Add problem types:** Add entries to `PROBLEMS` and new terminals to `TERMINALS` in `StationScene.js`
- **Change countdown time:** Edit `TOTAL_TIME` in `StationScene.js`
- **Add a second theme/story:** Duplicate the scene files and create a new scene set
