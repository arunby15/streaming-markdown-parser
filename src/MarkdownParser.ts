const blogpostMarkdown = `# control

*humans should focus on bigger problems*

## Setup

\`\`\`bash
git clone git@github.com:anysphere/control
\`\`\`

\`\`\`bash
./init.sh
\`\`\`

## Folder structure

**The most important folders are:**

1. \`vscode\`: this is our fork of vscode, as a submodule.
2. \`milvus\`: this is where our Rust server code lives.
3. \`schema\`: this is our Protobuf definitions for communication between the client and the server.
`;

let currentContainer: HTMLElement | null = null;

/* =========================
   STREAMING STATE
   ========================= */
let mode: "text" | "inline" | "block" = "text";
let tickBuffer: string = "";
let activeNode: HTMLElement | Text | null = null;

// DO NOT EDIT
function runStream(): void {
    currentContainer = document.getElementById("markdownContainer");

    const tokens: string[] = [];
    let remainingMarkdown: string = blogpostMarkdown;

    while (remainingMarkdown.length > 0) {
        const tokenLength = Math.floor(Math.random() * 18) + 2;
        const token = remainingMarkdown.slice(0, tokenLength);
        tokens.push(token);
        remainingMarkdown = remainingMarkdown.slice(tokenLength);
    }

    const toCancel = setInterval(() => {
        const token = tokens.shift();
        if (token) {
            addToken(token);
        } else {
            clearInterval(toCancel);
        }
    }, 20);
}

/*
  TASK IMPLEMENTATION
*/
function addToken(token: string): void {
    if (!currentContainer) return;

    for (let i = 0; i < token.length; i++) {
        const ch = token[i];

        if (ch === "`") {
            tickBuffer += "`";

            if (tickBuffer === "```") {
                toggleCodeBlock();
                tickBuffer = "";
            }
            continue;
        }

        if (tickBuffer === "`") {
            toggleInlineCode();
            tickBuffer = "";
        }

        if (tickBuffer.length > 0) {
            appendText(tickBuffer);
            tickBuffer = "";
        }

        appendText(ch);
    }
}

/* =========================
   HELPERS
   ========================= */

function toggleInlineCode(): void {
    if (!currentContainer) return;

    if (mode === "inline") {
        mode = "text";
        activeNode = null;
    } else if (mode === "text") {
        mode = "inline";
        const code = document.createElement("code");
        code.style.background = "#eee";
        code.style.padding = "2px 4px";
        currentContainer.appendChild(code);
        activeNode = code;
    }
}

function toggleCodeBlock(): void {
    if (!currentContainer) return;

    if (mode === "block") {
        mode = "text";
        activeNode = null;
    } else {
        mode = "block";
        const pre = document.createElement("pre");
        pre.style.background = "#111";
        pre.style.color = "#0f0";
        pre.style.padding = "10px";
        pre.style.whiteSpace = "pre-wrap";
        currentContainer.appendChild(pre);
        activeNode = pre;
    }
}

function appendText(text: string): void {
    if (!currentContainer) return;

    if (!activeNode) {
        const node = document.createTextNode(text);
        currentContainer.appendChild(node);
        activeNode = node;
    } else {
        activeNode.textContent += text;
    }
}
// expose to browser
(window as any).runStream = runStream;
