chrome.runtime.onInstalled.addListener(() => {  //add this file to extension
  chrome.storage.sync.get(["geminiApiKey"], (result) => {   //prompts to enter the APIkey
    if (!result.geminiApiKey) {
      chrome.tabs.create({  //navigate to a new-options tab if APIkey not available
        url: "options.html",
      });
    }
  });
});