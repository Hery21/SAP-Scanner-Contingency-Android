# Design rules

Short rules for the screens of the app, so that the next screen looks like the others. Each rule has a reason, and most are kept by a test. The values
(colours, spacing, sizes, fonts) come from the theme (`src/theme/tokens.ts`), never from a screen.

## Buttons

- **A label is a verb of one to three words**, in sentence case: "Uji kirim data", "Keluar", "Sign out". It is not a sentence.
- **The explanation goes next to the button, not in it.** "(hanya untuk pengembangan)" was in a label and made it too long. It is now said once, by the
  badge and the title of the card around the buttons.
- **Keep a label to about 20 characters.** Indonesian is usually a third longer than English, so a label that fits in English can be too long in
  Indonesian. Look at both languages before a button is done.
- **A button has a minimum height, never a fixed one.** `minHeight` is 44 points, the smallest touch target. A label that wraps to two lines grows the
  button and keeps its room (`paddingVertical`). A fixed height is what made the label too full. A test keeps it.
- **The label wraps, it is not cut off.** It is centred, may shrink, and has no `numberOfLines`. A person who has made the text bigger in the settings of the
  phone must still read all of it.
- **Buttons that sit together are stacked, one under the other, as wide as their container.** Two buttons in a row each get half of a narrow phone.
- **One primary button for each screen.** The other buttons are secondary (an outline).

## Grouping

- **Things that belong together go in one card**: a surface colour, a border, a large corner, the padding of the theme. The sign-in, the settings and the
  scans use the same card. A group has a title, and the title is a heading for a screen reader.
- **Say once what the group is.** A badge ("Khusus dev") and a title tell what the card is for, so that its parts do not have to repeat it.
- **Space comes from the scale**: 4, 8, 12, 16, 24. Space between groups is larger than space inside a group.

## Text

- **Two levels of text colour**: the text colour for what is read first, the secondary colour for what explains it. Never lighter than a contrast of 4.5 to 1.
- **A line of text can wrap**: give it `flex: 1` or `flexShrink: 1` inside a row, so that it never pushes out of its card.
- **Colour is not the only message.** The dot that says which API is used has a text next to it. The badge has a word.

## Forms

- **A field is drawn from its spec** (FormField). The three kinds are a text field, a password field and a dropdown. A new screen does not draw its own fields.
- **Errors show on blur and on submit**, and never on a form that was just opened. A field that the operator cannot change shows its error only when the form is submitted.
- **A value from the account is shown, not hidden.** WH Code and WH Location are filled from the signed-in user, are not a button, and say where they come from ("Dari akun Anda"). Their text is the secondary colour, which is still dark enough to read: a field that is faded to 45 percent is not.
- **A dropdown opens a list from the bottom of the screen.** Every row is as high as a touch target, the chosen row has a tick as well as a colour, and there is a Close button. A press next to the list closes it.
- **A typed number is text with the number keyboard**, so that 00123 keeps its zeros.
- **The scan field waits for a complete form, and says why**, so that a scanner that fires into nothing is not a mystery.

## Before a screen is done

1. Look at it in **Indonesian and in English**. Indonesian first, because it is longer.
2. Look at it in the **light and in the dark** theme.
3. Make the text **larger** in the settings of the phone, and look again.
4. Look at it on a **small phone** (360 points wide).
