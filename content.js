console.log("FB Anti-Spam Extension Loaded");

// Lấy tất cả comment từ DOM Facebook
function getAllComments() {
    const commentNodes = document.querySelectorAll('div[aria-label="Comment"]');

    return [...commentNodes].map(node => {
        const msg = node.innerText || "";
        const id = node.getAttribute("data-commentid") || generateRandomId();

        return {
            id: id,
            text: msg,
            node: node
        };
    });
}

// random ID fallback
function generateRandomId() {
    return "cmt-" + Math.random().toString(36).substring(2, 10);
}

// Xoá comment theo DOM
function deleteCommentFromDOM(commentNode) {
    if (!commentNode) return;

    // Tìm nút Menu (3 chấm)
    const menuBtn = commentNode.querySelector('div[aria-label="Actions for this comment"]');

    if (menuBtn) {
        menuBtn.click();

        setTimeout(() => {
            // tìm nút delete
            const deleteBtn = [...document.querySelectorAll("span")]
                .find(el => el.innerText.includes("Delete") || el.innerText.includes("Xóa"));

            deleteBtn?.click();
        }, 500);
    }
}

// Lắng nghe tín hiệu từ popup →
chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === "scanAndDelete") {
        const keywords = msg.keywords;
        const serverUrl = msg.serverUrl;

        const comments = getAllComments();

        fetch(serverUrl + "/backend/api/v1/fb-check-spam", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                keywords: keywords,
                comments: comments.map(c => ({ id: c.id, text: c.text }))
            }),
        })
            .then(res => res.json())
            .then(data => {
                const spamIds = data.spamIds;

                comments.forEach(c => {
                    if (spamIds.includes(c.id)) {
                        console.log("Deleting spam:", c.text);
                        deleteCommentFromDOM(c.node);
                    }
                });
            })
            .catch(err => console.error("API ERROR:", err));
    }
});
