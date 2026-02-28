document.addEventListener("DOMContentLoaded", async () => {

  const problemTitle = document.getElementById("problem-title");
  const generateBtn = document.getElementById("generate-btn");
  const hintsSection = document.getElementById("hints-section");
  const hint1 = document.getElementById("hint1");
  const hint2 = document.getElementById("hint2");
  const hint3 = document.getElementById("hint3");
  const loading = document.getElementById("loading");

  const chatBox = document.getElementById("chat-box");
  const sendBtn = document.getElementById("send-btn");
  const userInput = document.getElementById("user-input");

  let currentProblem = null;
  let apiKey = null;

  // ==============================
  // Load API Key
  // ==============================

  chrome.storage.sync.get(["geminiApiKey"], (result) => {
    if (!result.geminiApiKey) {
      problemTitle.innerText = "Set your Gemini API key in Options";
      return;
    }
    apiKey = result.geminiApiKey;
  });

  // ==============================
  // Fetch Problem Data
  // ==============================

  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });

    chrome.tabs.sendMessage(
      tab.id,
      { type: "GET_PROBLEM_DATA" },
      (response) => {

        if (chrome.runtime.lastError) {
          problemTitle.innerText = "Content script not loaded";
          return;
        }

        if (response && response.title) {
          currentProblem = response;
          problemTitle.innerText = response.title;
        } else {
          problemTitle.innerText = "Open a LeetCode problem page";
        }
      }
    );

  } catch (error) {
    problemTitle.innerText = "Error loading problem";
  }

  // ==============================
  // Generate AI Hints
  // ==============================

  generateBtn.addEventListener("click", async () => {

    if (!currentProblem) {
      alert("Open a LeetCode problem first!");
      return;
    }

    if (!apiKey) {
      alert("Please set your Gemini API key in options.");
      return;
    }

    loading.classList.remove("hidden");
    hintsSection.classList.add("hidden");

    try {

      const prompt = `
You are an algorithm mentor.

Problem Title: ${currentProblem.title}

Problem Description:
${currentProblem.description}

Generate exactly 3 hints:
Level 1: Very small directional hint.
Level 2: Stronger conceptual hint.
Level 3: Almost complete approach hint.

Do NOT give full solution.
Format as:
LEVEL1:
LEVEL2:
LEVEL3:
`;

      const aiResponse = await callGemini(prompt);

      const level1 = aiResponse.match(/LEVEL1:(.*?)(LEVEL2:|$)/s);
      const level2 = aiResponse.match(/LEVEL2:(.*?)(LEVEL3:|$)/s);
      const level3 = aiResponse.match(/LEVEL3:(.*)/s);

      hint1.innerText = level1 ? level1[1].trim() : "Hint unavailable";
      hint2.innerText = level2 ? level2[1].trim() : "Hint unavailable";
      hint3.innerText = level3 ? level3[1].trim() : "Hint unavailable";

      hintsSection.classList.remove("hidden");

    } catch (error) {
      alert("Failed to generate hints.");
      console.error(error);
    }

    loading.classList.add("hidden");

  });

  // ==============================
  // Chat Section (Gemini Powered)
  // ==============================

  sendBtn.addEventListener("click", sendMessage);
  userInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") sendMessage();
  });

  async function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;

    if (!apiKey) {
      alert("Set your Gemini API key first.");
      return;
    }

    addMessage(message, "user");
    userInput.value = "";

    addMessage("Thinking...", "bot");

    try {

      const chatPrompt = `
You are helping solve this problem:

${currentProblem?.title}

${currentProblem?.description}

User question:
${message}

Give helpful guidance but do not reveal full solution unless explicitly asked.
`;

      const reply = await callGemini(chatPrompt);

      removeLastBotMessage();
      addMessage(reply, "bot");

    } catch (error) {
      removeLastBotMessage();
      addMessage("Error generating response.", "bot");
    }
  }

  function addMessage(text, type) {
    const msgDiv = document.createElement("div");
    msgDiv.classList.add("chat-message", type);
    msgDiv.innerText = text;
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  function removeLastBotMessage() {
    const messages = document.querySelectorAll(".bot");
    if (messages.length > 0) {
      messages[messages.length - 1].remove();
    }
  }

  // ==============================
  // Gemini API Call
  // ==============================

  async function callGemini(prompt) {

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            temperature: 0.3
          }
        })
      }
    );

    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error?.message || "API request failed");
    }

    const data = await res.json();

    return (
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response generated."
    );
  }

});