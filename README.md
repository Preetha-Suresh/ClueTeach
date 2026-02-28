# ClueTeach – AI-Powered Chrome Extension for Coding Hints

## Problem Statement

While solving coding problems on platforms like LeetCode, users often switch tabs to search for hints or explanations. This breaks focus and reduces productivity. Additionally, many resources provide full solutions instead of guided hints, which affects learning.

---

## Purpose

To build a lightweight Chrome Extension that provides context-aware, AI-generated hints directly within the browser — encouraging guided problem-solving without revealing full solutions.

---

## How It Works

1. The user opens a LeetCode problem.
2. The extension detects the active tab.
3. A content script extracts the problem title and description.
4. The popup sends this extracted content to the Gemini API.
5. The AI model generates structured hints.
6. The hints are displayed inside the extension popup.

All API calls are handled asynchronously using `fetch` and `async/await`.

---

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript  
- **Browser Platform:** Chrome Extension (Manifest V3)  
- **AI Integration:** Gemini REST API (`gemini-3-flash-preview`)  
- **Programming Concepts:** DOM manipulation, messaging APIs, asynchronous programming  

---

## Features

- Context-aware problem detection  
- Real-time AI-generated hints  
- Structured hints (no full solution dumping)  
- Popup-based lightweight UI  
- Error handling for API failures  
- Manifest V3 secure architecture  
