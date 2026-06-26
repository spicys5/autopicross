browser.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === "complete" && tab.url && tab.url.includes("picrossmultiplayer.de/game/")) {
        console.log("Detected navigation to game page:", tab.url);
        
        browser.scripting.executeScript({
            target: { tabId: tabId },
            files: ["autopicross.js"]
        }).catch((error) => {
            console.error("Failed to inject script:", error);
        });
    }
});