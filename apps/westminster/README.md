# The Court · Westminster

From the repository root, install the locked dependencies with `pnpm install --frozen-lockfile`. Start the single-player campaign with `pnpm play`. The server listens on loopback port 4177. Stop it with Ctrl+C.

## Your two reigns

The game writes to `apps/westminster/.data/reigns.json` on this computer. Both slots and their council minutes are in that file. **Menu → Your reigns** lets you put one reign aside and start another or switch back. Both pick up where you left them. Back up the file while the server is stopped.

Every browser using the same server shares these saves. Keep the server local, since it has no login. Saves include your words to the court and are ignored by Git.

## Optional second opinions

Written counsel works for the whole campaign. To add a model, choose one provider when you start the game. Configuration comes from the server process environment. The campaign does not load the original game's environment file. Keep secrets out of source files, client settings and shell history.

| Provider | Set before starting | Where the question goes |
| --- | --- | --- |
| Ollama | `LLM_PROVIDER=ollama` and `OLLAMA_MODEL` set to an installed model tag | The local Ollama server on loopback port 11434 |
| Groq | `LLM_PROVIDER=groq` and `GROQ_API_KEY`. Optionally set `GROQ_MODEL` to override `openai/gpt-oss-20b` | Groq |
| OpenRouter | `LLM_PROVIDER=openrouter`, `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` | OpenRouter and the upstream provider it selects |

For example, with Ollama running and the indicated model already installed locally, start the game from a POSIX shell.

```sh
LLM_PROVIDER=ollama OLLAMA_MODEL=gemma3:4b pnpm play
```

1. Go to **Menu → Council advice**. Check the model name and enable **Offer second opinions in this browser**. Changing the model requires a new opt-in.
2. Try asking “Suppose the guild and priory shared custody of a bridge chest. Could a jury rotate its two keys between their wardens?” The councillor responds from the written record first.
3. Use the second opinion button to send that question, the adviser’s name and office, the sitting number, the petition title and its available terms. Hosted providers may charge for each request. The game sends no transcript or save file. For local play choose a genuinely local model in Ollama.
4. Read the advice in the conversation or the chronicle. The model cannot issue an order. If it is unavailable you can continue with written advice.

To return to written advice, clear the checkbox. Restart the server with `LLM_PROVIDER=written` to disable the provider altogether.

## Play

The game opens with **Your first audience**, a short practice hearing. You can skip it, pick up the lesson after a reload, or choose **Menu → Replay tutorial**. Each reign remembers its own place. Practice has a separate conversation and never enters a ruling into the campaign.

Talk to the court using the message box or choose a suggested reply. Try “Ask Bray”, “Who disagrees?”, “Check that claim” and “Show my options”. Draft an order, then say “Seal it” or “Change my mind”. Ask “Who is waiting?” to hear another petition. “Close the sitting” brings up the weekly confirmation. Choose **Clerk** or type “help” to see the options, the people behind each proposal and the other petitions waiting. You can leave a draft open while hearing another case, then return to the petition marked **Draft held**. The menu holds your ledger, map, records and settings.

The six councillors have different abilities, personal interests and reasons to shade their advice. A claim can be mistaken or self-serving. The clerk checks it against the real figures. A councillor remembers whose advice you took. Once a week, entrust a draft to a councillor to try for an extra benefit. The outcome depends on his office, ability and relationship with you. He leaves the room until the week closes. A failed commission costs one legitimacy. These character traits and encounters are historical fiction.

The council library contains **144 case files, 325 ordinary rulings and 18 further rulings unlocked by questioning witnesses**. Its 96 regional petitions cover waterways, markets, workshops, parish life, customary rights, ports, household provision and husbandry. Across the complete library, 42 papers depend on earlier business. Who returns can depend on the choice you made, the season, the condition of a district and the constituency you asked to hear. A fresh campaign opens with twelve four-petition sittings. Most later weeks hear two regional matters. Four intervening weeks add a scheduled reckoning, and the final sitting hears two closing warrants. The opening campaign seed seats 108 cases over the reign.

Use **Call a witness** to put one question under oath per sitting. Seek new terms or give a constituency a public hearing. When a proposed ruling costs a group standing, you can offer a bargain. You reserve their next audience and promise a favourable ruling. Breaking your word brings back their grievance and damages your legitimacy. The sealed return preserves the figures at the time of your order.

