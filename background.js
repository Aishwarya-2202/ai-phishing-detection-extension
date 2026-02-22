console.log("Background started");

let lastCheckedURL = null;

function showAlert(risk, url) {

    chrome.windows.create({
        url: "data:text/html," + encodeURIComponent(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Security Warning</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    background: #0f172a;
                    color: white;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    height: 100vh;
                    margin: 0;
                }
                .card {
                    background: #1e293b;
                    padding: 30px;
                    border-radius: 12px;
                    width: 420px;
                    box-shadow: 0 0 20px rgba(0,0,0,0.5);
                }
                h2 {
                    color: #ef4444;
                    margin-bottom: 15px;
                }
                .risk {
                    font-size: 20px;
                    margin: 10px 0;
                }
                button {
                    margin-top: 20px;
                    padding: 10px 18px;
                    border: none;
                    background: #ef4444;
                    color: white;
                    border-radius: 6px;
                    cursor: pointer;
                    font-size: 14px;
                }
                button:hover {
                    background: #dc2626;
                }
                .url {
                    font-size: 13px;
                    color: #cbd5f5;
                    word-break: break-all;
                }
            </style>
        </head>
        <body>
            <div class="card">
                <h2>⚠ Suspicious Website Detected</h2>
                <div class="risk">Risk Score: <b>${risk}</b></div>
                <div class="url">${url}</div>
                <button onclick="window.close()">OK</button>
            </div>
        </body>
        </html>
        `),
        type: "popup",
        width: 480,
        height: 360
    });

}

function checkURL(url) {

    // Ignore extension popup URLs
    if (!url || url.startsWith("data:") || url.startsWith("chrome")) {
        return;
    }

    // Prevent duplicate checks
    if (url === lastCheckedURL) {
        return;
    }

    lastCheckedURL = url;

    console.log("Checking:", url);

    fetch("http://127.0.0.1:5000/analyze", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ url: url })
    })
    .then(res => res.json())
    .then(data => {

        console.log("AI Result:", data);

        if (data.risk > 40) {
            showAlert(data.risk, url);
        }

    })
    .catch(err => console.error(err));

}


// Detect URL changes
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {

    if (tab.url) {
        checkURL(tab.url);
    }

});