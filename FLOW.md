# Capture and recall

Primary test scenario — you have finished a coffee and a friend later asks if the café is quiet enough to work in. The saved card should answer that question without a written review.

| State | Primary action | Alternate path |
| --- | --- | --- |
| Arrival | Confirm the proposed name and area with Check in | Different café opens selection. Not now returns to history |
| Journal | Open a visit, newest first | Add visit works without permission or a match |
| Venue | Pick a candidate or type name and area | Cancel returns to the arrival or journal screen it was opened from, without saving |
| Check-in | Select one answer per group, then Save visit | Change café preserves answers. Cancel discards the draft |
| Saved | Preview exactly one card | Decorate with a sticker, or return to all visits without sharing |
| Recall | Reopen any entry and share again | Dismiss native sharing and stay on the card |

## Question design

Keep all choices on one form. One tap selects or replaces an answer. Never auto-advance or preselect a recommendation.

| Prompt | Choices | Reason |
| --- | --- | --- |
| How was the coffee or food? | Okay / Good / Excellent | Quick overall impression |
| How did it feel? | Quiet / Buzzing / Loud | Sound level for a future visit |
| Best for what? | Work / Catching up / Both | A useful recommendation |
| Would you go back? | No / Maybe / Definitely | Personal verdict |

Test whether people need a negative taste option or a “neither” use case. Revise based on observed hesitation. The default path takes one confirmation, four answers and one save. Sharing is optional and outside the timer.

## Edge behavior for the next builds

Keep form input after a failed write. Focus the first unanswered group and name the issue. If changing venue is cancelled, return to the current draft. A repeated tap on Save must produce one record. A later intentional visit to the same café is a separate record. Keep a dismissed arrival out of the way for that visit. Always offer manual entry.
