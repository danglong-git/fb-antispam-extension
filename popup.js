const clientTokenInput = document.getElementById("clientToken");
const keywordsTextarea = document.getElementById("keywords");
const startDeleteBtn = document.getElementById("startDelete");
const addKeywordBtn = document.getElementById("addKeyword");
const clearKeywordsBtn = document.getElementById("clearKeywords");
const keywordListEl = document.getElementById("keywordList");

// Lưu keywords tạm trong popup
let keywords = [];

// Render danh sách keyword
function renderKeywords() {
    keywordListEl.innerHTML = "";
    keywords.forEach((kw, idx) => {
        const li = document.createElement("li");
        li.className = "flex justify-between items-center mb-1";
        li.innerHTML = `
            <span>${kw}</span>
            <button data-idx="${idx}" class="text-red-500 font-bold hover:text-red-700">x</button>
        `;
        keywordListEl.appendChild(li);
    });

    // Xoá 1 keyword
    document.querySelectorAll("#keywordList button").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const idx = e.target.dataset.idx;
            keywords.splice(idx, 1);
            renderKeywords();
        });
    });
}

// Add keyword từ textarea
addKeywordBtn.addEventListener("click", () => {
    const text = keywordsTextarea.value.trim();
    if (!text) return;

    const newKeywords = text.split("\n").map(k => k.trim()).filter(k => k);
    keywords.push(...newKeywords);
    keywordsTextarea.value = "";
    renderKeywords();
});

// Clear all keyword
clearKeywordsBtn.addEventListener("click", () => {
    keywords = [];
    renderKeywords();
});

// Gửi lệnh scan & delete spam sang content.js
startDeleteBtn.addEventListener("click", () => {
    const clientToken = clientTokenInput.value.trim();
    if (!clientToken) {
        alert("Vui lòng nhập client token!");
        return;
    }

    if (keywords.length === 0) {
        alert("Vui lòng nhập ít nhất 1 keyword!");
        return;
    }

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        chrome.tabs.sendMessage(tabs[0].id, {
            action: "scanAndDelete",
            clientToken: clientToken,
            keywords: keywords
        });
    });
});
