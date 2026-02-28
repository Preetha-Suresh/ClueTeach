document.addEventListener("DOMContentLoaded", () => {

  // Load saved API key if it exists
  chrome.storage.sync.get(["geminiApiKey"], (result) => {
    if (result.geminiApiKey) {
      document.getElementById("api-key").value = result.geminiApiKey;
    }
  });

  // Save API key when button is clicked
  document.getElementById("save-btn").addEventListener("click", () => {

    const apiKey = document.getElementById("api-key").value.trim();

    if (apiKey) {

      chrome.storage.sync.set({ geminiApiKey: apiKey }, () => {

        const successMessage = document.getElementById("success-message");
        successMessage.style.display = "block";

        // Close tab after short delay
        setTimeout(() => {

          window.close();

          // Fallback if window.close() doesn't work
          chrome.tabs.getCurrent((tab) => {
            if (tab) {
              chrome.tabs.remove(tab.id);
            }
          });

        }, 1000);

      });

    } else {
      alert("Please enter a valid API key.");
    }

  });

});