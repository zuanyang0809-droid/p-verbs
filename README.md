# P-verbs

A research report on one letter, the 581 English verbs that begin with it, and one more.

Final project for VIS 2489 Parts of Speech, Harvard Graduate School of Design, fall 2026. By Anyang Zu.

**Live site** https://zuanyang0809-droid.github.io/p-verbs/

## The argument

Every interface is built from verbs, and each one carries a worldview about who acts and what is left to the person. The project follows the 581 single-word English verbs that begin with P in WordNet 3.0, from the mouth to the hand to the machine. Computing was born with 3 of them and borrowed 53, almost all verbs whose outcome is known before the act, such as push, paste, post and pin. The other 525, among them the verbs of change such as peel, prune and polish, are still only ours. After David Pye, computing borrowed the verbs of certainty and left the verbs of risk with us.

One verb is missing, the one the machine is named after. Compute comes from the Latin computare, com, together, and putare, to prune a vine. Strike out com and the machine goes with it. What is left, pute, is the person's part. The project proposes pute as the 582nd P-verb, to cut away part of a thing by hand, choosing each cut, so that what is left grows better, and to answer for the cut.

## The site

- `p-research/index.html`, **Research**, a report in five chapters, the mouth, the hand, the machine, certainty and risk, and studies
- `p-research/library.html`, **Library**, all 581 P-verbs as a field of words that sorts into a list. Click a word for its card, with its WordNet class, its climb to a root and two sentences
- `p-research/pute.html`, **Compute**, a dictionary entry for pute, each sense acted out by the word itself

## The demos the pages load

- `pute-into`, sense 01, the pute machine. Choose an input and an output, and PUTE marks what matters in yellow before laying everything out again in the new form
- `pute-senses`, the other senses of pute, acted out by the word
- `pute-word`, an earlier study, pute run on the word itself, cut back one layer at a time
- `pute-cut` and `pute-impute`, figures on the Compute page, the trade of a cut and imputability
- `pute-fold`, the headword at the top of the Compute page, its four letters hinged like a strip of paper
- `p-home`, the 3D P made of cells that opens the Research page
- `p-flicker`, `p-sentence`, `p-write`, studies in the Research report

## Run it locally

Serve the repository root, for example with `python3 -m http.server`, and open `http://localhost:8000/p-research/`.

## Images

Images by others are used here for study and critique. The Albion press photograph is from the Powerhouse Collection, Sydney. The historical prints of treading grapes, inking type and pulling the press are public domain, via Wikimedia Commons. The reference images on the Compute page were collected from Pinterest. Full credits are in the back matter of the Research page.
