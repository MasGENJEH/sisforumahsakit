const fs = require('fs');
const path = require('path');

const targetDirs = [
    'antrian-apotek',
    'antrian-dokter',
    'dokter',
    'obat',
    'pasien',
    'pasien-tindakan',
    'pegawai',
    'pegawai-ruangan',
    'rawat-inap',
    'resep-obat',
    'ruang-rawat-inap',
    'ruang-tindakan',
    'spesialisasi'
];

const basePath = path.join(__dirname, '..', 'resources', 'js', 'pages');

const replacements = [
    // Complex compound classes first
    [/\bbg-white\s+dark:bg-card\s+border\s+border-slate-200\s+dark:border-border\b/g, 'bg-card border border-border'],
    [/\bborder\s+border-slate-200\s+dark:border-border\s+bg-white\s+dark:bg-card\b/g, 'border border-border bg-card'],
    [/\bbg-white\s+dark:bg-card\s+border\b/g, 'bg-card border border-border'],
    [/\bbg-white\s+dark:bg-card\b/g, 'bg-card'],
    [/\bbg-white\s+border\s+border-slate-200\b/g, 'bg-card border border-border'],
    [/\bbg-white\s+border-slate-200\b/g, 'bg-card border-border'],
    [/\bborder-slate-200\s+dark:border-border\b/g, 'border-border'],
    [/\bborder-slate-100\s+dark:border-border\/40\b/g, 'border-border/40'],
    [/\bborder-slate-100\s+dark:border-border\b/g, 'border-border'],
    [/\bborder-slate-200\b/g, 'border-border'],
    [/\bborder-slate-100\b/g, 'border-border/60'],
    [/\bborder-slate-300\b/g, 'border-border'],
    
    // Backgrounds
    [/\bbg-slate-50\s+dark:bg-secondary\/60\b/g, 'bg-secondary/60'],
    [/\bbg-slate-50\s+dark:bg-secondary\/50\b/g, 'bg-secondary/50'],
    [/\bbg-slate-50\s+dark:bg-secondary\/40\b/g, 'bg-secondary/40'],
    [/\bbg-slate-50\b/g, 'bg-secondary/50'],
    [/\bbg-slate-100\s+dark:bg-muted\/70\b/g, 'bg-muted/70'],
    [/\bbg-slate-100\s+dark:bg-muted\b/g, 'bg-muted'],
    [/\bbg-slate-100\b/g, 'bg-muted'],
    [/\bbg-slate-200\b/g, 'bg-muted'],
    [/\bbg-white\b/g, 'bg-card'],

    // Text compound classes
    [/\btext-slate-900\s+dark:text-foreground\b/g, 'text-foreground'],
    [/\btext-slate-900\s+dark:text-slate-100\b/g, 'text-foreground'],
    [/\btext-slate-800\s+dark:text-foreground\b/g, 'text-foreground'],
    [/\btext-slate-700\s+dark:text-foreground\b/g, 'text-foreground'],
    [/\btext-slate-600\s+dark:text-muted-foreground\b/g, 'text-muted-foreground'],
    [/\btext-slate-500\s+dark:text-muted-foreground\b/g, 'text-muted-foreground'],
    [/\btext-slate-400\s+dark:text-muted-foreground\b/g, 'text-muted-foreground'],

    // Standalone text classes
    [/\btext-slate-900\b/g, 'text-foreground'],
    [/\btext-slate-800\b/g, 'text-foreground'],
    [/\btext-slate-700\b/g, 'text-foreground/90'],
    [/\btext-slate-600\b/g, 'text-muted-foreground'],
    [/\btext-slate-500\b/g, 'text-muted-foreground'],
    [/\btext-slate-400\b/g, 'text-muted-foreground'],
    [/\btext-slate-300\b/g, 'text-muted-foreground/60'],
    [/\btext-gray-900\b/g, 'text-foreground'],
    [/\btext-gray-500\b/g, 'text-muted-foreground'],

    // Teal text / accents
    [/\btext-teal-700\s+dark:text-\[#26A8B1\]\b/g, 'text-primary'],
    [/\btext-teal-700\s+dark:text-teal-400\b/g, 'text-primary'],
    [/\btext-teal-700\b/g, 'text-primary'],
    [/\btext-teal-800\b/g, 'text-primary/90'],
    [/\btext-teal-600\b/g, 'text-primary'],

    // Hovers & interactive
    [/\bhover:bg-slate-50\/80\s+dark:hover:bg-accent\/40\b/g, 'hover:bg-accent/40'],
    [/\bhover:bg-slate-50\s+dark:hover:bg-accent\/40\s+dark:hover:bg-accent\/40\b/g, 'hover:bg-accent/40'],
    [/\bhover:bg-slate-50\s+dark:hover:bg-accent\/40\b/g, 'hover:bg-accent/40'],
    [/\bhover:bg-slate-50\b/g, 'hover:bg-accent/40'],
    [/\bhover:bg-slate-100\s+dark:hover:bg-accent\/40\b/g, 'hover:bg-accent/40'],
    [/\bhover:bg-slate-100\b/g, 'hover:bg-accent/40'],
    [/\bhover:text-slate-900\b/g, 'hover:text-foreground'],
    [/\bhover:border-slate-300\b/g, 'hover:border-primary/50'],

    // Divides
    [/\bdivide-slate-100\s+dark:divide-border\/40\b/g, 'divide-border/40'],
    [/\bdivide-slate-100\b/g, 'divide-border/40'],
    [/\bdivide-slate-200\b/g, 'divide-border']
];

let totalChanges = 0;

['detail.tsx'].forEach(targetFile => {
    targetDirs.forEach(dir => {
        const filePath = path.join(basePath, dir, targetFile);
        if (!fs.existsSync(filePath)) return;

        let content = fs.readFileSync(filePath, 'utf8');
        let original = content;

        for (const [pattern, replacement] of replacements) {
            content = content.replace(pattern, replacement);
        }

        if (content !== original) {
            fs.writeFileSync(filePath, content, 'utf8');
            console.log(`Updated: ${dir}/${targetFile}`);
            totalChanges++;
        }
    });
});

console.log(`Total files updated: ${totalChanges}`);
