/**
 * Selah's Privacy Policy, shown from the sign-up page (and mirrored in site/privacy.html).
 * Draft: have it reviewed by a lawyer and fill in the [BRACKETED] details before the public launch.
 */
import type { TermsSection } from './terms';

export interface PolicySection extends TermsSection {
  after?: string[];
}

export const PRIVACY: { version: string; updated: string; intro: string[]; sections: PolicySection[] } = {
  "version": "2026-12-01",
  "updated": "1 December 2026",
  "intro": [
    "Selah has no ads and nothing to sell, so we collect only what we need to run a calm, safe community. This Privacy Policy explains what we collect, why, who can see it, how long we keep it, and the choices and rights you have. It applies to the Selah app and website."
  ],
  "sections": [
    {
      "heading": "1. Who we are",
      "paragraphs": [
        "Selah is run by [ORGANISATION NAME AND ADDRESS], which is responsible for your personal information. For any privacy question or request, write to [CONTACT EMAIL]."
      ]
    },
    {
      "heading": "2. Information you give us",
      "list": [
        "Account details: your name, username, email address and password. We store only a scrambled (hashed) version of your password, never the password itself.",
        "Your tradition (for example Catholic, Baptist or Seeker), and anything you add to your profile, such as a bio, location, website or profile photo.",
        "What you share: posts, devotions, questions, prayer requests, replies, photos, and your Amens, prayers, follows and reading-circle activity.",
        "Reports you send about posts that may break our rules.",
        "If you sign in with Google: the name, email address, profile photo and account ID that Google shares with us. We never see your Google password.",
        "When you agreed to our Terms of Service, and which version you agreed to."
      ]
    },
    {
      "heading": "3. Information collected automatically",
      "list": [
        "A sign-in cookie that keeps you logged in. It is needed for Selah to work, and we do not use advertising or tracking cookies.",
        "Security records, such as sign-in attempts (the email address used, the time, and whether it succeeded) and the network address of the request, so we can stop people guessing passwords and misusing Selah.",
        "Basic technical logs kept by our hosting provider, such as error reports and request times, to keep Selah running.",
        "Preferences saved on your own device, such as light or dark mode."
      ]
    },
    {
      "heading": "4. Your faith and other sensitive information",
      "paragraphs": [
        "In many countries, religious belief is a special category of personal information. By choosing a tradition and posting about your faith, you agree to Selah using that information to run the features described here. We never sell it, never share it with advertisers, and never use it to target you.",
        "Prayer requests and personal posts can reveal health, family or other sensitive matters. Share only what you are comfortable with other members reading, and do not share other people’s details without their permission."
      ]
    },
    {
      "heading": "5. How we use your information",
      "list": [
        "To create and run your account and let you sign in, including sending password-reset emails you ask for.",
        "To show your posts, replies and profile to other members, and to build your feeds. Each feed post says why you are seeing it.",
        "To keep Selah safe: preventing spam and abuse, reviewing reports and enforcing our Terms of Service.",
        "To fix problems and understand, in overall numbers, how Selah is used so we can improve it.",
        "To meet legal obligations."
      ],
      "after": [
        "We do not sell your information, show ads, or build a profile of you for marketing."
      ]
    },
    {
      "heading": "6. Our legal reasons",
      "paragraphs": [
        "Where the law asks for a legal reason to use personal information (for example in the EU, the UK and many other countries), we rely on: providing the service you signed up for; your consent, for your tradition and other sensitive information you choose to share, which you can withdraw at any time; our legitimate interest in keeping Selah safe and working; and legal obligations."
      ]
    },
    {
      "heading": "7. Who can see what",
      "list": [
        "Other members can see your name, username, profile photo, tradition, bio and the posts, replies and photos you share.",
        "Photos you post are stored at web addresses that anyone with the link can open, so only post photos you are comfortable being seen outside Selah.",
        "Your email address and password are never shown to other members.",
        "Reports are seen only by Selah’s moderators, and the member you report is not told who reported them."
      ]
    },
    {
      "heading": "8. Who we share it with",
      "list": [
        "Service providers who host Selah’s servers, database and photo storage, and who deliver our emails. They handle your information only to run Selah for us, under contracts that require them to protect it.",
        "Google, only if you choose to sign in with Google.",
        "Video services such as YouTube or TikTok, only when you tap play on a video someone shared. Nothing loads from them before you tap, and once it does, their own privacy policy applies.",
        "Authorities, if the law requires it or to protect someone from serious harm.",
        "A new owner, if Selah is ever merged or transferred. We will tell you before your information becomes subject to a different privacy policy."
      ],
      "after": [
        "We never sell your personal information."
      ]
    },
    {
      "heading": "9. Photos",
      "paragraphs": [
        "Photos are resized on your device before upload, and the location data cameras add to photos is removed. Profile photos and post photos are deleted from storage when you replace or delete them."
      ]
    },
    {
      "heading": "10. How long we keep it",
      "list": [
        "Your account information stays while your account is open.",
        "Posts and photos you delete are removed from Selah straight away; copies may remain in backups for up to [30] days.",
        "Sign-in and security records are kept for up to [90] days.",
        "Reports are kept as long as needed to keep the community safe.",
        "When you delete your account, we delete your profile, posts and photos within [30] days, except anything the law requires us to keep."
      ]
    },
    {
      "heading": "11. Keeping it safe",
      "paragraphs": [
        "We use encrypted connections, store passwords only in hashed form, and limit who can access personal information. No system is perfectly secure, so please use a strong password you don’t use elsewhere, and tell us straight away at [CONTACT EMAIL] if you think something is wrong."
      ]
    },
    {
      "heading": "12. Your choices and rights",
      "paragraphs": [
        "You can edit your profile and tradition, and delete any of your posts, at any time in the app. Depending on where you live, you may also have the right to:"
      ],
      "list": [
        "get a copy of your personal information, including in a format you can take elsewhere;",
        "correct information that is wrong;",
        "have your information or your whole account deleted;",
        "object to or limit how we use your information;",
        "withdraw your consent at any time, without affecting what we did before;",
        "complain to your local data protection authority."
      ],
      "after": [
        "To use any of these rights, write to [CONTACT EMAIL]. We will reply within 30 days, and may need to check it is really you first."
      ]
    },
    {
      "heading": "13. Information stored in other countries",
      "paragraphs": [
        "Our service providers may store and process information in countries other than yours. When they do, we make sure your information gets the protection the law requires."
      ]
    },
    {
      "heading": "14. Children",
      "paragraphs": [
        "Selah is for people aged 13 and older. We do not knowingly collect information from younger children. If you believe a child under 13 has made an account, tell us at [CONTACT EMAIL] and we will delete it."
      ]
    },
    {
      "heading": "15. Changes to this policy",
      "paragraphs": [
        "If we change this policy in a meaningful way, we will tell members in the app before the change takes effect. The date at the top shows when it was last updated."
      ]
    },
    {
      "heading": "16. Contact",
      "paragraphs": [
        "Questions or requests about your privacy: [CONTACT EMAIL], or [ORGANISATION NAME AND ADDRESS]."
      ]
    }
  ]
};
