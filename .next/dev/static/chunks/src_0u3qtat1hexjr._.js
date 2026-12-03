(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,"[project]/src/components/BeforeAfterChart.jsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>BeforeAfterChart
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/theme.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
const BEFORE = [
    4200,
    2800,
    5100,
    1900,
    3600,
    2400
];
const AFTER = [
    4200,
    7400,
    10800,
    13500,
    16200,
    18900
];
const W = 720;
const H = 280;
const PAD = {
    l: 64,
    r: 24,
    t: 20,
    b: 36
};
const MAX = 20000;
const TICKS = [
    0,
    5000,
    10000,
    15000,
    20000
];
const x = (i)=>PAD.l + i * (W - PAD.l - PAD.r) / (BEFORE.length - 1);
const y = (v)=>PAD.t + (1 - v / MAX) * (H - PAD.t - PAD.b);
const line = (data)=>data.map((v, i)=>`${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ');
function BeforeAfterChart() {
    _s();
    const plotRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [dark, setDark] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "BeforeAfterChart.useEffect": ()=>{
            setDark((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isDarkScheme"])());
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["subscribeTheme"])({
                "BeforeAfterChart.useEffect": ()=>setDark((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isDarkScheme"])())
            }["BeforeAfterChart.useEffect"]);
        }
    }["BeforeAfterChart.useEffect"], []);
    const colors = dark ? {
        green: '#59d499',
        secondary: '#9c9c9d',
        grid: 'rgba(255, 255, 255, 0.08)',
        canvas: '#07080a'
    } : {
        green: '#157a4b',
        secondary: '#525860',
        grid: 'rgba(17, 19, 21, 0.09)',
        canvas: '#f7f8fa'
    };
    // Fallback for browsers without CSS scroll-driven animations.
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "BeforeAfterChart.useEffect": ()=>{
            const plot = plotRef.current;
            if (!plot) return undefined;
            const supported = CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
            const motionOk = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
            if (supported || !motionOk) return undefined;
            plot.classList.add('chart-plot-fb');
            const stage = document.getElementById('comparison');
            if (!stage) return undefined;
            const update = {
                "BeforeAfterChart.useEffect.update": ()=>{
                    const r = stage.getBoundingClientRect();
                    const total = stage.offsetHeight - window.innerHeight;
                    const progress = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
                    plot.style.setProperty('--chart-clip-right', `${((1 - progress) * 100).toFixed(2)}%`);
                }
            }["BeforeAfterChart.useEffect.update"];
            update();
            window.addEventListener('scroll', update, {
                passive: true
            });
            return ({
                "BeforeAfterChart.useEffect": ()=>window.removeEventListener('scroll', update)
            })["BeforeAfterChart.useEffect"];
        }
    }["BeforeAfterChart.useEffect"], []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("figure", {
        className: "chart",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "chart-head",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("figcaption", {
                    id: "chart-title",
                    className: "chart-title",
                    children: "Monthly net savings, before vs. after LedgerMind"
                }, void 0, false, {
                    fileName: "[project]/src/components/BeforeAfterChart.jsx",
                    lineNumber: 60,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/BeforeAfterChart.jsx",
                lineNumber: 59,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "chart-scroll",
                tabIndex: 0,
                role: "group",
                "aria-labelledby": "chart-title",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                    className: "chart-svg",
                    viewBox: `0 0 ${W} ${H}`,
                    role: "img",
                    "aria-labelledby": "chart-title chart-desc",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("desc", {
                            id: "chart-desc",
                            children: "Line chart over six months. Without LedgerMind, savings fluctuate between 1,900 and 5,100 rupees. With LedgerMind, savings rise steadily from 4,200 to 18,900 rupees."
                        }, void 0, false, {
                            fileName: "[project]/src/components/BeforeAfterChart.jsx",
                            lineNumber: 72,
                            columnNumber: 11
                        }, this),
                        TICKS.map((t)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("g", {
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("line", {
                                        x1: PAD.l,
                                        x2: W - PAD.r,
                                        y1: y(t),
                                        y2: y(t),
                                        className: "grid-line",
                                        stroke: colors.grid,
                                        strokeWidth: "1"
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/BeforeAfterChart.jsx",
                                        lineNumber: 79,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("text", {
                                        x: PAD.l - 10,
                                        y: y(t) + 4,
                                        textAnchor: "end",
                                        className: "axis-text",
                                        fill: colors.secondary,
                                        fontSize: "12",
                                        fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                                        children: t === 0 ? '₹0' : `₹${t / 1000}k`
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/BeforeAfterChart.jsx",
                                        lineNumber: 88,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, t, true, {
                                fileName: "[project]/src/components/BeforeAfterChart.jsx",
                                lineNumber: 78,
                                columnNumber: 13
                            }, this)),
                        BEFORE.map((_, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("text", {
                                x: x(i),
                                y: H - 12,
                                textAnchor: "middle",
                                className: "axis-text",
                                fill: colors.secondary,
                                fontSize: "12",
                                fontFamily: "'JetBrains Mono', ui-monospace, monospace",
                                children: [
                                    "M",
                                    i + 1
                                ]
                            }, i, true, {
                                fileName: "[project]/src/components/BeforeAfterChart.jsx",
                                lineNumber: 103,
                                columnNumber: 13
                            }, this)),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("g", {
                            ref: plotRef,
                            className: "chart-plot",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                    d: `${line(AFTER)} L${x(AFTER.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z`,
                                    className: "area",
                                    fill: colors.green,
                                    fillOpacity: "0.24",
                                    style: {
                                        WebkitMaskImage: 'linear-gradient(to bottom, #000, transparent)',
                                        maskImage: 'linear-gradient(to bottom, #000, transparent)'
                                    }
                                }, void 0, false, {
                                    fileName: "[project]/src/components/BeforeAfterChart.jsx",
                                    lineNumber: 118,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                    d: line(BEFORE),
                                    className: "line before-line",
                                    fill: "none",
                                    stroke: colors.secondary,
                                    strokeWidth: "2.5",
                                    strokeLinecap: "round",
                                    strokeLinejoin: "round",
                                    strokeDasharray: "6 6"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/BeforeAfterChart.jsx",
                                    lineNumber: 129,
                                    columnNumber: 13
                                }, this),
                                BEFORE.map((v, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("rect", {
                                        x: x(i) - 4,
                                        y: y(v) - 4,
                                        width: "8",
                                        height: "8",
                                        className: "marker before-marker",
                                        fill: colors.canvas,
                                        stroke: colors.secondary,
                                        strokeWidth: "2"
                                    }, i, false, {
                                        fileName: "[project]/src/components/BeforeAfterChart.jsx",
                                        lineNumber: 140,
                                        columnNumber: 15
                                    }, this)),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("path", {
                                    d: line(AFTER),
                                    className: "line after-line",
                                    fill: "none",
                                    stroke: colors.green,
                                    strokeWidth: "2.5",
                                    strokeLinecap: "round",
                                    strokeLinejoin: "round"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/BeforeAfterChart.jsx",
                                    lineNumber: 153,
                                    columnNumber: 13
                                }, this),
                                AFTER.map((v, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("circle", {
                                        cx: x(i),
                                        cy: y(v),
                                        r: "4.5",
                                        className: "marker after-marker",
                                        fill: colors.canvas,
                                        stroke: colors.green,
                                        strokeWidth: "2.5"
                                    }, i, false, {
                                        fileName: "[project]/src/components/BeforeAfterChart.jsx",
                                        lineNumber: 163,
                                        columnNumber: 15
                                    }, this))
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/BeforeAfterChart.jsx",
                            lineNumber: 117,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/BeforeAfterChart.jsx",
                    lineNumber: 66,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/BeforeAfterChart.jsx",
                lineNumber: 65,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                className: "legend",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                width: "28",
                                height: "10",
                                "aria-hidden": "true",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("line", {
                                    x1: "0",
                                    x2: "28",
                                    y1: "5",
                                    y2: "5",
                                    className: "line before-line static",
                                    fill: "none",
                                    stroke: colors.secondary,
                                    strokeWidth: "2.5",
                                    strokeLinecap: "round",
                                    strokeDasharray: "6 6"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/BeforeAfterChart.jsx",
                                    lineNumber: 181,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/BeforeAfterChart.jsx",
                                lineNumber: 180,
                                columnNumber: 11
                            }, this),
                            "Before LedgerMind (dashed, square markers)"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/BeforeAfterChart.jsx",
                        lineNumber: 179,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                                width: "28",
                                height: "10",
                                "aria-hidden": "true",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("line", {
                                    x1: "0",
                                    x2: "28",
                                    y1: "5",
                                    y2: "5",
                                    className: "line after-line static",
                                    fill: "none",
                                    stroke: colors.green,
                                    strokeWidth: "2.5",
                                    strokeLinecap: "round"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/BeforeAfterChart.jsx",
                                    lineNumber: 198,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/BeforeAfterChart.jsx",
                                lineNumber: 197,
                                columnNumber: 11
                            }, this),
                            "After LedgerMind (solid, round markers)"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/BeforeAfterChart.jsx",
                        lineNumber: 196,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/BeforeAfterChart.jsx",
                lineNumber: 178,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/BeforeAfterChart.jsx",
        lineNumber: 58,
        columnNumber: 5
    }, this);
}
_s(BeforeAfterChart, "pFFMdSG+oe7RfSiSxaz5aL7QCmQ=");
_c = BeforeAfterChart;
var _c;
__turbopack_context__.k.register(_c, "BeforeAfterChart");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/components/Capabilities.jsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>Capabilities
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
;
const ITEMS = [
    {
        title: 'Spending habit analysis',
        body: 'See which categories grow, which costs repeat, and which habits quietly drain your balance, based on your real transaction history.'
    },
    {
        title: 'Adaptive budget sizing',
        body: 'Budgets are suggested from how you actually spend and earn, not from generic percentages, and they can adjust as your habits change.'
    },
    {
        title: 'Decision guidance',
        body: 'Get clear recommendations on what to cut, what to save and what to prioritize, each explained so you understand the reasoning.'
    },
    {
        title: 'No manual bookkeeping',
        body: 'Transactions arrive straight from your bank. You spend less time recording numbers and more time acting on what they mean.'
    }
];
function Capabilities() {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "section page-section",
        id: "capabilities",
        "aria-labelledby": "cap-title",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "container",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "section-head",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            id: "cap-title",
                            children: "An agent that does the financial thinking with you."
                        }, void 0, false, {
                            fileName: "[project]/src/components/Capabilities.jsx",
                            lineNumber: 25,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: "Everything is built around one outcome: knowing what to do with your money."
                        }, void 0, false, {
                            fileName: "[project]/src/components/Capabilities.jsx",
                            lineNumber: 26,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/Capabilities.jsx",
                    lineNumber: 24,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                    className: "card-grid two",
                    children: ITEMS.map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                            className: "card",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    children: item.title
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Capabilities.jsx",
                                    lineNumber: 31,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: item.body
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Capabilities.jsx",
                                    lineNumber: 32,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, item.title, true, {
                            fileName: "[project]/src/components/Capabilities.jsx",
                            lineNumber: 30,
                            columnNumber: 13
                        }, this))
                }, void 0, false, {
                    fileName: "[project]/src/components/Capabilities.jsx",
                    lineNumber: 28,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/components/Capabilities.jsx",
            lineNumber: 23,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/Capabilities.jsx",
        lineNumber: 22,
        columnNumber: 5
    }, this);
}
_c = Capabilities;
var _c;
__turbopack_context__.k.register(_c, "Capabilities");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/components/Comparison.jsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>Comparison
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$BeforeAfterChart$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/BeforeAfterChart.jsx [app-client] (ecmascript)");
;
;
const ROWS = [
    {
        area: 'Tracking transactions',
        before: 'Scrolling through bank statements or typing expenses into notes and spreadsheets.',
        after: 'Transactions are fetched from your bank account automatically.'
    },
    {
        area: 'Understanding habits',
        before: 'A vague feeling that money disappears, with no clear view of why.',
        after: 'A clear breakdown of where your money goes and which patterns repeat.'
    },
    {
        area: 'Setting budgets',
        before: 'Round-number guesses that rarely match how you really spend.',
        after: 'Suggested budget amounts based on your own spending behavior.'
    },
    {
        area: 'Making decisions',
        before: 'Big money choices made on instinct or after the month has already gone wrong.',
        after: 'Plain-language guidance on which financial decisions to make next.'
    },
    {
        area: 'Time spent',
        before: 'Hours of manual tracking and reconciling every month.',
        after: 'A few minutes reviewing recommendations.'
    },
    {
        area: 'Financial confidence',
        before: 'Uncertainty about whether you are on track.',
        after: 'A clear picture of where you stand and what to do about it.'
    }
];
function Comparison() {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: "section page-section comparison-stage",
                id: "comparison",
                "aria-labelledby": "cmp-title",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "comparison-sticky",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "container",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                id: "cmp-title",
                                className: "comparison-heading",
                                children: "Before & After"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Comparison.jsx",
                                lineNumber: 42,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$BeforeAfterChart$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                                fileName: "[project]/src/components/Comparison.jsx",
                                lineNumber: 43,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Comparison.jsx",
                        lineNumber: 41,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/components/Comparison.jsx",
                    lineNumber: 40,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/Comparison.jsx",
                lineNumber: 39,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                className: "section page-section",
                id: "comparison-table",
                "aria-labelledby": "comparison-table-caption",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "container",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        role: "region",
                        "aria-labelledby": "comparison-table-caption",
                        className: "table-wrapper",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("caption", {
                                    id: "comparison-table-caption",
                                    children: "Managing money before and after LedgerMind"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Comparison.jsx",
                                    lineNumber: 56,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                scope: "col",
                                                children: "Area"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/Comparison.jsx",
                                                lineNumber: 59,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                scope: "col",
                                                children: "Before LedgerMind"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/Comparison.jsx",
                                                lineNumber: 60,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                scope: "col",
                                                children: "After LedgerMind"
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/Comparison.jsx",
                                                lineNumber: 61,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/Comparison.jsx",
                                        lineNumber: 58,
                                        columnNumber: 17
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Comparison.jsx",
                                    lineNumber: 57,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                    children: ROWS.map((row)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "row",
                                                    children: row.area
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/Comparison.jsx",
                                                    lineNumber: 67,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    className: "before",
                                                    children: row.before
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/Comparison.jsx",
                                                    lineNumber: 68,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    className: "after",
                                                    children: row.after
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/Comparison.jsx",
                                                    lineNumber: 69,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, row.area, true, {
                                            fileName: "[project]/src/components/Comparison.jsx",
                                            lineNumber: 66,
                                            columnNumber: 19
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Comparison.jsx",
                                    lineNumber: 64,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/Comparison.jsx",
                            lineNumber: 55,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/components/Comparison.jsx",
                        lineNumber: 54,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/components/Comparison.jsx",
                    lineNumber: 53,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/Comparison.jsx",
                lineNumber: 48,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Comparison.jsx",
        lineNumber: 38,
        columnNumber: 5
    }, this);
}
_c = Comparison;
var _c;
__turbopack_context__.k.register(_c, "Comparison");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/components/CtaSection.jsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>CtaSection
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
;
function CtaSection({ onGetStarted }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "section page-section",
        "aria-labelledby": "cta-title",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "container",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "cta-panel",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                        id: "cta-title",
                        children: "Stop guessing. Start deciding."
                    }, void 0, false, {
                        fileName: "[project]/src/components/CtaSection.jsx",
                        lineNumber: 6,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        children: "Let LedgerMind read your transactions, understand your habits and tell you what your budgets should be."
                    }, void 0, false, {
                        fileName: "[project]/src/components/CtaSection.jsx",
                        lineNumber: 7,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: "btn btn-primary",
                        onClick: onGetStarted,
                        children: "Get Started"
                    }, void 0, false, {
                        fileName: "[project]/src/components/CtaSection.jsx",
                        lineNumber: 11,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/CtaSection.jsx",
                lineNumber: 5,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/src/components/CtaSection.jsx",
            lineNumber: 4,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/CtaSection.jsx",
        lineNumber: 3,
        columnNumber: 5
    }, this);
}
_c = CtaSection;
var _c;
__turbopack_context__.k.register(_c, "CtaSection");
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
}),"[project]/src/components/Footer.jsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>Footer
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Navbar$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/Navbar.jsx [app-client] (ecmascript)");
;
;
function Footer() {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("footer", {
        className: "site-footer",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "container footer-inner",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "footer-brand",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                            children: "LedgerMind"
                        }, void 0, false, {
                            fileName: "[project]/src/components/Footer.jsx",
                            lineNumber: 8,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: "LedgerMind is in early development. This page describes the planned product; the figures shown in the example are illustrative."
                        }, void 0, false, {
                            fileName: "[project]/src/components/Footer.jsx",
                            lineNumber: 9,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/Footer.jsx",
                    lineNumber: 7,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                    "aria-label": "Footer",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                        className: "footer-links",
                        children: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Navbar$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["NAV_LINKS"].map((link)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                    href: link.href,
                                    children: link.label
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Footer.jsx",
                                    lineNumber: 18,
                                    columnNumber: 17
                                }, this)
                            }, link.href, false, {
                                fileName: "[project]/src/components/Footer.jsx",
                                lineNumber: 17,
                                columnNumber: 15
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/components/Footer.jsx",
                        lineNumber: 15,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/components/Footer.jsx",
                    lineNumber: 14,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/components/Footer.jsx",
            lineNumber: 6,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/Footer.jsx",
        lineNumber: 5,
        columnNumber: 5
    }, this);
}
_c = Footer;
var _c;
__turbopack_context__.k.register(_c, "Footer");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/components/GetStartedDialog.jsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
const GetStartedDialog = /*#__PURE__*/ _s((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["forwardRef"])(_c = _s(function GetStartedDialog(_props, ref) {
    _s();
    const dialogRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useImperativeHandle"])(ref, {
        "GetStartedDialog.GetStartedDialog.useImperativeHandle": ()=>dialogRef.current
    }["GetStartedDialog.GetStartedDialog.useImperativeHandle"]);
    // Light-dismiss fallback where <dialog closedby> is unsupported (e.g. Safari).
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "GetStartedDialog.GetStartedDialog.useEffect": ()=>{
            const dialog = dialogRef.current;
            if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return undefined;
            const outside = {
                "GetStartedDialog.GetStartedDialog.useEffect.outside": (e)=>{
                    const r = dialog.getBoundingClientRect();
                    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
                }
            }["GetStartedDialog.GetStartedDialog.useEffect.outside"];
            let pressedOutside = false;
            const down = {
                "GetStartedDialog.GetStartedDialog.useEffect.down": (e)=>{
                    pressedOutside = outside(e);
                }
            }["GetStartedDialog.GetStartedDialog.useEffect.down"];
            const up = {
                "GetStartedDialog.GetStartedDialog.useEffect.up": (e)=>{
                    if (pressedOutside && outside(e)) dialog.close();
                }
            }["GetStartedDialog.GetStartedDialog.useEffect.up"];
            dialog.addEventListener('pointerdown', down);
            dialog.addEventListener('pointerup', up);
            return ({
                "GetStartedDialog.GetStartedDialog.useEffect": ()=>{
                    dialog.removeEventListener('pointerdown', down);
                    dialog.removeEventListener('pointerup', up);
                }
            })["GetStartedDialog.GetStartedDialog.useEffect"];
        }
    }["GetStartedDialog.GetStartedDialog.useEffect"], []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("dialog", {
        ref: dialogRef,
        className: "dialog",
        "aria-labelledby": "gs-title",
        closedby: 'any',
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                id: "gs-title",
                children: "LedgerMind is coming soon"
            }, void 0, false, {
                fileName: "[project]/src/components/GetStartedDialog.jsx",
                lineNumber: 36,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                children: "We are still building LedgerMind, so sign-up and bank connection are not available yet. This is how getting started is planned to work:"
            }, void 0, false, {
                fileName: "[project]/src/components/GetStartedDialog.jsx",
                lineNumber: 37,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ol", {
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        children: "Connect your bank account with read-only access."
                    }, void 0, false, {
                        fileName: "[project]/src/components/GetStartedDialog.jsx",
                        lineNumber: 42,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        children: "LedgerMind analyzes your spending habits."
                    }, void 0, false, {
                        fileName: "[project]/src/components/GetStartedDialog.jsx",
                        lineNumber: 43,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                        children: "Receive suggested budgets and financial decision guidance."
                    }, void 0, false, {
                        fileName: "[project]/src/components/GetStartedDialog.jsx",
                        lineNumber: 44,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/GetStartedDialog.jsx",
                lineNumber: 41,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                method: "dialog",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "submit",
                    className: "btn btn-primary",
                    autoFocus: true,
                    children: "Got it"
                }, void 0, false, {
                    fileName: "[project]/src/components/GetStartedDialog.jsx",
                    lineNumber: 47,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/GetStartedDialog.jsx",
                lineNumber: 46,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/GetStartedDialog.jsx",
        lineNumber: 30,
        columnNumber: 5
    }, this);
}, "BDKioOqCWvXLepVg3I2VwlXZs58=")), "BDKioOqCWvXLepVg3I2VwlXZs58=");
_c1 = GetStartedDialog;
const __TURBOPACK__default__export__ = GetStartedDialog;
var _c, _c1;
__turbopack_context__.k.register(_c, "GetStartedDialog$forwardRef");
__turbopack_context__.k.register(_c1, "GetStartedDialog");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/components/Hero.jsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>Hero
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
;
function Hero({ onGetStarted }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        id: "top",
        className: "hero page-section",
        "aria-labelledby": "hero-title",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "container",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "hero-copy",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                        id: "hero-title",
                        children: "Know what to spend, save, and decide next."
                    }, void 0, false, {
                        fileName: "[project]/src/components/Hero.jsx",
                        lineNumber: 6,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "lead",
                        children: "LedgerMind securely fetches your bank transactions, learns how you actually spend, and tells you how much each budget should be and which financial decisions to make next. No spreadsheets, no guesswork."
                    }, void 0, false, {
                        fileName: "[project]/src/components/Hero.jsx",
                        lineNumber: 7,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "hero-actions",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            className: "btn btn-primary",
                            onClick: onGetStarted,
                            children: "Get Started"
                        }, void 0, false, {
                            fileName: "[project]/src/components/Hero.jsx",
                            lineNumber: 13,
                            columnNumber: 13
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/src/components/Hero.jsx",
                        lineNumber: 12,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Hero.jsx",
                lineNumber: 5,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/src/components/Hero.jsx",
            lineNumber: 4,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/Hero.jsx",
        lineNumber: 3,
        columnNumber: 5
    }, this);
}
_c = Hero;
var _c;
__turbopack_context__.k.register(_c, "Hero");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/components/HowItWorks.jsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>HowItWorks
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
;
const STEPS = [
    {
        n: '01 / Fetch',
        title: 'Connect your bank account',
        body: 'LedgerMind fetches your transactions automatically, so every purchase, bill and transfer is captured without manual entry.'
    },
    {
        n: '02 / Analyze',
        title: 'Understand your spending habits',
        body: 'The agent groups your transactions, spots recurring costs and patterns, and shows where your money really goes each month.'
    },
    {
        n: '03 / Decide',
        title: 'Get budgets and clear next steps',
        body: 'You receive suggested budget amounts based on your own behavior, plus plain-language guidance on the financial decisions worth making.'
    }
];
function HowItWorks() {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "section page-section",
        id: "how-it-works",
        "aria-labelledby": "how-title",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "container",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "section-head",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            id: "how-title",
                            children: "From raw transactions to confident decisions."
                        }, void 0, false, {
                            fileName: "[project]/src/components/HowItWorks.jsx",
                            lineNumber: 24,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            children: "Three steps turn the data your bank already has into advice you can act on."
                        }, void 0, false, {
                            fileName: "[project]/src/components/HowItWorks.jsx",
                            lineNumber: 25,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/HowItWorks.jsx",
                    lineNumber: 23,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ol", {
                    className: "card-grid three",
                    children: STEPS.map((step)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                            className: "card",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "eyebrow",
                                    children: step.n
                                }, void 0, false, {
                                    fileName: "[project]/src/components/HowItWorks.jsx",
                                    lineNumber: 30,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    children: step.title
                                }, void 0, false, {
                                    fileName: "[project]/src/components/HowItWorks.jsx",
                                    lineNumber: 31,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: step.body
                                }, void 0, false, {
                                    fileName: "[project]/src/components/HowItWorks.jsx",
                                    lineNumber: 32,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, step.n, true, {
                            fileName: "[project]/src/components/HowItWorks.jsx",
                            lineNumber: 29,
                            columnNumber: 13
                        }, this))
                }, void 0, false, {
                    fileName: "[project]/src/components/HowItWorks.jsx",
                    lineNumber: 27,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/src/components/HowItWorks.jsx",
            lineNumber: 22,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/HowItWorks.jsx",
        lineNumber: 21,
        columnNumber: 5
    }, this);
}
_c = HowItWorks;
var _c;
__turbopack_context__.k.register(_c, "HowItWorks");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/components/LandingPage.jsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>LandingPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$FluidCursor$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/FluidCursor.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Navbar$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/Navbar.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Hero$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/Hero.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Showcase$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/Showcase.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$HowItWorks$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/HowItWorks.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Capabilities$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/Capabilities.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Comparison$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/Comparison.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$CtaSection$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/CtaSection.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Footer$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/Footer.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$GetStartedDialog$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/GetStartedDialog.jsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useScrollReveal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/hooks/useScrollReveal.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
;
;
;
;
;
;
function LandingPage() {
    _s();
    const dialogRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useScrollReveal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])();
    const openGetStarted = ()=>dialogRef.current?.showModal();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "LandingPage.useEffect": ()=>{
            if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
                __turbopack_context__.A("[project]/node_modules/@oddbird/popover-polyfill/dist/popover.js [app-client] (ecmascript, async loader)");
            }
        }
    }["LandingPage.useEffect"], []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        id: "root",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "page-bg",
                "aria-hidden": "true"
            }, void 0, false, {
                fileName: "[project]/src/components/LandingPage.jsx",
                lineNumber: 29,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$FluidCursor$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/src/components/LandingPage.jsx",
                lineNumber: 30,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Navbar$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                onGetStarted: openGetStarted
            }, void 0, false, {
                fileName: "[project]/src/components/LandingPage.jsx",
                lineNumber: 31,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Hero$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                onGetStarted: openGetStarted
            }, void 0, false, {
                fileName: "[project]/src/components/LandingPage.jsx",
                lineNumber: 32,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Showcase$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/src/components/LandingPage.jsx",
                lineNumber: 33,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$HowItWorks$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/src/components/LandingPage.jsx",
                lineNumber: 34,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Capabilities$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/src/components/LandingPage.jsx",
                lineNumber: 35,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Comparison$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/src/components/LandingPage.jsx",
                lineNumber: 36,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$CtaSection$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                onGetStarted: openGetStarted
            }, void 0, false, {
                fileName: "[project]/src/components/LandingPage.jsx",
                lineNumber: 37,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$Footer$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                fileName: "[project]/src/components/LandingPage.jsx",
                lineNumber: 38,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$GetStartedDialog$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                ref: dialogRef
            }, void 0, false, {
                fileName: "[project]/src/components/LandingPage.jsx",
                lineNumber: 39,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/LandingPage.jsx",
        lineNumber: 28,
        columnNumber: 5
    }, this);
}
_s(LandingPage, "AS1wtIgTlSR8T9A8RE6KYe7U7rM=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useScrollReveal$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"]
    ];
});
_c = LandingPage;
var _c;
__turbopack_context__.k.register(_c, "LandingPage");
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
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useLiquidGlass$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/hooks/useLiquidGlass.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ThemeToggle$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/ThemeToggle.jsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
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
function Navbar({ onGetStarted }) {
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
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
        className: "site-header",
        ref: headerRef,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                className: "site-logo",
                href: "#top",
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
                                columnNumber: 11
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
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Navbar.jsx",
                        lineNumber: 120,
                        columnNumber: 9
                    }, this),
                    "LedgerMind"
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Navbar.jsx",
                lineNumber: 119,
                columnNumber: 7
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
                                    lineNumber: 136,
                                    columnNumber: 13
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/Navbar.jsx",
                                lineNumber: 135,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "Menu"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Navbar.jsx",
                                lineNumber: 138,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/Navbar.jsx",
                        lineNumber: 128,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                        id: "site-menu",
                        className: "site-menu",
                        ref: menuRef,
                        children: NAV_LINKS.map((link)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                                    href: link.href,
                                    onClick: closeMenu,
                                    children: link.label
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Navbar.jsx",
                                    lineNumber: 144,
                                    columnNumber: 15
                                }, this)
                            }, link.href, false, {
                                fileName: "[project]/src/components/Navbar.jsx",
                                lineNumber: 143,
                                columnNumber: 13
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/components/Navbar.jsx",
                        lineNumber: 141,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Navbar.jsx",
                lineNumber: 127,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "header-actions",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$ThemeToggle$2e$jsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
                        fileName: "[project]/src/components/Navbar.jsx",
                        lineNumber: 153,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        className: "btn btn-primary",
                        onClick: onGetStarted,
                        children: "Get Started"
                    }, void 0, false, {
                        fileName: "[project]/src/components/Navbar.jsx",
                        lineNumber: 154,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/Navbar.jsx",
                lineNumber: 152,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Navbar.jsx",
        lineNumber: 118,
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
}),"[project]/src/components/Showcase.jsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>Showcase
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useLiquidGlass$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/hooks/useLiquidGlass.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
function Showcase() {
    _s();
    const gridRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useLiquidGlass$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLiquidGlass"])({
        getRoot: {
            "Showcase.useLiquidGlass": ()=>gridRef.current
        }["Showcase.useLiquidGlass"],
        getElements: {
            "Showcase.useLiquidGlass": ()=>Array.from(gridRef.current?.querySelectorAll(':scope > .mini-panel') || [])
        }["Showcase.useLiquidGlass"],
        getRadius: {
            "Showcase.useLiquidGlass": ()=>__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useLiquidGlass$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PANEL_RADIUS"]
        }["Showcase.useLiquidGlass"],
        backdropFromPage: true,
        pointerZone: {
            "Showcase.useLiquidGlass": (e, root)=>{
                const r = root.getBoundingClientRect();
                return e.clientY >= r.top - 120 && e.clientY <= r.bottom + 120;
            }
        }["Showcase.useLiquidGlass"],
        onScroll: {
            "Showcase.useLiquidGlass": (inst, root)=>{
                const r = root.getBoundingClientRect();
                if (r.bottom > 0 && r.top < window.innerHeight) inst?.markChanged();
            }
        }["Showcase.useLiquidGlass"]
    });
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
        className: "section page-section",
        id: "preview",
        "aria-labelledby": "preview-title",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "container",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "showcase-wrap",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "showcase",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "showcase-top",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                id: "preview-title",
                                className: "showcase-title",
                                children: "Your month at a glance"
                            }, void 0, false, {
                                fileName: "[project]/src/components/Showcase.jsx",
                                lineNumber: 30,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/src/components/Showcase.jsx",
                            lineNumber: 29,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "showcase-grid",
                            ref: gridRef,
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "showcase-glow",
                                    "aria-hidden": "true"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/Showcase.jsx",
                                    lineNumber: 34,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                    className: "mini-panel",
                                    "aria-labelledby": "sc-tx",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                            id: "sc-tx",
                                            children: "Synced transactions"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Showcase.jsx",
                                            lineNumber: 36,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                                            className: "rows",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                    className: "row",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "Groceries"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/Showcase.jsx",
                                                            lineNumber: 38,
                                                            columnNumber: 39
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "amount num",
                                                            children: "₹2,480"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/Showcase.jsx",
                                                            lineNumber: 38,
                                                            columnNumber: 61
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/Showcase.jsx",
                                                    lineNumber: 38,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                    className: "row",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "Food delivery"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/Showcase.jsx",
                                                            lineNumber: 39,
                                                            columnNumber: 39
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "amount num",
                                                            children: "₹1,150"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/Showcase.jsx",
                                                            lineNumber: 39,
                                                            columnNumber: 65
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/Showcase.jsx",
                                                    lineNumber: 39,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                    className: "row",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "Transport"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/Showcase.jsx",
                                                            lineNumber: 40,
                                                            columnNumber: 39
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "amount num",
                                                            children: "₹620"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/Showcase.jsx",
                                                            lineNumber: 40,
                                                            columnNumber: 61
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/Showcase.jsx",
                                                    lineNumber: 40,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                    className: "row",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "Subscriptions"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/Showcase.jsx",
                                                            lineNumber: 41,
                                                            columnNumber: 39
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "amount num",
                                                            children: "₹899"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/Showcase.jsx",
                                                            lineNumber: 41,
                                                            columnNumber: 65
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/Showcase.jsx",
                                                    lineNumber: 41,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/Showcase.jsx",
                                            lineNumber: 37,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/Showcase.jsx",
                                    lineNumber: 35,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                    className: "mini-panel",
                                    "aria-labelledby": "sc-budget",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                            id: "sc-budget",
                                            children: "Recommended budgets"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Showcase.jsx",
                                            lineNumber: 46,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
                                            className: "rows",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                    className: "row",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "Groceries"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/Showcase.jsx",
                                                            lineNumber: 48,
                                                            columnNumber: 39
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "amount num",
                                                            children: "₹9,000"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/Showcase.jsx",
                                                            lineNumber: 48,
                                                            columnNumber: 61
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/Showcase.jsx",
                                                    lineNumber: 48,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                    className: "row",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "Food delivery"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/Showcase.jsx",
                                                            lineNumber: 49,
                                                            columnNumber: 39
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "amount num",
                                                            children: "₹3,000"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/Showcase.jsx",
                                                            lineNumber: 49,
                                                            columnNumber: 65
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/Showcase.jsx",
                                                    lineNumber: 49,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("li", {
                                                    className: "row",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "Transport"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/Showcase.jsx",
                                                            lineNumber: 50,
                                                            columnNumber: 39
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "amount num",
                                                            children: "₹2,500"
                                                        }, void 0, false, {
                                                            fileName: "[project]/src/components/Showcase.jsx",
                                                            lineNumber: 50,
                                                            columnNumber: 61
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/src/components/Showcase.jsx",
                                                    lineNumber: 50,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/Showcase.jsx",
                                            lineNumber: 47,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "status ok",
                                            children: "On track: Groceries"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Showcase.jsx",
                                            lineNumber: 52,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "status watch",
                                            children: "Watch: Food delivery"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Showcase.jsx",
                                            lineNumber: 53,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/Showcase.jsx",
                                    lineNumber: 45,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                    className: "mini-panel",
                                    "aria-labelledby": "sc-decision",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                            id: "sc-decision",
                                            children: "Suggested decision"
                                        }, void 0, false, {
                                            fileName: "[project]/src/components/Showcase.jsx",
                                            lineNumber: 57,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "decision",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                    children: "Move surplus into savings"
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/Showcase.jsx",
                                                    lineNumber: 59,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                    children: "Your fixed costs are stable. Setting aside a fixed amount right after payday keeps your goals funded before discretionary spending begins."
                                                }, void 0, false, {
                                                    fileName: "[project]/src/components/Showcase.jsx",
                                                    lineNumber: 60,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/src/components/Showcase.jsx",
                                            lineNumber: 58,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/src/components/Showcase.jsx",
                                    lineNumber: 56,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/src/components/Showcase.jsx",
                            lineNumber: 33,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/Showcase.jsx",
                    lineNumber: 28,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/Showcase.jsx",
                lineNumber: 27,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/src/components/Showcase.jsx",
            lineNumber: 26,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/Showcase.jsx",
        lineNumber: 25,
        columnNumber: 5
    }, this);
}
_s(Showcase, "B1KlnXkkWVBwvFCsMFpu2Jp5+Rg=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useLiquidGlass$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLiquidGlass"]
    ];
});
_c = Showcase;
var _c;
__turbopack_context__.k.register(_c, "Showcase");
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
    "useLiquidGlass",
    ()=>useLiquidGlass
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$utils$2f$theme$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/utils/theme.js [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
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
                    if (syncConfig()) instance?.markChanged();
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
            const handlePointerMove = {
                "useLiquidGlass.useEffect.handlePointerMove": (e)=>{
                    const zone = optionsRef.current.pointerZone;
                    if (!instance || pointerFrame || zone && !zone(e, root)) return;
                    pointerFrame = requestAnimationFrame({
                        "useLiquidGlass.useEffect.handlePointerMove": ()=>{
                            pointerFrame = 0;
                            instance?.markChanged();
                        }
                    }["useLiquidGlass.useEffect.handlePointerMove"]);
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/hooks/useScrollReveal.js [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "default",
    ()=>useScrollReveal
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
'use client';
;
function useScrollReveal() {
    _s();
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useScrollReveal.useEffect": ()=>{
            const supported = CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
            const motionOk = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
            if (supported || !motionOk || !('IntersectionObserver' in window)) return undefined;
            const els = document.querySelectorAll('.section.page-section > .container, .comparison-sticky > .container');
            const io = new IntersectionObserver({
                "useScrollReveal.useEffect": (entries)=>{
                    for (const entry of entries){
                        entry.target.classList.toggle('reveal-in', entry.isIntersecting);
                    }
                }
            }["useScrollReveal.useEffect"], {
                rootMargin: '0px 0px -6% 0px',
                threshold: 0.05
            });
            els.forEach({
                "useScrollReveal.useEffect": (el)=>{
                    el.classList.add('reveal-fb');
                    io.observe(el);
                }
            }["useScrollReveal.useEffect"]);
            return ({
                "useScrollReveal.useEffect": ()=>io.disconnect()
            })["useScrollReveal.useEffect"];
        }
    }["useScrollReveal.useEffect"], []);
}
_s(useScrollReveal, "OD7bBpZva5O2jO+Puf00hKivP7c=");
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

//# sourceMappingURL=src_0u3qtat1hexjr._.js.map