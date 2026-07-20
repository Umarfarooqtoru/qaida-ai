# Qaida AI

Qaida AI is a web-based, kid-friendly Arabic letter learning app built with **React + Vite + Tailwind CSS + Firebase**. It teaches all 28 Arabic letters, compares confusing shapes like **ج / ح / خ**, tracks weak letters per child, and adapts quizzes using a lightweight local AI engine.

## Features

- Parent login/register with Firebase auth support and local fallback for development
- Multi-child profiles with separate progress, streaks, stars, XP, and badges
- Full 28-letter dataset with English names, Urdu names, audio paths, dot metadata, and positional forms
- Adaptive quiz engine with spaced repetition and weak-letter targeting
- Learn view with large Arabic cards, audio playback, shape comparison, and kid-friendly mascot tips
- Progress map with badges and parent dashboard with mastery breakdowns
- Tablet-first responsive interface with touch-friendly controls

## Tech Stack

- React 19 + Vite
- Tailwind CSS
- Firebase Auth + Firestore helpers
- Framer Motion
- React Router
- React Icons

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and fill in your Firebase keys:

```bash
cp .env.example .env
```

### 3. Start the app

```bash
npm run dev
```

Open the local Vite URL in your browser.

## Firebase Structure

The app uses this Firestore structure when Firebase is configured:

```text
users/{parentUid}/children/{childId}/letterProgress/{letterId}
```

When Firebase env variables are missing, the app automatically falls back to local browser storage so it can still be used for development and demos.

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## Adaptive Review Rules

- Wrong answer → review in 1 minute
- First correct answer → review in 1 day
- Second correct answer → review in 3 days
- Mastery above 80% → review in 7 days
- Mastery below 30% → identify-only questions
- Mastery between 30% and 60% → identify + recall questions
- Mastery above 60% → identify + recall + position + dot-count questions

## Audio

The app expects Arabic letter audio in `/public/audio`. If an audio file fails to play, the UI falls back to the browser's Arabic speech synthesis.
