# 3. Colour inventory before the sweep

`styles.css` and `about.css` held **145 different colour values** and five palettes that did not belong together. Screens: `before/`.

| Old palette | Where | Problem | Now |
|---|---|---|---|
| Red `#f4431c`, yellow `#ffb81f`, black | Buttons, hero, call band | Near the brand, not the brand | Ember, amber, logo black |
| Pink `#ffb3cf`, blue `#2142ab`, green `#0c6b49`, sky `#9ccbff` | Home categories, look | No link to the logo | Peach, ink, cocoa, ivory |
| Forest `#12382b`, champagne `#d3b173`, ivory `#f8f3e9` | Shop, bale page, featured bales | A separate "luxury" identity | Cocoa, amber, paper |
| Mauve `#b98686`, burgundy `#642020`, purple orbs | Why Choose Us | A separate identity | Ember-deep, cocoa, ember orbs |
| Mint `#d3f5e7`, taupe `#544c46` | New Arrivals shelf, About | One-off colours | Honey, cocoa |

After the sweep the stylesheets hold 73 values. That count includes the tokens, transparent shadows and shades, and pure white and black.
WhatsApp green stays because buyers recognise it. It is not used as decoration.
