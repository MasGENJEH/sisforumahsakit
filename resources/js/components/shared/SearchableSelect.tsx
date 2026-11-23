import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, ChevronDown, X, Loader2, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SearchableOption {
    value: string | number;
    label: string;
    sublabel?: string;
}

interface SearchableSelectProps {
    value: string | number;
    onChange: (value: string) => void;
    placeholder?: string;
    searchPlaceholder?: string;
    options?: SearchableOption[];
    fetchUrl?: string;
    formatOption?: (item: any) => SearchableOption;
    error?: string;
    required?: boolean;
    disabled?: boolean;
    className?: string;
}

export function SearchableSelect({
    value,
    onChange,
    placeholder = 'Pilih opsi...',
    searchPlaceholder = 'Cari...',
    options: initialOptions = [],
    fetchUrl,
    formatOption,
    error,
    required = false,
    disabled = false,
    className,
}: SearchableSelectProps) {
    const [open, setOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [options, setOptions] = useState<SearchableOption[]>(initialOptions);
    const [loading, setLoading] = useState(false);
    const [selectedLabel, setSelectedLabel] = useState<string>('');
    const [selectedSublabel, setSelectedSublabel] = useState<string | undefined>();

    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

    // Sync initial options if passed
    useEffect(() => {
        if (initialOptions.length > 0) {
            setOptions(initialOptions);
        }
    }, [initialOptions]);

    // Resolve selected label
    useEffect(() => {
        if (!value) {
            setSelectedLabel('');
            setSelectedSublabel(undefined);
            return;
        }

        const found = options.find((opt) => String(opt.value) === String(value));
        if (found) {
            setSelectedLabel(found.label);
            setSelectedSublabel(found.sublabel);
        } else if (fetchUrl && !selectedLabel) {
            // Fetch the specific item if not in current options
            fetch(`${fetchUrl}/${value}`)
                .then((r) => r.json())
                .then((res) => {
                    const item = res.data ?? res;
                    if (formatOption) {
                        const opt = formatOption(item);
                        setSelectedLabel(opt.label);
                        setSelectedSublabel(opt.sublabel);
                    } else if (item?.nama) {
                        setSelectedLabel(item.nama);
                        setSelectedSublabel(item.no_rm ? `RM: ${item.no_rm}` : undefined);
                    }
                })
                .catch(() => {});
        }
    }, [value, options, fetchUrl, formatOption]);

    // Search query with debounce
    const performSearch = useCallback(
        (query: string) => {
            if (!fetchUrl) {
                // Local filter
                if (!query.trim()) {
                    setOptions(initialOptions);
                } else {
                    const q = query.toLowerCase();
                    setOptions(
                        initialOptions.filter(
                            (opt) =>
                                opt.label.toLowerCase().includes(q) ||
                                (opt.sublabel && opt.sublabel.toLowerCase().includes(q)),
                        ),
                    );
                }
                return;
            }

            // Remote fetch
            setLoading(true);
            const params = new URLSearchParams();
            if (query.trim()) {
                params.set('search', query.trim());
            }
            params.set('per_page', '30');

            fetch(`${fetchUrl}?${params.toString()}`)
                .then((r) => r.json())
                .then((res) => {
                    const list = res.data ?? res ?? [];
                    if (formatOption) {
                        setOptions(list.map(formatOption));
                    } else {
                        setOptions(
                            list.map((item: any) => ({
                                value: item.id,
                                label: item.nama ?? item.nama_ruangan ?? item.title ?? String(item.id),
                                sublabel: item.no_rm
                                    ? `RM: ${item.no_rm}`
                                    : item.spesialisasi?.nama_spesialisasi ?? undefined,
                            })),
                        );
                    }
                })
                .catch(() => {})
                .finally(() => setLoading(false));
        },
        [fetchUrl, formatOption, initialOptions],
    );

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const query = e.target.value;
        setSearchQuery(query);

        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        debounceTimerRef.current = setTimeout(() => {
            performSearch(query);
        }, 300);
    };

    // Close on click outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Focus search input when dropdown opens
    useEffect(() => {
        if (open) {
            setTimeout(() => {
                inputRef.current?.focus();
            }, 50);
            // Fetch initial options if empty
            if (options.length === 0 && fetchUrl) {
                performSearch('');
            }
        } else {
            setSearchQuery('');
        }
    }, [open, fetchUrl, performSearch, options.length]);

    const handleSelect = (opt: SearchableOption) => {
        onChange(String(opt.value));
        setSelectedLabel(opt.label);
        setSelectedSublabel(opt.sublabel);
        setOpen(false);
    };

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation();
        onChange('');
        setSelectedLabel('');
        setSelectedSublabel(undefined);
    };

    return (
        <div ref={containerRef} className={cn('relative w-full', className)}>
            {/* Hidden native input for form validation */}
            {required && (
                <input
                    type="text"
                    value={value || ''}
                    required={required}
                    onChange={() => {}}
                    className="sr-only"
                    tabIndex={-1}
                    aria-hidden="true"
                />
            )}

            {/* Trigger Button */}
            <button
                type="button"
                onClick={() => !disabled && setOpen(!open)}
                disabled={disabled}
                className={cn(
                    'flex h-10 w-full items-center justify-between rounded-md border px-3 py-2 text-sm text-left transition-colors',
                    'bg-white dark:bg-card border-slate-200 dark:border-border text-slate-900 dark:text-foreground',
                    'focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary',
                    disabled && 'cursor-not-allowed opacity-50',
                    error && 'border-red-500 dark:border-red-500',
                )}
            >
                <div className="flex items-center gap-2 truncate">
                    {selectedLabel ? (
                        <div className="flex items-baseline gap-2 truncate">
                            <span className="font-medium truncate">{selectedLabel}</span>
                            {selectedSublabel && (
                                <span className="text-xs text-slate-500 dark:text-muted-foreground">
                                    ({selectedSublabel})
                                </span>
                            )}
                        </div>
                    ) : (
                        <span className="text-slate-400 dark:text-muted-foreground">{placeholder}</span>
                    )}
                </div>

                <div className="flex items-center gap-1 shrink-0 ml-2">
                    {value && !disabled && (
                        <span
                            onClick={handleClear}
                            className="p-0.5 rounded-full hover:bg-slate-100 dark:hover:bg-secondary text-slate-400 hover:text-slate-600 dark:hover:text-foreground"
                            title="Hapus pilihan"
                        >
                            <X className="h-3.5 w-3.5" />
                        </span>
                    )}
                    <ChevronDown
                        className={cn(
                            'h-4 w-4 text-slate-400 transition-transform duration-200',
                            open && 'rotate-180',
                        )}
                    />
                </div>
            </button>

            {/* Dropdown Menu */}
            {open && (
                <div className="absolute z-50 mt-1 w-full rounded-md border border-slate-200 dark:border-border bg-white dark:bg-card shadow-lg animate-in fade-in-50 zoom-in-95 duration-150">
                    {/* Search Input Box */}
                    <div className="p-2 border-b border-slate-100 dark:border-border">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 dark:text-muted-foreground" />
                            <input
                                ref={inputRef}
                                type="text"
                                value={searchQuery}
                                onChange={handleSearchChange}
                                placeholder={searchPlaceholder}
                                className="w-full h-8 pl-8 pr-3 text-xs rounded-md bg-slate-50 dark:bg-secondary/50 border border-slate-200 dark:border-border text-slate-900 dark:text-foreground placeholder:text-slate-400 dark:placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                                onKeyDown={(e) => {
                                    if (e.key === 'Escape') setOpen(false);
                                }}
                            />
                            {loading && (
                                <Loader2 className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 animate-spin text-teal-600 dark:text-[#00818A]" />
                            )}
                        </div>
                    </div>

                    {/* Options List */}
                    <div className="max-h-60 overflow-y-auto p-1">
                        {loading && options.length === 0 ? (
                            <div className="py-6 text-center text-xs text-slate-400 dark:text-muted-foreground flex items-center justify-center gap-2">
                                <Loader2 className="h-4 w-4 animate-spin text-teal-600 dark:text-[#00818A]" />
                                <span>Mencari data...</span>
                            </div>
                        ) : options.length === 0 ? (
                            <div className="py-6 text-center text-xs text-slate-400 dark:text-muted-foreground">
                                Tidak ada data yang ditemukan.
                            </div>
                        ) : (
                            options.map((opt) => {
                                const isSelected = String(opt.value) === String(value);
                                return (
                                    <div
                                        key={opt.value}
                                        onClick={() => handleSelect(opt)}
                                        className={cn(
                                            'flex items-center justify-between px-3 py-2 text-xs rounded-md cursor-pointer transition-colors',
                                            isSelected
                                                ? 'bg-teal-50 text-teal-800 dark:bg-[#00818A]/25 dark:text-[#DBEDF3] font-medium'
                                                : 'text-slate-700 dark:text-foreground hover:bg-slate-100 dark:hover:bg-accent/40',
                                        )}
                                    >
                                        <div className="flex flex-col truncate pr-2">
                                            <span className="truncate">{opt.label}</span>
                                            {opt.sublabel && (
                                                <span className="text-[11px] text-slate-400 dark:text-muted-foreground truncate">
                                                    {opt.sublabel}
                                                </span>
                                            )}
                                        </div>
                                        {isSelected && (
                                            <Check className="h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-[#00818A]" />
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            )}

            {error && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{error}</p>}
        </div>
    );
}
