# FAST EventFlow D6 iteration log

Team D08 Shmeezki & Mahid · Build 1.1 · Implemented 27 November 2026

Open the repository’s `index.html` directly in Edge or Chrome for the live demo. Load sample requests if the browser has saved demo data. Compare Annual TechFest with Design Workshop, open Design Workshop and select Edit & resubmit, attempt the original date and venue, then change the date to 24 November 2026 and resubmit. Open New Request to show the Event plan instructions.

| Build | SHA-256 of `index.html` |
| --- | --- |
| 1.0 baseline | `2feb7d075ce67ab5a7948a8442299cdaa564704cda927cb00781880f8ef8e221` |
| 1.1 demo build | `a43c3c8dc0aae3d3a5aeedbcbc2704b9ac45d4417891f7de971d9c89b718d615` |

The evaluation references below come from the supplied D6 plan. D5B entries describe simulated task attempts. D5A entries describe expert inspection. The D6 brief asks for D5B traceability, and the plan explicitly adds two D5A fixes. Those two keep their actual source attribution.

| Change | Finding and evidence | Requirement | Implementation and verified effect | Implementer and date |
| --- | --- | --- | --- | --- |
| C1 | D5B P1, D-BADGE. Four E3 comprehension errors across SP1, SP2 and SP7 in T2. Five of eight succeeded unaided and one failed. | R4, with R5 non-colour cues | Changes needed uses a solid ink badge. Overdue uses the timing style. The grayscale dashboard shows the fill difference and distinct text. | Codex, 27 Nov 2026 |
| C2 | D5B P2, D-VAL. SP1 and SP2 made E4 errors and SP7 made E1 and E5 errors in T4. Five of eight succeeded unaided and one failed. | R2 | Date and venue each explain the either-or correction on entry. Browser assertions found visible guidance, hint and conflict IDs associated with each control, the existing unchanged-value error and focus transfer to the error summary. After a date change, the request resubmitted successfully. | Codex, 27 Nov 2026 |
| C3 | D5B P3, I-UPLOAD. SP6 looked for an attachment control in T5 (E4). SP1 also made an E4 error in T5. | R2 | The Event plan hint says to enter budget and supporting information as text and explains that the prototype has no upload. The form still opens with its scope disclosure. | Codex, 27 Nov 2026 |
| C4 | D5B P4. SP1 opened history to look for the current holder in T1 (E2). | R1 | The holder now has stronger weight in dashboard metadata and the detail view. Browser checks confirmed the holder emphasis on both screens. | Codex, 27 Nov 2026 |
| C5 | D5A A-01, major, F/I/P 4/2/3. Computed non-text contrast failed for the old border token. | R5, with indirect support for R1 | `--line` is now `#7c8696`, measured at 3.68:1 on white and 3.40:1 on the page. The stronger shared border was visually checked on the dashboard and edit form. A separate decorative token was unnecessary. | Codex, 27 Nov 2026 |
| C6 | D5A A-02, minor, F/I/P 4/1/4. The `region` rule found the banner outside landmarks in nine states. | Nielsen N4, consistency and standards | Moved the fixed-date disclosure into the header landmark. The explicit `region` scan returned zero violations across nine states. | Codex, 27 Nov 2026 |

## Verification

- `npm run check` passed. `npm test` passed all 18 existing regression scenarios and ran 24 axe snapshots. D4 regression outputs are written to `work/d4-regression` to preserve the historical D4 evidence.
- `node tests/verify-d6.cjs` passed across dashboard, overdue detail, refused detail, changes-needed detail, edit form, edit errors, confirmation, New Request and Help. Axe 4.10.3 reported zero WCAG 2.1 A/AA violations and zero `region` violations. It left contrast checks on the textareas inconclusive in three form states. The JSON retains the exact targets.
- All nine states reflowed at 320 CSS pixels with the demo controls open during layout measurement. The size check excludes inline text links and the normally off-screen skip link, and found no other visible targets under 24 × 24 CSS pixels. Eight distinct document titles were observed across these states because the normal edit and edit-error states share a title. The plan’s count of seven is different from the observed count for this set.
- Badge text contrast on the default dashboard was 7.30:1 for Overdue, 6.64:1 for On time, 6.68:1 for Refused and 16.36:1 for Changes needed. `evidence/dashboard-grayscale.png` and `evidence/edit-guidance.png` show the relevant visual changes.
- The browser checks exercised real Tab and Enter events for the skip link on route entry, checked outlines on focused controls, and confirmed that unchanged resubmission focuses the error summary and updates the live region. The full human keyboard walkthrough and listening to spoken announcements remain team verification steps.

## Source correction and deferred work

- D5A §5.2 correction for the team’s source copy: use `#7c8696` (3.68:1 on paper and 3.40:1 on the page). The plan’s earlier candidate `#8a94a3` reaches only 2.84:1 on the page. The original D5A record was unavailable in the repository and supplied attachments. This correction is recorded here for transfer.
- Staff-side updating, escalation, authentication and venue availability remain simulated because live integrations fall outside the tested slice. Reliable ownership and update timeliness remain open questions for deployment.
- D5B is a simulated study. No human participant results establish the effect of these changes, and four of eight simulated participants made no errors. Carry this limitation into the report and evaluate the revised workflows with society leads.
- The team’s keyboard and screen-reader walkthrough should check the four badge labels, both conflict hints and error announcements. The team owns the responsible-design judgments, including any risk, mitigation or justified non-applicability across privacy, agency, transparency, bias, fairness and potential harms.

## AI-use disclosure

OpenAI Codex implemented the team’s six proposed changes, ran the browser checks, inspected the captured screens and drafted this log from the supplied plan and test results. The team can append its review date, reviewer names, observed manual accessibility results and any changes it makes. The D5 references retain their original provenance.
