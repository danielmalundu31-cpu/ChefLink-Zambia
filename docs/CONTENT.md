# Content and media

## Company profile coverage

The supplied nine-page profile is bundled unchanged as **public/media/cheflink-profile.pdf**. The website arranges its information for visitors and paraphrases the longer paragraphs. This map helps the owner keep the two versions aligned.

| Profile page | Website placement |
| --- | --- |
| 1 · Cover | Chef’s hat and link emblem, brand colours, company name |
| 2 · Overview | Home and About, including company type, location, industry and purpose |
| 3 · About us | About, recruitment approach and career support |
| 4 · Vision, mission, values | About, including the five mission goals and all six values |
| 5 · Services | Services directory, four individual hiring pages and For chefs |
| 6 · Executive structure | Our team, with all eight portraits, roles, abbreviations and responsibilities |
| 7 · Audience and approach | Services and About, including eight client groups and three placement principles |
| 8 · Competitive advantage and commitment | About, under Why ChefLink and Our commitment |
| 9 · Contacts and tagline | Contact, footer, homepage headline and advert closing frame |

## Contact ownership

- The profile gives **+260 978 295 434**, **+260 777 305 855** and **+260 779 727 698** for telephone calls, **cheflinkzambia@gmail.com** for email and **Lusaka, Zambia** as the location.
- **+260 963 703 478** is the separately requested WhatsApp destination. The contact form builds its link from the configured digits 260963703478. The customer reviews and sends the message in WhatsApp.
- The profile lists **Cheflink Zambia** on Facebook and TikTok without direct account addresses. The footer and contact page label their links as searches. When the actual profile links are available, update the URLs in **src/content.js** and the search wording in **src/ui.js** and **src/pages.js**.
- The website credit identifies Daniel Malundu as designer and developer, with Lusaka and his email. It appears after the business details. It is separate from the team directory and company enquiries.
- No street address, opening times, prices, job vacancies, testimonials, client endorsements or response-time promises have been added.

## Advert and assets

The film uses a photo montage of realistic generated chef scenes and details from the company profile. It has animated typography, original instrumental backing and a synthetic English voice using Flite’s SLT voice. It does not show an executive speaking or claim that the illustrative chefs work for the agency. The eight actual executive portraits come from the supplied PDF. DM Sans and Fraunces fonts are served locally with their OFL licences.

| Time | Spoken copy |
| --- | --- |
| 0–3.5 s | Need a chef for a busy weekend? |
| 3.5–7.5 s | Or someone to lead your kitchen for years? |
| 7.5–13 s | ChefLink Zambia connects hotels and restaurants with trained, verified chefs. |
| 13–17 s | From weddings to family dinners at home, |
| 17–20.5 s | find the right chef for your table. |
| 20.5–25 s | Are you a chef? Let us help you find your next role. |
| 25–30 s | Message ChefLink Zambia on WhatsApp today. |

To replace the advert, export a 16:9 H.264 MP4 with AAC audio and web-optimised playback to **public/media/cheflink.mp4**. Update **public/media/cheflink.vtt** to match the narration. Update the duration labels in **src/pages.js** and the film poster in **src/ui.js** as needed. Rebuild the portable preview after making changes.

## Maintenance notes

The **/admin** area manages enquiries. Edit company content through the source files in VS Code. Review it with the company whenever an executive, contact, service or business commitment changes. Rebuild and restart the server after adding or renaming public files. Use `npm test` to check public links, API behavior, staff authentication, backup rotation, WhatsApp draft construction and the guide.
