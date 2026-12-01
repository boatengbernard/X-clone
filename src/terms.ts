/**
 * Selah's Terms of Service, shown from the sign-up page (and mirrored in site/terms.html).
 * Bump `version` when members must agree again; each account stores the version it accepted.
 * Draft: have it reviewed by a lawyer and fill in the [BRACKETED] details before the public launch.
 */
export interface TermsSection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
}

export const TERMS: { version: string; updated: string; intro: string[]; sections: TermsSection[] } = {
  "version": "2026-12-01",
  "updated": "1 December 2026",
  "intro": [
    "These Terms of Service are an agreement between you and Selah (“Selah”, “we”, “us”). They cover your use of the Selah app and website. Please read them: by creating an account or using Selah, you agree to them. If you do not agree, please do not use Selah."
  ],
  "sections": [
    {
      "heading": "1. Who can use Selah",
      "paragraphs": [
        "You must be at least 13 years old to create an account. If the law where you live sets a higher age for using online services without a parent’s consent, you must meet that age or have that consent.",
        "One person, one account. The details you give us, including your name and email address, must be true, and you must keep them up to date."
      ]
    },
    {
      "heading": "2. Your account",
      "paragraphs": [
        "You are responsible for what happens on your account. Keep your password private, use one you don’t use elsewhere, and tell us straight away if you think someone else has used your account. If you sign in with another service such as Google, that service’s own terms also apply to that sign-in."
      ]
    },
    {
      "heading": "3. What Selah is for",
      "paragraphs": [
        "Selah is a place to share Scripture, devotions, sermons, prayer requests and honest questions with believers from every Christian tradition, and with seekers and guests who want to listen. Disagreeing about belief is welcome. Treating people with contempt is not."
      ]
    },
    {
      "heading": "4. Community rules",
      "paragraphs": [
        "When you post, reply or send anything on Selah, you agree not to:"
      ],
      "list": [
        "mock, insult or demean anyone for their faith, tradition, doubt or lack of faith;",
        "harass, threaten, bully or intimidate anyone, or encourage others to;",
        "post hateful content about people because of their race, ethnicity, nationality, sex, gender, disability, age or any other part of who they are;",
        "pretend to be someone else, or mislead people about who you are or what church or ministry you represent;",
        "post spam, scams, advertising, fundraising appeals you are not authorised to make, or links that harm devices;",
        "share sexual content, graphic violence, or anything that sexualises or endangers children;",
        "share other people’s private information, including their prayer needs, health or contact details, without their permission;",
        "post anything illegal, or encourage anyone to break the law or harm themselves or others;",
        "try to break, overload, scrape or get around the security of Selah, or use automated accounts."
      ]
    },
    {
      "heading": "5. Prayer requests and personal matters",
      "paragraphs": [
        "Prayer requests and personal posts can be seen by other members. Share only what you are comfortable with others reading, and never share someone else’s situation in a way that could identify them without their permission. Members praying for you is an act of care, not a promise of any outcome."
      ]
    },
    {
      "heading": "6. Your posts and photos",
      "paragraphs": [
        "You own what you post. By posting on Selah, you give us a non-exclusive, worldwide, royalty-free permission to store, copy, display and share your posts and photos on Selah, only so that we can run and show the service, for as long as they stay on Selah. You can delete your posts at any time; copies may remain in backups for a short time afterwards.",
        "Only post words, photos and recordings that you have the right to share. Don’t post photos of other people where they could reasonably object, and never post photos of children without their parent’s or guardian’s permission."
      ]
    },
    {
      "heading": "7. Scripture, sermons and copyright",
      "paragraphs": [
        "Many Bible translations, books, songs and sermons are protected by copyright. Quote them in reasonable amounts, give credit, and follow the translation’s or author’s rules. If you believe something on Selah infringes your copyright, write to us at [CONTACT EMAIL] with the details and we will look into it promptly."
      ]
    },
    {
      "heading": "8. Reports, moderation and enforcement",
      "paragraphs": [
        "Any member can report a post. Moderators review reports and may hide or remove content that breaks these terms. If someone breaks them seriously or repeatedly, we may limit, suspend or close their account. Posts are never removed only because they express a different belief or tradition. If we act on your content or account, we will tell you why when we can, and you can ask us to look again."
      ]
    },
    {
      "heading": "9. Links and other services",
      "paragraphs": [
        "Selah lets you share links and videos from services such as YouTube, Instagram, X, TikTok and Snapchat. That content belongs to its creators and those services’ own terms apply to it. We are not responsible for other websites or services."
      ]
    },
    {
      "heading": "10. No ads",
      "paragraphs": [
        "Selah does not show ads and does not sell your attention or your personal information. If we ever introduce paid features, we will explain the price and terms clearly before you are asked to pay anything."
      ]
    },
    {
      "heading": "11. Your information",
      "paragraphs": [
        "To run Selah we store your account details (such as your name, username, email address and tradition), what you post, and how you use the app (such as your reactions, follows and reports). We use this only to provide, protect and improve Selah, never to sell or advertise to you. Our Privacy Policy, shown alongside these terms when you sign up, explains this in full."
      ]
    },
    {
      "heading": "12. Closing your account",
      "paragraphs": [
        "You can stop using Selah at any time and ask us to delete your account. We may suspend or close an account that breaks these terms, puts others at risk, or where the law requires it."
      ]
    },
    {
      "heading": "13. Not professional advice",
      "paragraphs": [
        "Posts on Selah reflect the views of the people who write them, not of Selah. Nothing on Selah is medical, legal, financial or professional counselling advice. If you or someone else is in danger or thinking about self-harm, contact your local emergency services or a crisis line straight away."
      ]
    },
    {
      "heading": "14. Our responsibility to you",
      "paragraphs": [
        "We work hard to keep Selah running, safe and kind, but it is provided “as is” and “as available”. We cannot promise it will always be available, error-free, or that every member will follow these terms.",
        "To the fullest extent the law allows, Selah will not be liable for indirect or consequential losses, lost data or lost profits arising from your use of Selah, or for what other members post or do. Nothing in these terms limits any rights you have under consumer law that cannot be limited."
      ]
    },
    {
      "heading": "15. Disputes and governing law",
      "paragraphs": [
        "If you have a problem with Selah, please contact us first so we can try to put it right. These terms are governed by the laws of [COUNTRY], and disputes will be handled by the courts there, unless the law where you live gives you the right to bring a claim locally."
      ]
    },
    {
      "heading": "16. Changes to these terms",
      "paragraphs": [
        "If we change these terms in a meaningful way, we will tell members in the app before the change takes effect and may ask you to agree again. If you keep using Selah after that, the new terms apply."
      ]
    },
    {
      "heading": "17. Contact",
      "paragraphs": [
        "Questions, reports or requests about these terms: [CONTACT EMAIL]."
      ]
    }
  ]
};
