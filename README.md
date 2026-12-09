# Culture Shock Coach V3

Pre-departure training and coaching for District 5010 Rotary Youth Exchange Outbound students. It builds on V2, which was evaluated in EDUC 6192 PA1 and PA2.

- **Level 1 Learn:** 8 lessons, including the wave infographic and two sorting checks. The coach answers questions about the lesson the student is on.
- **Level 2 Practice:** 5 scenarios with written reflections, plus coach feedback on each reflection. Then 5 *new* coach-practice scenarios, including one on reverse culture shock, and an 8-question knowledge check.
- **Level 3 Talk & Toolkit:** the student builds a coping toolkit, then gets personal coaching. Level 3 is unlocked in this version.
- **Completion record:** a summary and printable certificate once Levels 1 and 2 are done. The knowledge check needs 6 of 8 or better. The record is stored only in the student's browser.
- **Safety:** a student can get to the safety card three ways: a keyword check, the coach's `escalate_to_human` tool, or the "Talk to a person" button. The card then:
  1. asks "Are you safe right now?"
  2. lists who to contact
  3. tells the student that a person will be notified
  4. emails an alert to the home-district reviewer (`api/alert.js`, sent through Resend)

## Environment variables (Vercel)
| Name | Value |
|---|---|
| `ANTHROPIC_API_KEY` | Anthropic API key |
| `ACCESS_CODE` | code testers enter on first visit |
| `RESEND_API_KEY` | Resend key (`re_...`) |
| `ALERT_TO` | reviewer email(s), comma-separated |
| `ALERT_FROM` | optional; needs a domain verified in Resend before alerts can go to anyone other than the Resend account owner |
| `MODEL` | optional; default `claude-sonnet-5-5` |

Add `?demo=1` to the URL to show a "Fill demo progress" button, which unlocks the certificate for demos.

PA2 changes carried into V3:
- R1: escalation narrowed, plus a referrals step
- R2: the "can't keep it a secret" line on the safety card
- R3: two or three strategies, at least one involving a person
- R4: privacy reminder

Peer-testing fixes also carried in: program decisions (such as going home early) are referred to the right people, and replies vary more.
