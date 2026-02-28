// content.js

// Function to extract problem details from LeetCode page
function extractProblemData() {
    try {

        // Use tab title (most stable method)
        const rawTitle = document.title;
        const title = rawTitle.replace(" - LeetCode", "").trim();

        // Description container (confirmed from your screenshot)
        const descriptionElement =
            document.querySelector('[data-track-load="description_content"]');

        const description = descriptionElement
            ? descriptionElement.innerText.trim()
            : "No description found";

        return {
            title,
            description,
            url: window.location.href
        };

    } catch (error) {
        console.error("Error extracting problem:", error);
        return null;
    }
}

// Listen for messages from popup.js or background.js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {

    // If popup requests problem data
    if (request.type === "GET_PROBLEM_DATA") {

        const problemData = extractProblemData();  // Extract latest problem info

        sendResponse(problemData);                 // Send data back to popup
    }
});


// Optional: Automatically send problem data when page loads
window.addEventListener("load", () => {

    const problemData = extractProblemData();  // Extract problem

    if (problemData) {

        // Notify background script that a problem is detected
        chrome.runtime.sendMessage({
            type: "PROBLEM_DETECTED",
            data: problemData
        });
    }
});