console.log("FB Anti-Spam Extension Loaded");

// Lấy tất cả comment từ DOM Facebook
function getAllComments() {
    // Tìm container của bài viết đang mở
    // Ở Facebook post modal thường có role="dialog" và chứa div[role="article"]
    const postContainer = document.querySelector('div[role="dialog"]')
        || document.querySelector('div[role="main"]'); // fallback main feed

    if (!postContainer) return [];

    // Chỉ lấy comment bên trong postContainer
    const commentNodes = postContainer.querySelectorAll('div[role="article"]');

    return [...commentNodes].map(node => {
        const msg = node.innerText || "";
        const id = node.getAttribute("data-commentid") || "cmt-" + Math.random().toString(36).substring(2, 10);
        return { id, text: msg, node };
    });
}

// Random ID fallback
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
            // Tìm nút delete
            const deleteBtn = [...document.querySelectorAll("span")]
                .find(el => el.innerText.includes("Delete") || el.innerText.includes("Xóa"));

            if (deleteBtn) {
                deleteBtn.click();
                console.log("Deleted comment in DOM");
            }
        }, 500);
    }
}

// Lắng nghe tín hiệu từ popup
chrome.runtime.onMessage.addListener(async (msg) => {
    if (msg.action === "scanAndDelete") {
        const keywords = msg.keywords || [];
        const clientToken = msg.clientToken || "";
        if (!clientToken || keywords.length === 0) {
            console.warn("Client token hoặc keywords trống, không thể quét.");
            return;
        }

        const comments = getAllComments();

        try {
            // Gọi server backend mặc định
            const res = await fetch("http://localhost:8080/backend/api/v1/fb-check-spam", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${clientToken}`
                },
                body: JSON.stringify({
                    keywords: keywords,
                    comments: comments.map(c => ({ id: c.id, text: c.text }))
                })
            });

            const data = await res.json();
            const spamIds = data.spamIds || [];

            // Xoá comment spam
            comments.forEach(c => {
                if (spamIds.includes(c.id)) {
                    console.log("Deleting spam:", c.text);
                    deleteCommentFromDOM(c.node);
                }
            });

        } catch (err) {
            console.error("API ERROR:", err);
        }
    }
});