**A boy called Richard** opens a twelve-part inquiry into the [York claimant](https://www.dib.ie/biography/warbeck-perkin-a8914). The Ward family, depositions, money trail and spring proclamation are fictional. The clerk tells you when a reply is due. Review the evidence or write to Bruges through the atlas. Each chapter has a closing date, and the evidence you secure determines which final instructions you can send.

In the shire register, search the 21 mapped seats for a trade, a petitioner or a case title. Each seat has an institution and two local witnesses with written testimony and a follow-up answer. England’s towns, shires and the English-held Pale of Calais make up 18 seats in the domestic accounts. The remaining three represent Île-de-France, Normandy and Brittany across the Channel. Customs and public order respond to conditions across the domestic seats. The engine also draws on 27 written dispatches when settling the weekly accounts.

The atlas divides the world's land into 377 selectable provinces. Western Europe has 187, including the 21 campaign seats. The other 190 cover the rest of the world. Districts use a town as their centre where the setting supports one. Elsewhere a geographic anchor identifies the land or waterway. Choose **World** to see the whole map or **England** to return to the campaign. Select land or search for a seat to open its record. Adjoining-province links follow shared land borders.

**Political** shows the opening affiliation recorded at a province's centre. The perimeter is a game approximation based on distance to neighbouring centres and the shape of the coast. It can cross historical frontiers. **Economic**, **Unrest** and **Works** show the current sitting's figures where the campaign keeps returns. Economic also marks places with a written trade account. **Military** shows the original scenario’s fixed opening garrison estimates for eight districts. Each mode identifies where it lacks a return. [Original England scenario](../server/data/scenarios/default.england_1492.json)

Twenty-three province records contain an additional local voice and two questions to follow up. These authored scenes include a cloth broker’s clerk at Bruges, a harbour tally keeper at Kilwa and a copyist at Timbuktu. They are available to the player through the reader’s atlas. Westminster can send inquiries to fifteen correspondents on established European routes, one per sitting. The province record gives the return date. When the letter arrives, it enters the Chronicle and can lead to an audience with the constituency concerned.

Request an audience for parish households, merchants and staplers, crafts and guilds, clergy and foundations, or county gentry. The next sitting gives that constituency priority if it has an eligible case. Representatives’ standing affects what happens after a petition is sealed, including customs collection and the completion of works. Ask one of the six councillors to explain the accounts, the parties to a case, or the likely cost of its terms.

The spring settlement records how many of four aims you achieve.

- Retain at least £40,000 in the treasury after deducting outstanding warrants and any borrowing above the opening £8,000 debt.
- Finish with stability at 80 or higher.
- Bring relations with France to +10 or higher.
- Reach standing of at least 62 with three of the five constituencies.

## Historical setting

The Crown, the towns and the geography belong to the late fifteenth century. Individual petitions, local witnesses, their testimony and the settlements are historical fiction. Monetary values, constituency scores and the calendar of hearings are gameplay abstractions. Three collections give context for the records an English council might encounter.

- Bristol’s surviving port accounts record goods declared at the port and its outlying creeks. [Condon and Jones, Bristol customs accounts, March–July 1475](https://research-information.bris.ac.uk/en/datasets/bristol-1475-particulars-of-account-of-thomas-croft-and-john-lang/)
- York’s diocesan court papers and archbishops’ registers preserve evidence of church government and disputes. [University of York medieval collections](https://discover.york.ac.uk/collections/medieval/)
- Boroughs and villages held markets and fairs under locally varying grants and customs. [Centre for Metropolitan History, Gazetteer of Markets and Fairs in England and Wales to 1516](https://archives.history.ac.uk/gazetteer/fullintro.html)

Calais was an English possession in 1492. Across the Channel, Anne’s marriage to Charles VIII linked the Duchy of Brittany to the French Crown in 1491. Formal union followed in 1532. Scotland had its own king, James IV. The map distinguishes these jurisdictions and uses Wessex as the original scenario’s regional name for the district centred on Winchester. [Archives of Pas-de-Calais](https://www.archivespasdecalais.fr/patrimoines/Decouvrir/Patrimoine-architectural/L-eglise-Notre-Dame-de-Calais) · [Archives of Loire-Atlantique](https://archives.loire-atlantique.fr/44/l-union-a-la-france-1491-1570/c_23801) · [James IV](https://www.royal.uk/james-iv-r1488-1513)

## Asset credits

- The world atlas uses Natural Earth’s 1:10 million land, selected natural lakes at 1:50 million and shaded relief by Tom Patterson. Coastlines and lake outlines are modern geographic approximations. The opening political affiliations describe the year 1492. [Natural Earth public-domain terms](https://www.naturalearthdata.com/about/terms-of-use/) · [Natural Earth lakes](https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-lakes-reservoirs/) · [Shaded relief](https://www.naturalearthdata.com/downloads/50m-raster-data/50m-shaded-relief/)
- DM Sans, Spectral and Instrument Serif are bundled locally under the SIL Open Font License 1.1. [Spectral license](public/fonts/spectral-OFL.txt) · [DM Sans license](public/fonts/dmsans-OFL.txt) · [Instrument Serif license](public/fonts/instrumentserif-OFL.txt) · [Google Fonts source](https://github.com/google/fonts)
- The [historical paintings, councillor portraits and character sheets](public/art) and the [shire market](public/shire-market.webp) were generated for this campaign. The portraits are imagined likenesses.
