const fs = require('fs');
const path = require('path');

const basePath = path.join(__dirname, '..', 'resources', 'js', 'pages');

const displayFiles = [
    path.join(basePath, 'display', 'apotek.tsx'),
    path.join(basePath, 'display', 'poli.tsx')
];

const replacements = [
    // Root container
    [/\bmin-h-screen\s+bg-slate-50\s+text-slate-900\b/g, 'min-h-screen bg-background text-foreground'],

    // Headers & cards
    [/\bbg-white\s+border-b\s+border-slate-200\b/g, 'bg-card border-b border-border'],
    [/\bbg-white\s+border\s+border-slate-200\b/g, 'bg-card border border-border'],
    [/\bbg-white\s+border-2\b/g, 'bg-card border-2'],
    [/\bbg-white\s+hover:bg-slate-100\s+text-slate-700\s+border\s+border-slate-300\b/g, 'bg-card hover:bg-accent/40 text-foreground border border-border'],
    [/\bbg-white\s+border\s+border-slate-300\b/g, 'bg-card border border-border'],
    [/\bbg-white\b/g, 'bg-card'],

    // Secondary containers
    [/\bbg-slate-50\s+border\s+border-slate-200\b/g, 'bg-secondary/40 border border-border'],
    [/\bbg-slate-50\b/g, 'bg-secondary/40'],
    [/\bborder-slate-200\b/g, 'border-border'],
    [/\bborder-slate-100\b/g, 'border-border/60'],
    [/\bborder-slate-300\b/g, 'border-border'],
    [/\bbg-slate-100\b/g, 'bg-muted'],

    // Text classes
    [/\btext-slate-900\b/g, 'text-foreground'],
    [/\btext-slate-800\b/g, 'text-foreground'],
    [/\btext-slate-700\b/g, 'text-foreground/90'],
    [/\btext-slate-600\b/g, 'text-muted-foreground'],
    [/\btext-slate-500\b/g, 'text-muted-foreground'],
    [/\btext-slate-400\b/g, 'text-muted-foreground'],
    [/\btext-slate-300\b/g, 'text-muted-foreground/60'],

    // Teal primary
    [/\bbg-teal-700\b/g, 'bg-primary'],
    [/\bbg-teal-600\b/g, 'bg-primary'],
    [/\btext-teal-800\b/g, 'text-primary'],
    [/\btext-teal-700\b/g, 'text-primary'],
    [/\bbg-teal-50\s+text-teal-800\s+border\s+border-teal-200\b/g, 'bg-primary/15 text-primary border border-primary/30'],
    [/\bborder-teal-200\b/g, 'border-primary/30'],
    [/\bfocus-visible:ring-teal-700\b/g, 'focus-visible:ring-primary'],

    // Hover
    [/\bhover:bg-slate-100\b/g, 'hover:bg-accent/40'],
    [/\bhover:bg-slate-50\b/g, 'hover:bg-accent/40']
];

displayFiles.forEach(filePath => {
    if (!fs.existsSync(filePath)) return;

    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;

    for (const [pattern, replacement] of replacements) {
        content = content.replace(pattern, replacement);
    }

    if (content !== original) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated display: ${filePath}`);
    }
});
