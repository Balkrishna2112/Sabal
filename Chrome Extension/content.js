const bookmarkBtn = document.getElementById('bookmarkBtn');
const bookmarkList = document.getElementById('bookmarkList');
const statusMsg = document.getElementById('statusMsg');

// Helper: Convert seconds to MM:SS
const formatTime = (s) => new Date(s * 1000).toISOString().substr(14, 5);

// Load saved bookmarks
const displayBookmarks = () => {
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['bookmarks'], (res) => {
            const list = res.bookmarks || [];
            renderList(list);
        });
    } else {
        statusMsg.innerText = "Extension API not detected. Load the folder into chrome://extensions to use.";
    }
};

const renderList = (list) => {
    bookmarkList.innerHTML = '';
    if (list.length === 0) {
        bookmarkList.innerHTML = '<div class="error-msg">No bookmarks yet.</div>';
        return;
    }

    list.forEach((bm) => {
        const div = document.createElement('div');
        div.className = 'bookmark-item';
        div.innerHTML = `<span>${bm.title.substring(0, 20)}...</span> <span class="time-badge">${formatTime(bm.time)}</span>`;
        div.onclick = () => {
            if (typeof chrome !== "undefined" && chrome.tabs) {
                chrome.tabs.create({ url: `https://www.youtube.com/watch?v=${bm.videoId}&t=${bm.time}s` });
            }
        };
        bookmarkList.appendChild(div);
    });
};

// Save current timestamp
bookmarkBtn.onclick = () => {
    if (typeof chrome !== "undefined" && chrome.tabs && chrome.tabs.query) {
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            // Check if we are actually on a YouTube page
            if (!tabs[0] || !tabs[0].url || !tabs[0].url.includes("youtube.com/watch")) {
                statusMsg.innerText = "Please open a YouTube video first.";
                return;
            }

            chrome.tabs.sendMessage(tabs[0].id, { action: "getCurrentTime" }, (response) => {
                if (chrome.runtime.lastError) {
                    statusMsg.innerText = "Error: Refresh the YouTube page once.";
                    return;
                }

                if (response) {
                    chrome.storage.local.get(['bookmarks'], (res) => {
                        const list = res.bookmarks || [];
                        list.push(response);
                        chrome.storage.local.set({ bookmarks: list }, () => {
                            statusMsg.innerText = "Saved!";
                            setTimeout(() => { statusMsg.innerText = ""; }, 2000);
                            displayBookmarks();
                        });
                    });
                }
            });
        });
    }
};

// Initial load
displayBookmarks();