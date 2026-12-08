import type { BlogPost } from "@/lib/types";

/** Shown in demo mode only. Real posts are written in Admin → Blog. */
export const samplePosts: BlogPost[] = [
  {
    id: "p3",
    slug: "what-the-verified-stamp-means",
    title: "What the Verified stamp means, and why we check by hand",
    excerpt: "Anyone can build a website. Trust takes more. Here is what happens between an application and a stamp.",
    coverScene: "community",
    authorName: "The Givehall team",
    status: "published",
    publishedAt: "2026-12-05T15:00:00Z",
    sample: true,
    body: `When someone hears about a good cause, the first thing they do is look it up. What they find decides whether they help. That is why every organization on Givehall carries a Verified stamp, and why a person, not a program, decides who receives one.

## What we check

- Who the organization is: its registration, or references from people in its community who know its work.
- Who leads it: the people in charge, and how to reach them.
- Where its money goes: donations must go to the organization's own account, never to a personal one.

## Why a conversation matters

Documents tell part of the story. A short call with the team tells the rest. We ask what a normal week looks like, who they serve and what they would do with more support. Most of the time, these are the best conversations of our week.

> A stamp only means something if a person checked.

## What the stamp does not mean

Verification is not an audit, and it is not a ranking. It tells supporters that the organization is real, that its leaders are who they say they are, and that gifts reach the people doing the work.`,
  },
  {
    id: "p2",
    slug: "writing-updates-supporters-love",
    title: "Five habits of updates that supporters actually read",
    excerpt: "Short, specific and regular beats long and polished. A practical guide for busy teams.",
    coverScene: "reading",
    authorName: "The Givehall team",
    status: "published",
    publishedAt: "2026-11-28T15:00:00Z",
    sample: true,
    body: `The organizations that keep supporters close are rarely the ones with the most polished newsletters. They are the ones that share small, honest moments, often.

## 1. Lead with one person or one moment

"Twelve students sat their exams" is good. "Amina sat her final exam on Tuesday, the first in her family to finish secondary school" is better.

## 2. Keep it short

A photo and three sentences is plenty. Supporters read updates on their phones, between other things.

## 3. Say what changed

Before and after, in plain words. What is different this month because of the work?

## 4. Be honest about the hard parts

A delayed harvest or a broken pump builds trust when it is shared openly, along with what you are doing about it.

## 5. Post regularly

Once a month is a good rhythm. A page that changes tells visitors the work is alive.`,
  },
  {
    id: "p1",
    slug: "why-we-started-givehall",
    title: "Why we started Givehall",
    excerpt: "Small organizations do some of the most important work in the world. Too often, nobody can find them.",
    coverScene: "home",
    authorName: "The Givehall team",
    status: "published",
    publishedAt: "2026-11-20T15:00:00Z",
    sample: true,
    body: `Many of the organizations doing the most important work are also the smallest. They run feeding programmes, after-school libraries, scholarship funds and children's homes, often on almost nothing.

What they rarely have is a website, or the time and money to keep one up to date. When a donor or partner looks them up and finds nothing, trust never has a chance to begin.

## One shared home

Instead of every organization paying for its own website, Givehall builds and maintains one shared platform that gives each of them a professional site of their own, for free.

## Starting small, on purpose

We begin with one pilot partner, building and testing every feature alongside the people who will use it, before opening our doors more widely. If you lead a small organization and this sounds useful, we would love to hear from you.`,
  },
];
