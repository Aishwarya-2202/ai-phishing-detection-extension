const currentURL = window.location.href;

chrome.runtime.sendMessage({
    type: "CHECK_URL",
    url: currentURL
});

chrome.runtime.onMessage.addListener((msg) => {
    if (msg.warning) {
        alert(`${msg.warning}\nRisk Score: ${msg.score}`);
    }
});

let passwordFields = document.querySelectorAll("input[type='password']");

if (passwordFields.length > 0) {
    chrome.runtime.sendMessage({
        type: "LOGIN_PAGE",
        detected: true
    });
}

document.addEventListener("click", function(event) {
    let link = event.target.closest("a");

    if (link && link.href) {
        chrome.runtime.sendMessage({
            type: "CHECK_URL",
            url: link.href
        });
    }
});