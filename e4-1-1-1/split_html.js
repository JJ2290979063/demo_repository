const fs = require('fs');

const file = 'src/main/resources/templates/zhihu.html';
const cssFile = 'src/main/resources/static/css/style.css';
const jsFile = 'src/main/resources/static/js/main.js';

let content = fs.readFileSync(file, 'utf8');

// 1. Extract Tailwind config from head
const tailwindConfigMatch = content.match(/<script>\s*tailwind\.config\s*=\s*{[\s\S]*?}\s*<\/script>/);
let tailwindConfig = '';
if (tailwindConfigMatch) {
    tailwindConfig = tailwindConfigMatch[0];
}

// Extract any style tags (if they exist, usually Tailwind projects might have a bit of custom css)
const styleMatch = content.match(/<style>([\s\S]*?)<\/style>/);
let customCss = '';
if (styleMatch) {
    customCss = styleMatch[1].trim();
    if(customCss) {
        fs.writeFileSync(cssFile, customCss, 'utf8');
        content = content.replace(styleMatch[0], '<link rel="stylesheet" href="/css/style.css">');
    } else {
        content = content.replace(styleMatch[0], '');
    }
}

// We need to fix the head script injection first. Previous edits accidentally put main JS logic into the <head> Tailwind config script block.
// Let's grab ALL script logic.
const scripts = [];
let scriptRegex = /<script>([\s\S]*?)<\/script>/g;
let match;
let finalJsContent = '';

while ((match = scriptRegex.exec(content)) !== null) {
    const scriptContent = match[1].trim();
    if (scriptContent.includes('tailwind.config')) {
       // Keep tailwind config in HTML for CDN to work, but we will fix it if it was corrupted
    } else if (scriptContent.includes('Global State') || scriptContent.includes('checkLoginStatus') || scriptContent.includes('document.addEventListener')) {
        finalJsContent += scriptContent + '\n\n';
    }
}

// Remove all script blocks that are NOT tailwind config
content = content.replace(/<script>([\s\S]*?)<\/script>/g, (fullMatch, scriptContent) => {
    if (scriptContent.includes('tailwind.config')) {
        // Just extract the tailwind part in case it was merged with other stuff
        const twMatch = scriptContent.match(/tailwind\.config\s*=\s*{[\s\S]*?theme:\s*{[\s\S]*?}[\s\S]*?}/);
        if(twMatch) {
             return `<script>\n${twMatch[0]}\n</script>`;
        }
        return fullMatch;
    }
    return ''; // Remove other scripts
});

// Write to JS file
if (finalJsContent) {
    fs.writeFileSync(jsFile, finalJsContent, 'utf8');
    // Add the JS file reference right before </body>
    content = content.replace('</body>', '    <script src="/js/main.js"></script>\n</body>');
}


// Clean up any empty newlines left behind
content = content.replace(/\n\s*\n\s*\n/g, '\n\n');

fs.writeFileSync(file, content, 'utf8');
console.log("Successfully split HTML, CSS, and JS!");
