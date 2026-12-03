(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,"[project]/src/components/Dashboard.jsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>Dashboard
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useLiquidGlass$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/hooks/useLiquidGlass.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/theme.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$FluidCursor$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/FluidCursor.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Navbar$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/Navbar.jsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
const DASH_LINKS = [
    {
        href: '#overview',
        label: 'Overview'
    },
    {
        href: '#growth',
        label: 'Growth'
    },
    {
        href: '#recent-activity',
        label: 'Recent activity'
    }
];
const KPIS = [
    {
        id: 'balance',
        label: 'Balance',
        value: '₹2,48,500',
        delta: '+6.4%',
        positive: true,
        tone: 'green',
        history: [
            192000,
            204000,
            211000,
            224500,
            233000,
            248500
        ]
    },
    {
        id: 'expenses',
        label: 'Expenses',
        value: '₹46,850',
        delta: '-2.4%',
        positive: false,
        tone: 'red',
        history: [
            52400,
            50100,
            48900,
            49400,
            48000,
            46850
        ]
    },
    {
        id: 'income',
        label: 'Income',
        value: '₹95,000',
        delta: '+4.1%',
        positive: true,
        tone: 'green',
        history: [
            86000,
            88500,
            91200,
            91200,
            92000,
            95000
        ]
    },
    {
        id: 'health',
        label: 'Financial Health',
        value: '84 / 100',
        delta: '+5 pts',
        positive: true,
        tone: 'green',
        history: [
            71,
            74,
            76,
            79,
            81,
            84
        ]
    }
];
const GROWTH_SERIES = {
    '7d': {
        delta: '+8.4%',
        max: 25000,
        ticks: [
            '25k',
            '20k',
            '15k',
            '10k',
            '5k'
        ],
        points: [
            {
                label: 'Mon',
                full: 'Mar 24',
                income: 12000,
                expense: 6400
            },
            {
                label: 'Tue',
                full: 'Mar 25',
                income: 14500,
                expense: 8200
            },
            {
                label: 'Wed',
                full: 'Mar 26',
                income: 18400,
                expense: 7100
            },
            {
                label: 'Thu',
                full: 'Mar 27',
                income: 11200,
                expense: 6800
            },
            {
                label: 'Fri',
                full: 'Mar 28',
                income: 23500,
                expense: 9400
            },
            {
                label: 'Sat',
                full: 'Mar 29',
                income: 6200,
                expense: 5300
            },
            {
                label: 'Sun',
                full: 'Mar 30',
                income: 9200,
                expense: 3650
            }
        ]
    },
    '1m': {
        delta: '+11.2%',
        max: 40000,
        ticks: [
            '40k',
            '30k',
            '20k',
            '10k',
            '5k'
        ],
        points: [
            {
                label: 'W1',
                full: 'Week 1',
                income: 32000,
                expense: 14200
            },
            {
                label: 'W2',
                full: 'Week 2',
                income: 19500,
                expense: 11800
            },
            {
                label: 'W3',
                full: 'Week 3',
                income: 26400,
                expense: 9900
            },
            {
                label: 'W4',
                full: 'Week 4',
                income: 36800,
                expense: 10950
            },
            {
                label: 'W5',
                full: 'Week 5',
                income: 14200,
                expense: 6400
            },
            {
                label: 'W6',
                full: 'Week 6',
                income: 22100,
                expense: 8700
            },
            {
                label: 'W7',
                full: 'Week 7',
                income: 28900,
                expense: 9200
            }
        ]
    },
    '3m': {
        delta: '+14.6%',
        max: 110000,
        ticks: [
            '110k',
            '85k',
            '60k',
            '35k',
            '10k'
        ],
        points: [
            {
                label: 'Oct',
                full: 'October',
                income: 86000,
                expense: 52400
            },
            {
                label: 'Nov',
                full: 'November',
                income: 88500,
                expense: 50100
            },
            {
                label: 'Dec',
                full: 'December',
                income: 91200,
                expense: 48900
            },
            {
                label: 'Jan',
                full: 'January',
                income: 92000,
                expense: 49400
            },
            {
                label: 'Feb',
                full: 'February',
                income: 95000,
                expense: 48000
            },
            {
                label: 'Mar',
                full: 'March',
                income: 95000,
                expense: 46850
            },
            {
                label: 'Proj',
                full: 'April Est.',
                income: 98500,
                expense: 44200
            }
        ]
    }
};
const EXPENSE_CATEGORIES = [
    {
        name: 'Groceries',
        amount: 15930,
        pct: 34,
        key: 'green'
    },
    {
        name: 'Housing & Utilities',
        amount: 13120,
        pct: 28,
        key: 'red'
    },
    {
        name: 'Food delivery',
        amount: 7960,
        pct: 17,
        key: 'yellow'
    },
    {
        name: 'Transport',
        amount: 5620,
        pct: 12,
        key: 'blue'
    },
    {
        name: 'Subscriptions',
        amount: 4220,
        pct: 9,
        key: 'muted'
    }
];
const TRANSACTIONS = [
    {
        id: '1',
        date: '28/03/2026',
        iso: '2026-03-28',
        desc: 'Monthly Salary Credit',
        category: 'Income',
        type: 'Credit',
        amount: 95000,
        party: 'Employer Payroll',
        status: 'Completed'
    },
    {
        id: '2',
        date: '27/03/2026',
        iso: '2026-03-27',
        desc: 'Grocery Restock',
        category: 'Groceries',
        type: 'Debit',
        amount: 2480,
        party: 'Blinkit',
        status: 'Completed'
    },
    {
        id: '3',
        date: '25/03/2026',
        iso: '2026-03-25',
        desc: 'Electricity & Fiber',
        category: 'Housing & Utilities',
        type: 'Debit',
        amount: 3420,
        party: 'BESCOM / ACT',
        status: 'Completed'
    },
    {
        id: '4',
        date: '23/03/2026',
        iso: '2026-03-23',
        desc: 'Cloud & Media Bundle',
        category: 'Subscriptions',
        type: 'Debit',
        amount: 899,
        party: 'Apple / Spotify',
        status: 'Scheduled'
    },
    {
        id: '5',
        date: '21/03/2026',
        iso: '2026-03-21',
        desc: 'Dinner Delivery',
        category: 'Food delivery',
        type: 'Debit',
        amount: 1150,
        party: 'Swiggy',
        status: 'Completed'
    },
    {
        id: '6',
        date: '18/03/2026',
        iso: '2026-03-18',
        desc: 'Freelance Advisory',
        category: 'Income',
        type: 'Credit',
        amount: 12500,
        party: 'Studio Client',
        status: 'Pending'
    },
    {
        id: '7',
        date: '15/03/2026',
        iso: '2026-03-15',
        desc: 'Metro & Cab Rides',
        category: 'Transport',
        type: 'Debit',
        amount: 620,
        party: 'Uber / Namma',
        status: 'Completed'
    }
];
const formatINR = (n)=>`₹${Math.abs(n).toLocaleString('en-IN')}`;
function Sparkline({ data, stroke, fill }) {
    const w = 136;
    const h = 56;
    const min = Math.min(...data);
    const max = Math.max(...data);
    const span = max - min || 1;
    const pts = data.map((v, i)=>[
            i / (data.length - 1) * (w - 8) + 4,
            h - 6 - (v - min) / span * (h - 14)
        ]);
    const linePath = pts.map(([px, py], i)=>`${i ? 'L' : 'M'}${px.toFixed(1)} ${py.toFixed(1)}`).join(' ');
    const areaPath = `${linePath} L${pts[pts.length - 1][0].toFixed(1)} ${h} L${pts[0][0].toFixed(1)} ${h} Z`;
    const last = pts[pts.length - 1];
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
        className: "dash-spark-svg",
        viewBox: `0 0 ${w} ${h}`,
        "aria-hidden": "true",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                className: "dash-spark-area",
                d: areaPath,
                fill: fill,
                fillOpacity: "0.16"
            }, void 0, false, {
                fileName: "[project]/src/components/Dashboard.jsx",
                lineNumber: 136,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                className: "dash-spark-line",
                pathLength: "100",
                d: linePath,
                fill: "none",
                stroke: stroke,
                strokeWidth: "2",
                strokeLinecap: "round",
                strokeLinejoin: "round"
            }, void 0, false, {
                fileName: "[project]/src/components/Dashboard.jsx",
                lineNumber: 137,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                className: "dash-spark-dot",
                cx: last[0],
                cy: last[1],
                r: "3",
                fill: stroke
            }, void 0, false, {
                fileName: "[project]/src/components/Dashboard.jsx",
                lineNumber: 147,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Dashboard.jsx",
        lineNumber: 135,
        columnNumber: 5
    }, this);
}
_c = Sparkline;
function Dashboard() {
    _s();
    const bentoRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [dark, setDark] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [range, setRange] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('7d');
    const [activeBarIdx, setActiveBarIdx] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(4);
    const [hoveredBarIdx, setHoveredBarIdx] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [activeSliceIdx, setActiveSliceIdx] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    const [pieAnim, setPieAnim] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        progress: 1,
        rotate: 0,
        scale: 1
    });
    const [search, setSearch] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('');
    const [filterCat, setFilterCat] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('All');
    const [sortBy, setSortBy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('newest');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Dashboard.useEffect": ()=>{
            setDark((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isDarkScheme"])());
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["subscribeTheme"])({
                "Dashboard.useEffect": ()=>setDark((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isDarkScheme"])())
            }["Dashboard.useEffect"]);
        }
    }["Dashboard.useEffect"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Dashboard.useEffect": ()=>{
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                setPieAnim({
                    progress: 1,
                    rotate: 0,
                    scale: 1
                });
                return undefined;
            }
            let raf = 0;
            const duration = 2300;
            const start = performance.now();
            const tick = {
                "Dashboard.useEffect.tick": (now)=>{
                    const t = Math.min(1, (now - start) / duration);
                    if (t < 0.61) {
                        const u = t / 0.61;
                        const eased = 1 - Math.pow(1 - u, 3);
                        setPieAnim({
                            progress: eased,
                            rotate: 0,
                            scale: 1
                        });
                    } else if (t < 0.805) {
                        const u = (t - 0.61) / 0.195;
                        const bounce = 0.5 - 0.5 * Math.cos(u * Math.PI);
                        setPieAnim({
                            progress: 1 - 0.045 * bounce,
                            rotate: -2.5 * bounce,
                            scale: 1 - 0.015 * bounce
                        });
                    } else {
                        const u = (t - 0.805) / 0.195;
                        const settle = 1 - Math.pow(1 - u, 2);
                        setPieAnim({
                            progress: 0.955 + 0.045 * settle,
                            rotate: -2.5 * (1 - settle),
                            scale: 0.985 + 0.015 * settle
                        });
                    }
                    if (t < 1) raf = requestAnimationFrame(tick);
                }
            }["Dashboard.useEffect.tick"];
            setPieAnim({
                progress: 0,
                rotate: 0,
                scale: 1
            });
            raf = requestAnimationFrame(tick);
            return ({
                "Dashboard.useEffect": ()=>cancelAnimationFrame(raf)
            })["Dashboard.useEffect"];
        }
    }["Dashboard.useEffect"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useLiquidGlass$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useGlassCards"])(bentoRef, ':scope > .dash-glass-card');
    const palette = dark ? {
        green: '#59d499',
        red: '#ff6363',
        yellow: '#ffc533',
        blue: '#57c1ff',
        muted: '#9c9c9d'
    } : {
        green: '#157a4b',
        red: '#c83232',
        yellow: '#945d00',
        blue: '#0e6ba8',
        muted: '#525860'
    };
    const growth = GROWTH_SERIES[range];
    const activePoint = growth.points[activeBarIdx] || growth.points[0];
    const activeSlice = EXPENSE_CATEGORIES[activeSliceIdx] || EXPENSE_CATEGORIES[0];
    const radius = 82;
    const circumference = 2 * Math.PI * radius;
    let runningOffset = 0;
    const visibleTransactions = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "Dashboard.useMemo[visibleTransactions]": ()=>{
            const q = search.trim().toLowerCase();
            const list = TRANSACTIONS.filter({
                "Dashboard.useMemo[visibleTransactions].list": (tx)=>{
                    if (filterCat !== 'All' && tx.category !== filterCat) return false;
                    if (q && !tx.desc.toLowerCase().includes(q) && !tx.party.toLowerCase().includes(q) && !tx.category.toLowerCase().includes(q)) {
                        return false;
                    }
                    return true;
                }
            }["Dashboard.useMemo[visibleTransactions].list"]);
            return [
                ...list
            ].sort({
                "Dashboard.useMemo[visibleTransactions]": (a, b)=>{
                    if (sortBy === 'high') return b.amount - a.amount;
                    if (sortBy === 'low') return a.amount - b.amount;
                    return b.iso.localeCompare(a.iso);
                }
            }["Dashboard.useMemo[visibleTransactions]"]);
        }
    }["Dashboard.useMemo[visibleTransactions]"], [
        search,
        filterCat,
        sortBy
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        id: "root",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "page-bg",
                "aria-hidden": "true"
            }, void 0, false, {
                fileName: "[project]/src/components/Dashboard.jsx",
                lineNumber: 242,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$FluidCursor$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/src/components/Dashboard.jsx",
                lineNumber: 243,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Navbar$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                logoHref: "/",
                links: DASH_LINKS,
                action: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                    href: "/",
                    className: "btn btn-primary",
                    children: "Back home"
                }, void 0, false, {
                    fileName: "[project]/src/components/Dashboard.jsx",
                    lineNumber: 247,
                    columnNumber: 17
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/Dashboard.jsx",
                lineNumber: 244,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                className: "dash-shell",
                id: "overview",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "dash-overview-head",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                children: "Overview"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Dashboard.jsx",
                                lineNumber: 252,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: "dash-badge",
                                children: "Sample data · Auth bypassed"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Dashboard.jsx",
                                lineNumber: 253,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Dashboard.jsx",
                        lineNumber: 251,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "dash-bento",
                        ref: bentoRef,
                        children: [
                            KPIS.map((kpi)=>{
                                const stroke = kpi.tone === 'red' ? palette.red : palette.green;
                                return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("article", {
                                    className: "dash-glass-card dash-kpi-card",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "dash-kpi-top",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "dash-kpi-label",
                                                        children: kpi.label
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 263,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "dash-kpi-value-row",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                                className: "dash-kpi-value num",
                                                                children: kpi.value
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 265,
                                                                columnNumber: 23
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: `dash-delta num ${kpi.positive ? 'pos' : 'neg'}`,
                                                                children: kpi.delta
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 266,
                                                                columnNumber: 23
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 264,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                lineNumber: 262,
                                                columnNumber: 19
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Dashboard.jsx",
                                            lineNumber: 261,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(Sparkline, {
                                            data: kpi.history,
                                            stroke: stroke,
                                            fill: stroke
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Dashboard.jsx",
                                            lineNumber: 272,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, kpi.id, true, {
                                    fileName: "[project]/src/components/Dashboard.jsx",
                                    lineNumber: 260,
                                    columnNumber: 15
                                }, this);
                            }),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                className: "dash-glass-card dash-growth-card",
                                id: "growth",
                                "aria-labelledby": "growth-heading",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "dash-card-head",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "dash-card-title",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                        id: "growth-heading",
                                                        children: "Spending & Income Growth"
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 280,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "dash-delta pos num",
                                                        children: growth.delta
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 281,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                lineNumber: 279,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "dash-segmented",
                                                role: "group",
                                                "aria-label": "Timeframe",
                                                children: [
                                                    '7d',
                                                    '1m',
                                                    '3m'
                                                ].map((key)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        className: `dash-seg-btn ${range === key ? 'is-active' : ''}`,
                                                        onClick: ()=>{
                                                            setRange(key);
                                                            setActiveBarIdx(4);
                                                        },
                                                        children: key
                                                    }, key, false, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 285,
                                                        columnNumber: 19
                                                    }, this))
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                lineNumber: 283,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/Dashboard.jsx",
                                        lineNumber: 278,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "dash-growth-wrap",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "dash-growth-legend",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "dash-dot-label",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "dash-dot",
                                                                style: {
                                                                    background: palette.green
                                                                }
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 303,
                                                                columnNumber: 19
                                                            }, this),
                                                            "Income"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 302,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "dash-dot-label",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "dash-dot",
                                                                style: {
                                                                    background: palette.red
                                                                }
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 307,
                                                                columnNumber: 19
                                                            }, this),
                                                            "Spending"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 306,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                lineNumber: 301,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "dash-bar-chart",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "dash-y-axis",
                                                        "aria-hidden": "true",
                                                        children: growth.ticks.map((t)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: t
                                                            }, t, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 315,
                                                                columnNumber: 21
                                                            }, this))
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 313,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "dash-bars-grid",
                                                        onMouseLeave: ()=>setHoveredBarIdx(null),
                                                        children: growth.points.map((pt, idx)=>{
                                                            const incH = Math.max(8, Math.round(pt.income / growth.max * 100));
                                                            const expH = Math.max(8, Math.round(pt.expense / growth.max * 100));
                                                            const peak = Math.max(incH, expH);
                                                            const isHovered = hoveredBarIdx === idx;
                                                            const edgeClass = idx === 0 ? 'is-left' : idx === growth.points.length - 1 ? 'is-right' : '';
                                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                type: "button",
                                                                className: `dash-bar-col ${activeBarIdx === idx ? 'is-active' : ''}`,
                                                                style: {
                                                                    '--peak': `${peak}%`
                                                                },
                                                                onMouseEnter: ()=>{
                                                                    setActiveBarIdx(idx);
                                                                    setHoveredBarIdx(idx);
                                                                },
                                                                onFocus: ()=>{
                                                                    setActiveBarIdx(idx);
                                                                    setHoveredBarIdx(idx);
                                                                },
                                                                onBlur: ()=>setHoveredBarIdx(null),
                                                                onClick: ()=>setActiveBarIdx(idx),
                                                                "aria-label": `${pt.full}: Income ${formatINR(pt.income)}, Spending ${formatINR(pt.expense)}`,
                                                                children: [
                                                                    isHovered && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: `dash-bar-popover ${edgeClass}`,
                                                                        role: "tooltip",
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                                                children: pt.full
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                                lineNumber: 345,
                                                                                columnNumber: 29
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                className: "num",
                                                                                children: [
                                                                                    "Income ",
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("em", {
                                                                                        className: "pop-inc",
                                                                                        children: formatINR(pt.income)
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                                                        lineNumber: 346,
                                                                                        columnNumber: 58
                                                                                    }, this)
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                                lineNumber: 346,
                                                                                columnNumber: 29
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                className: "num",
                                                                                children: [
                                                                                    "Spending ",
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("em", {
                                                                                        className: "pop-exp",
                                                                                        children: formatINR(pt.expense)
                                                                                    }, void 0, false, {
                                                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                                                        lineNumber: 347,
                                                                                        columnNumber: 60
                                                                                    }, this)
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                                lineNumber: 347,
                                                                                columnNumber: 29
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                className: "num",
                                                                                children: [
                                                                                    "Net ",
                                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("em", {
                                                                                        children: [
                                                                                            "+",
                                                                                            formatINR(pt.income - pt.expense)
                                                                                        ]
                                                                                    }, void 0, true, {
                                                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                                                        lineNumber: 348,
                                                                                        columnNumber: 55
                                                                                    }, this)
                                                                                ]
                                                                            }, void 0, true, {
                                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                                lineNumber: 348,
                                                                                columnNumber: 29
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                                        lineNumber: 344,
                                                                        columnNumber: 27
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "dash-bar-pair",
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                className: "dash-bar income",
                                                                                style: {
                                                                                    height: `${incH}%`
                                                                                }
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                                lineNumber: 352,
                                                                                columnNumber: 27
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                className: "dash-bar expense",
                                                                                style: {
                                                                                    height: `${expH}%`
                                                                                }
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                                lineNumber: 353,
                                                                                columnNumber: 27
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                                        lineNumber: 351,
                                                                        columnNumber: 25
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "dash-bar-label",
                                                                        children: pt.label
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                                        lineNumber: 355,
                                                                        columnNumber: 25
                                                                    }, this)
                                                                ]
                                                            }, pt.label, true, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 326,
                                                                columnNumber: 23
                                                            }, this);
                                                        })
                                                    }, range, false, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 318,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                lineNumber: 312,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "dash-tooltip",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                        children: activePoint.full
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 363,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "num",
                                                        children: [
                                                            "Income: ",
                                                            formatINR(activePoint.income)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 364,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "num",
                                                        children: [
                                                            "Spending: ",
                                                            formatINR(activePoint.expense)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 365,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "dash-delta pos num",
                                                        children: [
                                                            "Net +",
                                                            formatINR(activePoint.income - activePoint.expense)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 366,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                lineNumber: 362,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/Dashboard.jsx",
                                        lineNumber: 300,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/Dashboard.jsx",
                                lineNumber: 277,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                className: "dash-glass-card dash-pie-card",
                                "aria-labelledby": "pie-heading",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "dash-card-head",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "dash-card-title",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                    id: "pie-heading",
                                                    children: "Expense Breakdown"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/Dashboard.jsx",
                                                    lineNumber: 376,
                                                    columnNumber: 17
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                lineNumber: 375,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "dash-delta pos num",
                                                children: [
                                                    activeSlice.pct,
                                                    "%"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                lineNumber: 378,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/Dashboard.jsx",
                                        lineNumber: 374,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "dash-pie-stage",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "dash-pie-wrap",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                                        viewBox: "0 0 220 220",
                                                        width: "260",
                                                        height: "260",
                                                        role: "img",
                                                        "aria-label": "Expense categories",
                                                        style: {
                                                            transform: `rotate(${pieAnim.rotate}deg) scale(${pieAnim.scale})`,
                                                            transformOrigin: 'center'
                                                        },
                                                        children: EXPENSE_CATEGORIES.map((cat, idx)=>{
                                                            const startPct = runningOffset;
                                                            runningOffset += cat.pct;
                                                            const visiblePct = Math.max(0, Math.min(cat.pct, pieAnim.progress * 100 - startPct));
                                                            if (visiblePct <= 0) return null;
                                                            const dash = visiblePct / 100 * circumference;
                                                            const offset = -(startPct / 100 * circumference);
                                                            const active = activeSliceIdx === idx;
                                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                                                                cx: "110",
                                                                cy: "110",
                                                                r: radius,
                                                                fill: "none",
                                                                stroke: palette[cat.key],
                                                                strokeWidth: active ? 30 : 26,
                                                                strokeDasharray: `${dash} ${circumference - dash}`,
                                                                strokeDashoffset: offset,
                                                                transform: "rotate(-90 110 110)",
                                                                opacity: active ? 1 : 0.78,
                                                                style: {
                                                                    cursor: 'pointer',
                                                                    transition: 'stroke-width 150ms ease, opacity 150ms ease'
                                                                },
                                                                onMouseEnter: ()=>setActiveSliceIdx(idx),
                                                                onClick: ()=>setActiveSliceIdx(idx)
                                                            }, cat.name, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 400,
                                                                columnNumber: 23
                                                            }, this);
                                                        })
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 383,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "dash-pie-center",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                                className: "num",
                                                                children: [
                                                                    activeSlice.pct,
                                                                    "%"
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 420,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: activeSlice.name
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 421,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "num",
                                                                children: formatINR(activeSlice.amount)
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 422,
                                                                columnNumber: 19
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 419,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                lineNumber: 382,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "dash-pie-legend",
                                                children: EXPENSE_CATEGORIES.map((cat, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        className: `dash-pie-chip ${activeSliceIdx === idx ? 'is-active' : ''}`,
                                                        onClick: ()=>setActiveSliceIdx(idx),
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "dash-dot",
                                                                style: {
                                                                    background: palette[cat.key]
                                                                }
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 434,
                                                                columnNumber: 21
                                                            }, this),
                                                            cat.name
                                                        ]
                                                    }, cat.name, true, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 428,
                                                        columnNumber: 19
                                                    }, this))
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                lineNumber: 426,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/Dashboard.jsx",
                                        lineNumber: 381,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/Dashboard.jsx",
                                lineNumber: 373,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                className: "dash-glass-card dash-activity-card",
                                id: "recent-activity",
                                "aria-labelledby": "activity-heading",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "dash-card-head",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "dash-card-title",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                                    id: "activity-heading",
                                                    children: "Recent Activity"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/Dashboard.jsx",
                                                    lineNumber: 445,
                                                    columnNumber: 17
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                lineNumber: 444,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "dash-toolbar",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                        type: "search",
                                                        className: "dash-input",
                                                        placeholder: "Search transactions...",
                                                        "aria-label": "Search recent transactions",
                                                        value: search,
                                                        onChange: (e)=>setSearch(e.target.value)
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 448,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                        className: "dash-select",
                                                        "aria-label": "Filter by category",
                                                        value: filterCat,
                                                        onChange: (e)=>setFilterCat(e.target.value),
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                value: "All",
                                                                children: "Filter: All"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 462,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                value: "Income",
                                                                children: "Income"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 463,
                                                                columnNumber: 19
                                                            }, this),
                                                            EXPENSE_CATEGORIES.map((c)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                    value: c.name,
                                                                    children: c.name
                                                                }, c.name, false, {
                                                                    fileName: "[project]/src/components/Dashboard.jsx",
                                                                    lineNumber: 465,
                                                                    columnNumber: 21
                                                                }, this))
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 456,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                        className: "dash-select",
                                                        "aria-label": "Sort transactions",
                                                        value: sortBy,
                                                        onChange: (e)=>setSortBy(e.target.value),
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                value: "newest",
                                                                children: "Sort by: Newest"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 474,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                value: "high",
                                                                children: "Sort by: Highest"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 475,
                                                                columnNumber: 19
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                value: "low",
                                                                children: "Sort by: Lowest"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 476,
                                                                columnNumber: 19
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 468,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                lineNumber: 447,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/Dashboard.jsx",
                                        lineNumber: 443,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "dash-table-wrap",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                                            className: "dash-table",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                scope: "col",
                                                                children: "Date"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 485,
                                                                columnNumber: 21
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                scope: "col",
                                                                children: "Description"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 486,
                                                                columnNumber: 21
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                scope: "col",
                                                                children: "Category"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 487,
                                                                columnNumber: 21
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                scope: "col",
                                                                children: "Type"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 488,
                                                                columnNumber: 21
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                scope: "col",
                                                                children: "Amount"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 489,
                                                                columnNumber: 21
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                scope: "col",
                                                                children: "Counterparty"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 490,
                                                                columnNumber: 21
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                                scope: "col",
                                                                children: "Status"
                                                            }, void 0, false, {
                                                                fileName: "[project]/src/components/Dashboard.jsx",
                                                                lineNumber: 491,
                                                                columnNumber: 21
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 484,
                                                        columnNumber: 19
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/Dashboard.jsx",
                                                    lineNumber: 483,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                                    children: visibleTransactions.length ? visibleTransactions.map((tx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                    className: "num",
                                                                    children: tx.date
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/components/Dashboard.jsx",
                                                                    lineNumber: 498,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                    className: "tx-desc",
                                                                    children: tx.desc
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/components/Dashboard.jsx",
                                                                    lineNumber: 499,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                    children: tx.category
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/components/Dashboard.jsx",
                                                                    lineNumber: 500,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                    children: tx.type
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/components/Dashboard.jsx",
                                                                    lineNumber: 501,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                    className: `num ${tx.type === 'Credit' ? 'tx-amount credit' : ''}`,
                                                                    children: tx.type === 'Credit' ? `+${formatINR(tx.amount)}` : formatINR(tx.amount)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/components/Dashboard.jsx",
                                                                    lineNumber: 502,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                    children: tx.party
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/components/Dashboard.jsx",
                                                                    lineNumber: 505,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: `dash-status ${tx.status.toLowerCase()}`,
                                                                        children: tx.status
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                                        lineNumber: 507,
                                                                        columnNumber: 27
                                                                    }, this)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/src/components/Dashboard.jsx",
                                                                    lineNumber: 506,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, tx.id, true, {
                                                            fileName: "[project]/src/components/Dashboard.jsx",
                                                            lineNumber: 497,
                                                            columnNumber: 23
                                                        }, this)) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            colSpan: 7,
                                                            children: "No matching transactions."
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/Dashboard.jsx",
                                                            lineNumber: 513,
                                                            columnNumber: 23
                                                        }, this)
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/Dashboard.jsx",
                                                        lineNumber: 512,
                                                        columnNumber: 21
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/Dashboard.jsx",
                                                    lineNumber: 494,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/Dashboard.jsx",
                                            lineNumber: 482,
                                            columnNumber: 15
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/Dashboard.jsx",
                                        lineNumber: 481,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/components/Dashboard.jsx",
                                lineNumber: 442,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Dashboard.jsx",
                        lineNumber: 256,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Dashboard.jsx",
                lineNumber: 250,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Dashboard.jsx",
        lineNumber: 241,
        columnNumber: 5
    }, this);
}
_s(Dashboard, "XJ2HsHGcHU2LJueHnC4Ne4lgQmI=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useLiquidGlass$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useGlassCards"]
    ];
});
_c1 = Dashboard;
var _c, _c1;
__turbopack_context__.k.register(_c, "Sparkline");
__turbopack_context__.k.register(_c1, "Dashboard");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/components/FluidCursor.jsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>FluidCursor
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/theme.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
const DARK_PALETTE = [
    [
        1.0,
        0.36,
        0.38
    ],
    [
        1.0,
        0.76,
        0.24
    ]
];
const LIGHT_PALETTE = [
    [
        0.82,
        0.14,
        0.20
    ],
    [
        0.76,
        0.46,
        0.04
    ]
];
const SIM_RES = 128;
const DYE_RES = 512;
const PRESSURE_ITERS = 20;
const CURL_STRENGTH = 16.0;
const VEL_DISSIPATION = 1.8;
const DYE_DISSIPATION = 2.8;
const IDLE_TIMEOUT_MS = 2500;
const VERT = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}`;
const SPLAT_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTarget;
uniform float uAspect;
uniform vec2 uPoint;
uniform vec3 uValue;
uniform float uRadius;
out vec4 outColor;
void main() {
  vec2 p = vUv - uPoint;
  p.x *= uAspect;
  float splat = exp(-dot(p, p) / uRadius);
  vec3 base = texture(uTarget, vUv).xyz;
  outColor = vec4(base + splat * uValue, 1.0);
}`;
const CURL_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
out vec4 outColor;
void main() {
  float L = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).y;
  float R = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).y;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).x;
  float vorticity = R - L - T + B;
  outColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}`;
const VORTICITY_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexelSize;
uniform float uCurlStrength;
uniform float uDt;
out vec4 outColor;
void main() {
  float L = texture(uCurl, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uCurl, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uCurl, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uCurl, vUv - vec2(0.0, uTexelSize.y)).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= uCurlStrength * C;
  force.y *= -1.0;
  vec2 vel = texture(uVelocity, vUv).xy;
  outColor = vec4(clamp(vel + force * uDt, -5.0, 5.0), 0.0, 1.0);
}`;
const DIVERGENCE_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
out vec4 outColor;
void main() {
  vec2 C = texture(uVelocity, vUv).xy;
  float L = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;
  if (vUv.x - uTexelSize.x < 0.0) L = -C.x;
  if (vUv.x + uTexelSize.x > 1.0) R = -C.x;
  if (vUv.y + uTexelSize.y > 1.0) T = -C.y;
  if (vUv.y - uTexelSize.y < 0.0) B = -C.y;
  float div = 0.5 * (R - L + T - B);
  outColor = vec4(div, 0.0, 0.0, 1.0);
}`;
const PRESSURE_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexelSize;
out vec4 outColor;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  float div = texture(uDivergence, vUv).x;
  float p = (L + R + B + T - div) * 0.25;
  outColor = vec4(p, 0.0, 0.0, 1.0);
}`;
const CLEAR_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTexture;
uniform float uValue;
out vec4 outColor;
void main() {
  outColor = uValue * texture(uTexture, vUv);
}`;
const GRADIENT_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;
out vec4 outColor;
void main() {
  float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  vec2 vel = texture(uVelocity, vUv).xy;
  vel -= vec2(R - L, T - B) * 0.5;
  outColor = vec4(vel, 0.0, 1.0);
}`;
const ADVECT_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform float uDt;
uniform float uDissipation;
out vec4 outColor;
void main() {
  vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy;
  outColor = texture(uSource, coord) / (1.0 + uDissipation * uDt);
}`;
const DISPLAY_FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uDye;
uniform vec2 uTexelSize;
uniform float uDark;
out vec4 outColor;
void main() {
  vec3 c = max(texture(uDye, vUv).rgb, 0.0);
  float lC = length(c);
  float L = length(max(texture(uDye, vUv - vec2(uTexelSize.x, 0.0)).rgb, 0.0));
  float R = length(max(texture(uDye, vUv + vec2(uTexelSize.x, 0.0)).rgb, 0.0));
  float T = length(max(texture(uDye, vUv + vec2(0.0, uTexelSize.y)).rgb, 0.0));
  float B = length(max(texture(uDye, vUv - vec2(0.0, uTexelSize.y)).rgb, 0.0));
  vec2 grad = vec2(R - L, T - B);
  vec3 normal = normalize(vec3(-grad.x, -grad.y, 0.35));
  float spec = pow(max(dot(normal, normalize(vec3(0.35, 0.65, 1.0))), 0.0), 8.0);
  float edge = smoothstep(0.015, 0.25, length(grad));

  float intensity = max(c.r, max(c.g, c.b));
  vec3 hue = c / max(intensity, 0.0001);
  vec3 glass = uDark > 0.5
    ? mix(hue * 0.90, vec3(0.98, 0.96, 0.95), spec * 0.35 + edge * 0.22)
    : mix(hue * 0.68, vec3(0.22, 0.20, 0.20), edge * 0.20) + vec3(0.16) * spec;

  float bodyAlpha = intensity * (uDark > 0.5 ? 0.46 : 0.54);
  float rimAlpha = (edge * 0.22 + spec * (uDark > 0.5 ? 0.14 : 0.10)) * smoothstep(0.015, 0.16, lC);
  float alpha = clamp(bodyAlpha + rimAlpha, 0.0, uDark > 0.5 ? 0.50 : 0.56);
  outColor = vec4(glass, alpha);
}`;
function samplePalette(palette, t) {
    const n = palette.length;
    const wrapped = (t % n + n) % n;
    const i0 = Math.floor(wrapped);
    const i1 = (i0 + 1) % n;
    const f = wrapped - i0;
    const a = palette[i0];
    const b = palette[i1];
    return [
        a[0] + (b[0] - a[0]) * f,
        a[1] + (b[1] - a[1]) * f,
        a[2] + (b[2] - a[2]) * f
    ];
}
function createWebGLFluid(canvas) {
    var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
    const gl = canvas.getContext('webgl2', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true
    });
    if (!gl) return null;
    const hasFloat = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
    if (!hasFloat) return null;
    const compile = (type, src)=>{
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
            gl.deleteShader(s);
            return null;
        }
        return s;
    };
    const link = (fragSrc)=>{
        const vs = compile(gl.VERTEX_SHADER, VERT);
        const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
        if (!vs || !fs) return null;
        const prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            gl.deleteProgram(prog);
            return null;
        }
        const uniforms = {};
        const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
        for(let i = 0; i < count; i++){
            const info = gl.getActiveUniform(prog, i);
            uniforms[info.name] = gl.getUniformLocation(prog, info.name);
        }
        return {
            prog,
            uniforms
        };
    };
    const programs = {
        splat: link(SPLAT_FRAG),
        clear: link(CLEAR_FRAG),
        curl: link(CURL_FRAG),
        vorticity: link(VORTICITY_FRAG),
        divergence: link(DIVERGENCE_FRAG),
        pressure: link(PRESSURE_FRAG),
        gradient: link(GRADIENT_FRAG),
        advect: link(ADVECT_FRAG),
        display: link(DISPLAY_FRAG)
    };
    if (Object.values(programs).some((p)=>!p)) return null;
    const createFBO = (w, h, filter)=>{
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
        const fbo = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
            return null;
        }
        gl.viewport(0, 0, w, h);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        return {
            tex,
            fbo,
            w,
            h,
            texelX: 1 / w,
            texelY: 1 / h,
            attach (unit) {
                gl.activeTexture(gl.TEXTURE0 + unit);
                gl.bindTexture(gl.TEXTURE_2D, tex);
                return unit;
            }
        };
    };
    const createDoubleFBO = (w, h, filter)=>{
        const fbo1 = createFBO(w, h, filter);
        const fbo2 = createFBO(w, h, filter);
        if (!fbo1 || !fbo2) return null;
        return {
            read: fbo1,
            write: fbo2,
            w,
            h,
            texelX: fbo1.texelX,
            texelY: fbo1.texelY,
            swap () {
                const tmp = this.read;
                this.read = this.write;
                this.write = tmp;
            }
        };
    };
    const aspect = Math.max(1, canvas.width) / Math.max(1, canvas.height);
    const simW = aspect >= 1 ? Math.round(SIM_RES * aspect) : SIM_RES;
    const simH = aspect >= 1 ? SIM_RES : Math.round(SIM_RES / aspect);
    const dyeW = aspect >= 1 ? Math.round(DYE_RES * aspect) : DYE_RES;
    const dyeH = aspect >= 1 ? DYE_RES : Math.round(DYE_RES / aspect);
    const velocity = createDoubleFBO(simW, simH, gl.LINEAR);
    const dye = createDoubleFBO(dyeW, dyeH, gl.LINEAR);
    const divergence = createFBO(simW, simH, gl.NEAREST);
    const curl = createFBO(simW, simH, gl.NEAREST);
    const pressure = createDoubleFBO(simW, simH, gl.NEAREST);
    if (!velocity || !dye || !divergence || !curl || !pressure) return null;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const blit = (target)=>{
        if (target) {
            gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
            gl.viewport(0, 0, target.w, target.h);
        } else {
            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.viewport(0, 0, canvas.width, canvas.height);
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const clearAll = ()=>{
        for (const f of [
            velocity.read,
            velocity.write,
            dye.read,
            dye.write,
            pressure.read,
            pressure.write,
            curl,
            divergence
        ]){
            gl.bindFramebuffer(gl.FRAMEBUFFER, f.fbo);
            gl.viewport(0, 0, f.w, f.h);
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT);
    };
    const splat = (px, py, dx, dy, color)=>{
        _s();
        const p = programs.splat;
        const ratio = canvas.width / Math.max(1, canvas.height);
        gl.useProgram(p.prog);
        gl.uniform1f(p.uniforms.uAspect, ratio);
        gl.uniform2f(p.uniforms.uPoint, px, py);
        gl.uniform1i(p.uniforms.uTarget, velocity.read.attach(0));
        gl.uniform3f(p.uniforms.uValue, dx, dy, 0.0);
        gl.uniform1f(p.uniforms.uRadius, 0.0002);
        blit(velocity.write);
        velocity.swap();
        gl.uniform1i(p.uniforms.uTarget, dye.read.attach(0));
        gl.uniform3f(p.uniforms.uValue, color[0], color[1], color[2]);
        gl.uniform1f(p.uniforms.uRadius, 0.0005);
        blit(dye.write);
        dye.swap();
    };
    _s(splat, "ZdQBZ3rq7bWAAMQq6hlVCmYF0jM=", false, function() {
        return [
            gl.useProgram
        ];
    });
    const step = (dt, isDark)=>{
        _s1();
        gl.disable(gl.BLEND);
        let p = programs.curl;
        gl.useProgram(p.prog);
        gl.uniform2f(p.uniforms.uTexelSize, velocity.texelX, velocity.texelY);
        gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(0));
        blit(curl);
        p = programs.vorticity;
        gl.useProgram(p.prog);
        gl.uniform2f(p.uniforms.uTexelSize, velocity.texelX, velocity.texelY);
        gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(0));
        gl.uniform1i(p.uniforms.uCurl, curl.attach(1));
        gl.uniform1f(p.uniforms.uCurlStrength, CURL_STRENGTH);
        gl.uniform1f(p.uniforms.uDt, dt);
        blit(velocity.write);
        velocity.swap();
        p = programs.divergence;
        gl.useProgram(p.prog);
        gl.uniform2f(p.uniforms.uTexelSize, velocity.texelX, velocity.texelY);
        gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(0));
        blit(divergence);
        p = programs.clear;
        gl.useProgram(p.prog);
        gl.uniform1i(p.uniforms.uTexture, pressure.read.attach(0));
        gl.uniform1f(p.uniforms.uValue, 0.8);
        blit(pressure.write);
        pressure.swap();
        p = programs.pressure;
        gl.useProgram(p.prog);
        gl.uniform2f(p.uniforms.uTexelSize, velocity.texelX, velocity.texelY);
        gl.uniform1i(p.uniforms.uDivergence, divergence.attach(0));
        for(let i = 0; i < PRESSURE_ITERS; i++){
            gl.uniform1i(p.uniforms.uPressure, pressure.read.attach(1));
            blit(pressure.write);
            pressure.swap();
        }
        p = programs.gradient;
        gl.useProgram(p.prog);
        gl.uniform2f(p.uniforms.uTexelSize, velocity.texelX, velocity.texelY);
        gl.uniform1i(p.uniforms.uPressure, pressure.read.attach(0));
        gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(1));
        blit(velocity.write);
        velocity.swap();
        p = programs.advect;
        gl.useProgram(p.prog);
        gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(0));
        gl.uniform1i(p.uniforms.uSource, velocity.read.attach(0));
        gl.uniform1f(p.uniforms.uDt, dt);
        gl.uniform1f(p.uniforms.uDissipation, VEL_DISSIPATION);
        blit(velocity.write);
        velocity.swap();
        gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(0));
        gl.uniform1i(p.uniforms.uSource, dye.read.attach(1));
        gl.uniform1f(p.uniforms.uDissipation, DYE_DISSIPATION);
        blit(dye.write);
        dye.swap();
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        p = programs.display;
        gl.useProgram(p.prog);
        gl.uniform1i(p.uniforms.uDye, dye.read.attach(0));
        gl.uniform2f(p.uniforms.uTexelSize, dye.texelX, dye.texelY);
        gl.uniform1f(p.uniforms.uDark, isDark ? 1.0 : 0.0);
        blit(null);
    };
    _s1(step, "yWTtJf/Nf/vw8i8x+OkxocuibkA=", false, function() {
        return [
            gl.useProgram,
            gl.useProgram,
            gl.useProgram,
            gl.useProgram,
            gl.useProgram,
            gl.useProgram,
            gl.useProgram,
            gl.useProgram
        ];
    });
    const destroy = ()=>{
        for (const f of [
            velocity.read,
            velocity.write,
            dye.read,
            dye.write,
            pressure.read,
            pressure.write,
            curl,
            divergence
        ]){
            gl.deleteTexture(f.tex);
            gl.deleteFramebuffer(f.fbo);
        }
        for (const p of Object.values(programs))gl.deleteProgram(p.prog);
        gl.deleteVertexArray(vao);
    };
    return {
        splat,
        step,
        clearAll,
        destroy
    };
}
function create2DFallback(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const points = [];
    const splat = (px, py, dx, dy, color)=>{
        points.push({
            x: px * canvas.width,
            y: (1 - py) * canvas.height,
            vx: dx * 160,
            vy: -dy * 160,
            r: Math.round(color[0] * 255),
            g: Math.round(color[1] * 255),
            b: Math.round(color[2] * 255),
            life: 1
        });
        if (points.length > 56) points.shift();
    };
    const step = (dt, isDark)=>{
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.save();
        ctx.filter = 'blur(24px)';
        for(let i = points.length - 1; i >= 0; i--){
            const pt = points[i];
            pt.life -= dt * 1.8;
            if (pt.life <= 0) {
                points.splice(i, 1);
                continue;
            }
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            pt.vx *= 0.96;
            pt.vy *= 0.96;
            const alpha = pt.life * (isDark ? 0.22 : 0.28);
            ctx.fillStyle = `rgba(${pt.r}, ${pt.g}, ${pt.b}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 38 * (1.2 - pt.life * 0.3), 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    };
    const clearAll = ()=>{
        points.length = 0;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    return {
        splat,
        step,
        clearAll,
        destroy: clearAll
    };
}
function FluidCursor() {
    _s();
    const canvasRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "FluidCursor.useEffect": ()=>{
            const canvas = canvasRef.current;
            if (!canvas) return undefined;
            const pointerQuery = window.matchMedia('(pointer: fine)');
            const motionQuery = window.matchMedia('(prefers-reduced-motion: no-preference)');
            let engine = null;
            let rafId = 0;
            let lastTime = 0;
            let lastMoveTime = 0;
            let prevPointer = null;
            let colorPhase = 0;
            let isDark = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isDarkScheme"])();
            let active = false;
            const resize = {
                "FluidCursor.useEffect.resize": ()=>{
                    const dpr = Math.min(window.devicePixelRatio || 1, 2);
                    canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
                    canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
                }
            }["FluidCursor.useEffect.resize"];
            const stopLoop = {
                "FluidCursor.useEffect.stopLoop": ()=>{
                    if (rafId) {
                        cancelAnimationFrame(rafId);
                        rafId = 0;
                    }
                }
            }["FluidCursor.useEffect.stopLoop"];
            const loop = {
                "FluidCursor.useEffect.loop": (now)=>{
                    if (!engine || document.hidden) {
                        rafId = 0;
                        return;
                    }
                    const dt = Math.min((now - (lastTime || now)) / 1000, 0.0166);
                    lastTime = now;
                    if (now - lastMoveTime > IDLE_TIMEOUT_MS) {
                        engine.clearAll();
                        rafId = 0;
                        return;
                    }
                    engine.step(dt, isDark);
                    rafId = requestAnimationFrame(loop);
                }
            }["FluidCursor.useEffect.loop"];
            const wake = {
                "FluidCursor.useEffect.wake": ()=>{
                    lastMoveTime = performance.now();
                    if (!rafId && !document.hidden && engine) {
                        lastTime = performance.now();
                        rafId = requestAnimationFrame(loop);
                    }
                }
            }["FluidCursor.useEffect.wake"];
            const onPointerMove = {
                "FluidCursor.useEffect.onPointerMove": (e)=>{
                    if (!active || !engine) return;
                    const x = e.clientX / Math.max(1, window.innerWidth);
                    const y = 1 - e.clientY / Math.max(1, window.innerHeight);
                    if (!prevPointer) {
                        prevPointer = {
                            x,
                            y
                        };
                        wake();
                        return;
                    }
                    const dx = x - prevPointer.x;
                    const dy = y - prevPointer.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < 0.0005) return;
                    const steps = Math.max(1, Math.min(18, Math.ceil(dist / 0.012)));
                    const palette = isDark ? DARK_PALETTE : LIGHT_PALETTE;
                    const vx = Math.max(-3.5, Math.min(3.5, dx * 26));
                    const vy = Math.max(-3.5, Math.min(3.5, dy * 26));
                    const dyeScale = 0.72 / Math.sqrt(steps);
                    for(let i = 1; i <= steps; i++){
                        const t = i / steps;
                        const sx = prevPointer.x + dx * t;
                        const sy = prevPointer.y + dy * t;
                        colorPhase += 0.035;
                        const baseCol = samplePalette(palette, colorPhase);
                        engine.splat(sx, sy, vx, vy, [
                            baseCol[0] * dyeScale,
                            baseCol[1] * dyeScale,
                            baseCol[2] * dyeScale
                        ]);
                    }
                    prevPointer = {
                        x,
                        y
                    };
                    wake();
                }
            }["FluidCursor.useEffect.onPointerMove"];
            const onThemeChange = {
                "FluidCursor.useEffect.onThemeChange": ()=>{
                    const next = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isDarkScheme"])();
                    if (next !== isDark) {
                        isDark = next;
                        engine?.clearAll();
                    }
                }
            }["FluidCursor.useEffect.onThemeChange"];
            const onVisibility = {
                "FluidCursor.useEffect.onVisibility": ()=>{
                    if (document.hidden) {
                        stopLoop();
                    } else if (performance.now() - lastMoveTime <= IDLE_TIMEOUT_MS) {
                        wake();
                    }
                }
            }["FluidCursor.useEffect.onVisibility"];
            const start = {
                "FluidCursor.useEffect.start": ()=>{
                    if (active) return;
                    if (!pointerQuery.matches || !motionQuery.matches) return;
                    resize();
                    engine = createWebGLFluid(canvas) || create2DFallback(canvas);
                    if (!engine) return;
                    active = true;
                    window.addEventListener('pointermove', onPointerMove, {
                        passive: true
                    });
                    window.addEventListener('resize', resize, {
                        passive: true
                    });
                    document.addEventListener('visibilitychange', onVisibility);
                }
            }["FluidCursor.useEffect.start"];
            const stop = {
                "FluidCursor.useEffect.stop": ()=>{
                    if (!active) return;
                    active = false;
                    stopLoop();
                    window.removeEventListener('pointermove', onPointerMove);
                    window.removeEventListener('resize', resize);
                    document.removeEventListener('visibilitychange', onVisibility);
                    engine?.destroy();
                    engine = null;
                    prevPointer = null;
                }
            }["FluidCursor.useEffect.stop"];
            const onCapabilityChange = {
                "FluidCursor.useEffect.onCapabilityChange": ()=>{
                    if (pointerQuery.matches && motionQuery.matches) {
                        start();
                    } else {
                        stop();
                    }
                }
            }["FluidCursor.useEffect.onCapabilityChange"];
            start();
            pointerQuery.addEventListener('change', onCapabilityChange);
            motionQuery.addEventListener('change', onCapabilityChange);
            const unsubTheme = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["subscribeTheme"])(onThemeChange);
            return ({
                "FluidCursor.useEffect": ()=>{
                    stop();
                    pointerQuery.removeEventListener('change', onCapabilityChange);
                    motionQuery.removeEventListener('change', onCapabilityChange);
                    unsubTheme();
                }
            })["FluidCursor.useEffect"];
        }
    }["FluidCursor.useEffect"], []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("canvas", {
        ref: canvasRef,
        className: "fluid-canvas",
        "aria-hidden": "true"
    }, void 0, false, {
        fileName: "[project]/src/components/FluidCursor.jsx",
        lineNumber: 685,
        columnNumber: 10
    }, this);
}
_s(FluidCursor, "UJgi7ynoup7eqypjnwyX/s32POg=");
_c = FluidCursor;
var _c;
__turbopack_context__.k.register(_c, "FluidCursor");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/components/Navbar.jsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "NAV_LINKS",
    ()=>NAV_LINKS,
    "default",
    ()=>Navbar
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useLiquidGlass$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/hooks/useLiquidGlass.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ThemeToggle$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ThemeToggle.jsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
const NAV_LINKS = [
    {
        href: '#how-it-works',
        label: 'How it works'
    },
    {
        href: '#capabilities',
        label: 'Capabilities'
    },
    {
        href: '#comparison',
        label: 'Before & after'
    }
];
function Navbar({ onGetStarted, links = NAV_LINKS, logoHref = '#top', action }) {
    _s();
    const headerRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const menuRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const refreshedSectionsRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(new WeakSet());
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Navbar.useEffect": ()=>{
            const menu = menuRef.current;
            if (!menu) return undefined;
            const mq = window.matchMedia('(min-width: 768px)');
            const sync = {
                "Navbar.useEffect.sync": ()=>{
                    if (mq.matches) {
                        if (menu.matches(':popover-open')) menu.hidePopover();
                        menu.removeAttribute('popover');
                    } else {
                        menu.setAttribute('popover', 'auto');
                    }
                }
            }["Navbar.useEffect.sync"];
            sync();
            mq.addEventListener('change', sync);
            return ({
                "Navbar.useEffect": ()=>mq.removeEventListener('change', sync)
            })["Navbar.useEffect"];
        }
    }["Navbar.useEffect"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useLiquidGlass$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLiquidGlass"])({
        getRoot: {
            "Navbar.useLiquidGlass": ()=>document.getElementById('root')
        }["Navbar.useLiquidGlass"],
        getElements: {
            "Navbar.useLiquidGlass": ()=>headerRef.current ? [
                    headerRef.current
                ] : []
        }["Navbar.useLiquidGlass"],
        getRadius: {
            "Navbar.useLiquidGlass": ()=>Math.round(Math.min(1, window.scrollY / 360) * __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useLiquidGlass$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PANEL_RADIUS"])
        }["Navbar.useLiquidGlass"],
        pointerZone: {
            "Navbar.useLiquidGlass": (e)=>e.clientY < 260
        }["Navbar.useLiquidGlass"],
        onReady: {
            "Navbar.useLiquidGlass": (inst, root, isStale)=>{
                refreshedSectionsRef.current = new WeakSet();
                const origDraw = inst.capture.drawCachedElement.bind(inst.capture);
                inst.capture.drawCachedElement = ({
                    "Navbar.useLiquidGlass": (el, ctx, x, y, w, h)=>{
                        const sticky = el.querySelector(':scope > .comparison-sticky');
                        if (sticky) {
                            const dy = Math.round((sticky.getBoundingClientRect().top - el.getBoundingClientRect().top) * inst.capture.dpr);
                            return origDraw(el, ctx, x, y + dy, w, h);
                        }
                        return origDraw(el, ctx, x, y, w, h);
                    }
                })["Navbar.useLiquidGlass"];
                let hoverTimer = 0;
                const recapture = {
                    "Navbar.useLiquidGlass.recapture": (sec)=>{
                        if (!sec || isStale()) return;
                        inst.capture?.captureElement(sec, true);
                    }
                }["Navbar.useLiquidGlass.recapture"];
                const onPointerHover = {
                    "Navbar.useLiquidGlass.onPointerHover": (e)=>{
                        const btn = e.target?.closest?.('.page-section .btn');
                        if (!btn || e.relatedTarget && btn.contains(e.relatedTarget)) return;
                        const sec = btn.closest('.page-section');
                        clearTimeout(hoverTimer);
                        hoverTimer = window.setTimeout({
                            "Navbar.useLiquidGlass.onPointerHover": ()=>recapture(sec)
                        }["Navbar.useLiquidGlass.onPointerHover"], 200);
                    }
                }["Navbar.useLiquidGlass.onPointerHover"];
                const onTransitionEnd = {
                    "Navbar.useLiquidGlass.onTransitionEnd": (e)=>{
                        if (e.propertyName !== 'background-color') return;
                        const sec = e.target?.closest?.('.page-section .btn')?.closest?.('.page-section');
                        if (!sec) return;
                        clearTimeout(hoverTimer);
                        recapture(sec);
                    }
                }["Navbar.useLiquidGlass.onTransitionEnd"];
                root.addEventListener('pointerover', onPointerHover);
                root.addEventListener('pointerout', onPointerHover);
                root.addEventListener('transitionend', onTransitionEnd);
                const heroTimer = window.setTimeout({
                    "Navbar.useLiquidGlass.heroTimer": ()=>recapture(document.getElementById('top'))
                }["Navbar.useLiquidGlass.heroTimer"], 600);
                return ({
                    "Navbar.useLiquidGlass": ()=>{
                        clearTimeout(heroTimer);
                        clearTimeout(hoverTimer);
                        root.removeEventListener('pointerover', onPointerHover);
                        root.removeEventListener('pointerout', onPointerHover);
                        root.removeEventListener('transitionend', onTransitionEnd);
                    }
                })["Navbar.useLiquidGlass"];
            }
        }["Navbar.useLiquidGlass"],
        onScroll: {
            "Navbar.useLiquidGlass": (inst, root)=>{
                headerRef.current?.classList.toggle('is-scrolled', window.scrollY > 140);
                if (!inst) return;
                for (const section of root.children){
                    if (!section.classList?.contains('page-section') || section.id === 'top' || refreshedSectionsRef.current.has(section)) {
                        continue;
                    }
                    const rect = section.getBoundingClientRect();
                    if (section.querySelector(':scope > .comparison-sticky')) {
                        if (rect.bottom <= window.innerHeight + 160 && rect.bottom > 0) {
                            refreshedSectionsRef.current.add(section);
                            inst.capture?.captureElement(section, true);
                        }
                    } else if (rect.top <= window.innerHeight * 0.35 && rect.bottom > 0) {
                        const container = section.querySelector(':scope > .container');
                        const cs = container ? getComputedStyle(container) : null;
                        if (!cs || cs.transform === 'none' && cs.opacity === '1') {
                            refreshedSectionsRef.current.add(section);
                            inst.capture?.captureElement(section, true);
                        }
                    }
                }
                inst.markChanged();
            }
        }["Navbar.useLiquidGlass"]
    });
    const closeMenu = ()=>{
        const menu = menuRef.current;
        if (menu && menu.matches(':popover-open')) menu.hidePopover();
    };
    const logoContent = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                width: "20",
                height: "20",
                viewBox: "0 0 20 20",
                fill: "none",
                "aria-hidden": "true",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                        x: "1",
                        y: "1",
                        width: "18",
                        height: "18",
                        rx: "5",
                        stroke: "var(--color-accent-red)",
                        strokeWidth: "1.5"
                    }, void 0, false, {
                        fileName: "[project]/src/components/Navbar.jsx",
                        lineNumber: 121,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                        d: "M5 13l3-4 3 2 4-5",
                        stroke: "currentColor",
                        strokeWidth: "1.5",
                        strokeLinecap: "round",
                        strokeLinejoin: "round"
                    }, void 0, false, {
                        fileName: "[project]/src/components/Navbar.jsx",
                        lineNumber: 122,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Navbar.jsx",
                lineNumber: 120,
                columnNumber: 7
            }, this),
            "LedgerMind"
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Navbar.jsx",
        lineNumber: 119,
        columnNumber: 5
    }, this);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
        className: "site-header",
        ref: headerRef,
        children: [
            logoHref.startsWith('/') ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                className: "site-logo",
                href: logoHref,
                children: logoContent
            }, void 0, false, {
                fileName: "[project]/src/components/Navbar.jsx",
                lineNumber: 131,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                className: "site-logo",
                href: logoHref,
                children: logoContent
            }, void 0, false, {
                fileName: "[project]/src/components/Navbar.jsx",
                lineNumber: 133,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                className: "site-nav",
                "aria-label": "Primary",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        className: "menu-button",
                        type: "button",
                        popoverTarget: "site-menu",
                        popoverTargetAction: "toggle",
                        "aria-controls": "site-menu",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                width: "16",
                                height: "16",
                                viewBox: "0 0 16 16",
                                fill: "none",
                                "aria-hidden": "true",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                    d: "M2 4h12M2 8h12M2 12h12",
                                    stroke: "currentColor",
                                    strokeWidth: "1.5",
                                    strokeLinecap: "round"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Navbar.jsx",
                                    lineNumber: 145,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Navbar.jsx",
                                lineNumber: 144,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "Menu"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Navbar.jsx",
                                lineNumber: 147,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Navbar.jsx",
                        lineNumber: 137,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                        id: "site-menu",
                        className: "site-menu",
                        ref: menuRef,
                        children: links.map((link)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                    href: link.href,
                                    onClick: closeMenu,
                                    children: link.label
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Navbar.jsx",
                                    lineNumber: 153,
                                    columnNumber: 15
                                }, this)
                            }, link.href, false, {
                                fileName: "[project]/src/components/Navbar.jsx",
                                lineNumber: 152,
                                columnNumber: 13
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/components/Navbar.jsx",
                        lineNumber: 150,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Navbar.jsx",
                lineNumber: 136,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "header-actions",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ThemeToggle$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                        fileName: "[project]/src/components/Navbar.jsx",
                        lineNumber: 162,
                        columnNumber: 9
                    }, this),
                    action ?? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: "btn btn-primary",
                        onClick: onGetStarted,
                        children: "Get Started"
                    }, void 0, false, {
                        fileName: "[project]/src/components/Navbar.jsx",
                        lineNumber: 164,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Navbar.jsx",
                lineNumber: 161,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Navbar.jsx",
        lineNumber: 129,
        columnNumber: 5
    }, this);
}
_s(Navbar, "vswBwieig9Tglo0i8BSXrGyxkQM=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useLiquidGlass$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLiquidGlass"]
    ];
});
_c = Navbar;
var _c;
__turbopack_context__.k.register(_c, "Navbar");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/components/ThemeToggle.jsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>ThemeToggle
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/theme.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
function ThemeToggle() {
    _s();
    const [isDark, setIsDark] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ThemeToggle.useEffect": ()=>{
            setIsDark((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isDarkScheme"])());
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["subscribeTheme"])({
                "ThemeToggle.useEffect": ()=>{
                    const stored = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["storedScheme"])();
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["applySchemeMeta"])(stored ?? 'light dark');
                    setIsDark((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isDarkScheme"])());
                }
            }["ThemeToggle.useEffect"]);
        }
    }["ThemeToggle.useEffect"], []);
    const toggle = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "ThemeToggle.useCallback[toggle]": ()=>{
            setIsDark((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toggleScheme"])() === 'dark');
        }
    }["ThemeToggle.useCallback[toggle]"], []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
        type: "button",
        role: "switch",
        "aria-checked": isDark,
        className: "theme-toggle",
        onClick: toggle,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "visually-hidden",
                children: "Dark mode"
            }, void 0, false, {
                fileName: "[project]/src/components/ThemeToggle.jsx",
                lineNumber: 30,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "theme-track",
                "aria-hidden": "true",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                        className: "theme-icon sun",
                        width: "14",
                        height: "14",
                        viewBox: "0 0 16 16",
                        fill: "none",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                                cx: "8",
                                cy: "8",
                                r: "3",
                                stroke: "currentColor",
                                strokeWidth: "1.5"
                            }, void 0, false, {
                                fileName: "[project]/src/components/ThemeToggle.jsx",
                                lineNumber: 33,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                d: "M8 1.5v1.8M8 12.7v1.8M1.5 8h1.8M12.7 8h1.8M3.4 3.4l1.3 1.3M11.3 11.3l1.3 1.3M12.6 3.4l-1.3 1.3M4.7 11.3l-1.3 1.3",
                                stroke: "currentColor",
                                strokeWidth: "1.5",
                                strokeLinecap: "round"
                            }, void 0, false, {
                                fileName: "[project]/src/components/ThemeToggle.jsx",
                                lineNumber: 34,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/ThemeToggle.jsx",
                        lineNumber: 32,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                        className: "theme-icon moon",
                        width: "14",
                        height: "14",
                        viewBox: "0 0 16 16",
                        fill: "none",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                            d: "M13.5 9.6A5.8 5.8 0 0 1 6.4 2.5a5.8 5.8 0 1 0 7.1 7.1Z",
                            stroke: "currentColor",
                            strokeWidth: "1.5",
                            strokeLinejoin: "round"
                        }, void 0, false, {
                            fileName: "[project]/src/components/ThemeToggle.jsx",
                            lineNumber: 37,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/components/ThemeToggle.jsx",
                        lineNumber: 36,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "theme-thumb"
                    }, void 0, false, {
                        fileName: "[project]/src/components/ThemeToggle.jsx",
                        lineNumber: 39,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/ThemeToggle.jsx",
                lineNumber: 31,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/ThemeToggle.jsx",
        lineNumber: 23,
        columnNumber: 5
    }, this);
}
_s(ThemeToggle, "hWn2Agcj5d2jIzQ5drEcBvLN5jM=");
_c = ThemeToggle;
var _c;
__turbopack_context__.k.register(_c, "ThemeToggle");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/hooks/useLiquidGlass.js [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "PANEL_RADIUS",
    ()=>PANEL_RADIUS,
    "getGlassConfig",
    ()=>getGlassConfig,
    "useGlassCards",
    ()=>useGlassCards,
    "useLiquidGlass",
    ()=>useLiquidGlass
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/theme.js [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
const PANEL_RADIUS = 16;
const getGlassConfig = (cornerRadius, dark)=>({
        blurAmount: 0.05,
        refraction: 0.69,
        chromAberration: 0.04,
        edgeHighlight: 0.06,
        specular: 0.02,
        fresnel: 1.0,
        tintStrength: 0,
        cornerRadius,
        zRadius: 14,
        brightness: dark ? 0.04 : -0.1,
        shadowOpacity: dark ? 0.3 : 0.22,
        shadowSpread: 12,
        shadowOffsetY: 3,
        opacity: 1.0
    });
function useLiquidGlass(options) {
    _s();
    const optionsRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(options);
    optionsRef.current = options;
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useLiquidGlass.useEffect": ()=>{
            const root = optionsRef.current.getRoot();
            const initialEls = optionsRef.current.getElements();
            if (!root || !initialEls.length) return undefined;
            let cancelled = false;
            let gen = 0;
            let instance = null;
            let readyCleanup = null;
            let lastRadius = -1;
            let lastDark = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isDarkScheme"])();
            let pointerFrame = 0;
            let fadeUntil = 0;
            let themeFrame = 0;
            const getEls = {
                "useLiquidGlass.useEffect.getEls": ()=>optionsRef.current.getElements()
            }["useLiquidGlass.useEffect.getEls"];
            const syncConfig = {
                "useLiquidGlass.useEffect.syncConfig": ()=>{
                    const r = optionsRef.current.getRadius ? optionsRef.current.getRadius() : PANEL_RADIUS;
                    const dark = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isDarkScheme"])();
                    if (r !== lastRadius || dark !== lastDark) {
                        lastRadius = r;
                        lastDark = dark;
                        const cfg = JSON.stringify(getGlassConfig(r, dark));
                        for (const el of getEls())el.dataset.config = cfg;
                        return true;
                    }
                    return false;
                }
            }["useLiquidGlass.useEffect.syncConfig"];
            const cleanupReady = {
                "useLiquidGlass.useEffect.cleanupReady": ()=>{
                    if (typeof readyCleanup === 'function') {
                        readyCleanup();
                        readyCleanup = null;
                    }
                }
            }["useLiquidGlass.useEffect.cleanupReady"];
            const initGlass = {
                "useLiquidGlass.useEffect.initGlass": async ()=>{
                    const myGen = ++gen;
                    if (document.fonts?.ready) await document.fonts.ready;
                    if (cancelled || myGen !== gen) return;
                    const { LiquidGlass } = await __turbopack_context__.A("[project]/node_modules/@ybouane/liquidglass/dist/index.js [app-client] (ecmascript, async loader)");
                    if (cancelled || myGen !== gen) return;
                    const els = getEls();
                    if (!els.length) return;
                    syncConfig();
                    const inst = await LiquidGlass.init({
                        root,
                        glassElements: els,
                        defaults: getGlassConfig(lastRadius, lastDark)
                    });
                    if (cancelled || myGen !== gen) {
                        inst.destroy();
                        return;
                    }
                    if (optionsRef.current.backdropFromPage) {
                        let activeSample = null;
                        let activeRoot = null;
                        let activeDpr = 1;
                        inst._prepareSceneCanvas = ({
                            "useLiquidGlass.useEffect.initGlass": (w, h)=>{
                                if (inst._sceneCanvas.width !== w || inst._sceneCanvas.height !== h) {
                                    inst._sceneCanvas.width = w;
                                    inst._sceneCanvas.height = h;
                                } else {
                                    inst._sceneCtx.clearRect(0, 0, w, h);
                                }
                                inst._sceneCtx.fillStyle = getComputedStyle(document.body).backgroundColor;
                                inst._sceneCtx.fillRect(0, 0, w, h);
                                const fluid = document.querySelector('.fluid-canvas');
                                if (fluid && fluid.width > 0 && fluid.height > 0 && activeSample && activeRoot) {
                                    const fRect = fluid.getBoundingClientRect();
                                    const dx = Math.round((fRect.left - activeRoot.left) * activeDpr) - activeSample.x;
                                    const dy = Math.round((fRect.top - activeRoot.top) * activeDpr) - activeSample.y;
                                    const dw = Math.round(fRect.width * activeDpr);
                                    const dh = Math.round(fRect.height * activeDpr);
                                    if (dw > 0 && dh > 0) {
                                        inst._sceneCtx.drawImage(fluid, dx, dy, dw, dh);
                                    }
                                }
                            }
                        })["useLiquidGlass.useEffect.initGlass"];
                        const origCompose = inst._composeSceneForGlass.bind(inst);
                        inst._composeSceneForGlass = ({
                            "useLiquidGlass.useEffect.initGlass": (currentGlass, sampleRect, rootRect, dpr)=>{
                                activeSample = sampleRect;
                                activeRoot = rootRect;
                                activeDpr = dpr;
                                origCompose(currentGlass, sampleRect, rootRect, dpr);
                            }
                        })["useLiquidGlass.useEffect.initGlass"];
                        inst.markChanged();
                    }
                    instance = inst;
                    root.style.removeProperty('user-select');
                    root.style.removeProperty('-webkit-user-select');
                    for (const el of els)el.classList.add('lg-ready');
                    cleanupReady();
                    if (optionsRef.current.onReady) {
                        readyCleanup = optionsRef.current.onReady(inst, root, {
                            "useLiquidGlass.useEffect.initGlass": ()=>cancelled || myGen !== gen
                        }["useLiquidGlass.useEffect.initGlass"]) || null;
                    }
                }
            }["useLiquidGlass.useEffect.initGlass"];
            initGlass();
            const resizeObserver = new ResizeObserver({
                "useLiquidGlass.useEffect": ()=>{
                    syncConfig();
                    instance?.markChanged();
                }
            }["useLiquidGlass.useEffect"]);
            for (const el of initialEls)resizeObserver.observe(el);
            const handleScroll = {
                "useLiquidGlass.useEffect.handleScroll": ()=>{
                    syncConfig();
                    if (optionsRef.current.onScroll) {
                        optionsRef.current.onScroll(instance, root);
                    } else {
                        instance?.markChanged();
                    }
                }
            }["useLiquidGlass.useEffect.handleScroll"];
            const tickFade = {
                "useLiquidGlass.useEffect.tickFade": ()=>{
                    pointerFrame = 0;
                    if (cancelled || !instance) return;
                    instance.markChanged();
                    if (performance.now() < fadeUntil) {
                        pointerFrame = requestAnimationFrame(tickFade);
                    }
                }
            }["useLiquidGlass.useEffect.tickFade"];
            const handlePointerMove = {
                "useLiquidGlass.useEffect.handlePointerMove": (e)=>{
                    const zone = optionsRef.current.pointerZone;
                    if (!instance || zone && !zone(e, root)) return;
                    fadeUntil = performance.now() + 1600;
                    if (!pointerFrame) pointerFrame = requestAnimationFrame(tickFade);
                }
            }["useLiquidGlass.useEffect.handlePointerMove"];
            const unsubTheme = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["subscribeTheme"])({
                "useLiquidGlass.useEffect.unsubTheme": ()=>{
                    cancelAnimationFrame(themeFrame);
                    themeFrame = requestAnimationFrame({
                        "useLiquidGlass.useEffect.unsubTheme": ()=>{
                            if (cancelled) return;
                            cleanupReady();
                            for (const el of getEls())el.classList.remove('lg-ready');
                            instance?.destroy();
                            instance = null;
                            initGlass();
                        }
                    }["useLiquidGlass.useEffect.unsubTheme"]);
                }
            }["useLiquidGlass.useEffect.unsubTheme"]);
            window.addEventListener('scroll', handleScroll, {
                passive: true
            });
            window.addEventListener('pointermove', handlePointerMove, {
                passive: true
            });
            handleScroll();
            return ({
                "useLiquidGlass.useEffect": ()=>{
                    cancelled = true;
                    gen++;
                    cleanupReady();
                    resizeObserver.disconnect();
                    cancelAnimationFrame(pointerFrame);
                    cancelAnimationFrame(themeFrame);
                    window.removeEventListener('scroll', handleScroll);
                    window.removeEventListener('pointermove', handlePointerMove);
                    unsubTheme();
                    for (const el of getEls())el.classList.remove('lg-ready');
                    instance?.destroy();
                }
            })["useLiquidGlass.useEffect"];
        }
    }["useLiquidGlass.useEffect"], []);
}
_s(useLiquidGlass, "KPDgAyAUyS6eETy8HiKSeTjQP1Q=");
function useGlassCards(containerRef, selector) {
    _s1();
    useLiquidGlass({
        getRoot: {
            "useGlassCards.useLiquidGlass": ()=>containerRef.current
        }["useGlassCards.useLiquidGlass"],
        getElements: {
            "useGlassCards.useLiquidGlass": ()=>Array.from(containerRef.current?.querySelectorAll(selector) || [])
        }["useGlassCards.useLiquidGlass"],
        getRadius: {
            "useGlassCards.useLiquidGlass": ()=>PANEL_RADIUS
        }["useGlassCards.useLiquidGlass"],
        backdropFromPage: true,
        pointerZone: {
            "useGlassCards.useLiquidGlass": (e, root)=>{
                const r = root.getBoundingClientRect();
                return e.clientY >= r.top - 120 && e.clientY <= r.bottom + 120;
            }
        }["useGlassCards.useLiquidGlass"],
        onScroll: {
            "useGlassCards.useLiquidGlass": (inst, root)=>{
                const r = root.getBoundingClientRect();
                if (r.bottom > 0 && r.top < window.innerHeight) inst?.markChanged();
            }
        }["useGlassCards.useLiquidGlass"]
    });
}
_s1(useGlassCards, "LnUWgTOWVrZqisHjnQkK2MNsoNg=", false, function() {
    return [
        useLiquidGlass
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/utils/theme.js [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "applySchemeMeta",
    ()=>applySchemeMeta,
    "isDarkScheme",
    ()=>isDarkScheme,
    "storedScheme",
    ()=>storedScheme,
    "subscribeTheme",
    ()=>subscribeTheme,
    "systemScheme",
    ()=>systemScheme,
    "toggleScheme",
    ()=>toggleScheme
]);
const KEY = 'color-scheme';
const DARK_MQ = '(prefers-color-scheme: dark)';
const systemScheme = ()=>{
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    return window.matchMedia(DARK_MQ).matches ? 'dark' : 'light';
};
const storedScheme = ()=>{
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    try {
        const v = localStorage.getItem(KEY);
        return v === 'light' || v === 'dark' ? v : null;
    } catch  {
        return null;
    }
};
const applySchemeMeta = (content)=>{
    if (typeof document === 'undefined') return;
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta && meta.content !== content) meta.content = content;
};
const isDarkScheme = ()=>{
    if (typeof document === 'undefined') return true;
    const content = document.querySelector('meta[name="color-scheme"]')?.getAttribute('content');
    if (content === 'dark') return true;
    if (content === 'light') return false;
    return window.matchMedia(DARK_MQ).matches;
};
const toggleScheme = ()=>{
    const target = isDarkScheme() ? 'light' : 'dark';
    if (target !== systemScheme()) {
        try {
            localStorage.setItem(KEY, target);
        } catch  {}
        applySchemeMeta(target);
    } else {
        try {
            localStorage.removeItem(KEY);
        } catch  {}
        applySchemeMeta('light dark');
    }
    return target;
};
const subscribeTheme = (onChange)=>{
    const mq = window.matchMedia(DARK_MQ);
    const meta = document.querySelector('meta[name="color-scheme"]');
    const metaObserver = meta ? new MutationObserver(onChange) : null;
    metaObserver?.observe(meta, {
        attributes: true,
        attributeFilter: [
            'content'
        ]
    });
    mq.addEventListener('change', onChange);
    window.addEventListener('storage', onChange);
    return ()=>{
        metaObserver?.disconnect();
        mq.removeEventListener('change', onChange);
        window.removeEventListener('storage', onChange);
    };
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
})]);})()

//# sourceMappingURL=src_0g2gqhqkb-mkz._.js.map