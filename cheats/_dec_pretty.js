(() => {
    var e = Object.create,
        t = Object.defineProperty,
        s = Object.getOwnPropertyDescriptor,
        n = Object.getOwnPropertyNames,
        a = Object.getPrototypeOf,
        r = Object.prototype.hasOwnProperty,
        o = (e, t, s) => function() {
            if (s) throw s[0];
            try {
                return e && (t = (0, e[n(e)[0]])(e = 0)), t
            } catch (e) {
                throw s = [e], e
            }
        },
        i = (e, t) => function() {
            try {
                return t || (0, e[n(e)[0]])((t = {
                    exports: {}
                }).exports, t), t.exports
            } catch (e) {
                throw t = 0, e
            }
        },
        u = (e, s) => {
            for (var n in s) t(e, n, {
                get: s[n],
                enumerable: !0
            })
        },
        l = (e, a, o, i) => {
            if (a && "object" == typeof a || "function" == typeof a)
                for (let u of n(a)) !r.call(e, u) && u !== o && t(e, u, {
                    get: () => a[u],
                    enumerable: !(i = s(a, u)) || i.enumerable
                });
            return e
        },
        c = (s, n, r) => (r = null != s ? e(a(s)) : {}, l(!n && s && s.__esModule ? r : t(r, "default", {
            value: s,
            enumerable: !0
        }), s)),
        h = e => l(t({}, "__esModule", {
            value: !0
        }), e),
        D = (e, s, n) => ((e, s, n) => s in e ? t(e, s, {
            enumerable: !0,
            configurable: !0,
            writable: !0,
            value: n
        }) : e[s] = n)(e, "symbol" != typeof s ? s + "" : s, n),
        d = {};

    function p(e) {
        try {
            let t = e && e.transport;
            if (function(e) {
                    return !!e && "function" == typeof e.request && (!0 === e.ready || void 0 === e.ready)
                }(t)) return t
        } catch {}
        return null
    }

    function m() {
        for (let e of [() => window, () => top, () => parent, () => window.opener]) try {
            let t = e();
            if (t) return t
        } catch {}
        return window
    }

    function f(e) {
        try {
            if (window.__cheatsAssetBase) return new URL(e, window.__cheatsAssetBase).href
        } catch {}
        let t = m();
        for (let s of [() => t.getAsset, () => window.getAsset, () => top.getAsset]) try {
            let t = s();
            if ("function" == typeof t) return t(e)
        } catch {}
        return new URL("stuff/" + e, location.origin).href
    }

    function g() {
        let e = m();
        for (let t of [() => e.wlspServer, () => window.wlspServer, () => window.__cheatsWisp]) try {
            let e = t();
            if (e) return e
        } catch {}
        return location.origin.replace(/^http/, "ws") + "/"
    }

    function y(e) {
        _ = e || null
    }

    function w() {
        _ = null
    }

    function C() {
        return _ || x.client
    }
    async function v() {
        let e = f("curl/index.mjs"),
            t = await import(e),
            s = t.default || t.LibcurlClient;
        if ("function" != typeof s) throw new Error("curl module has no client export at " + e);
        let n = await F();
        await b(n);
        let a = new s({
            wisp: n
        });
        for (let e = 0; e < 2e3; e++) {
            try {
                await a.init();
                break
            } catch (e) {
                if (!String(e && e.message || e).includes("wasm not loaded")) throw e;
                await B(10)
            }
            if (1999 === e) throw new Error("transport init timed out")
        }
        return a
    }
    async function k(e, t = 6e3) {
        let s;
        try {
            let n = await import(f("curl/index.mjs"));
            s = new(n.default || n.LibcurlClient)({
                wisp: e
            });
            for (let e = 0; e < 400; e++) {
                try {
                    await s.init();
                    break
                } catch (e) {
                    if (!String(e && e.message || e).includes("wasm not loaded")) return 1 / 0;
                    await B(10)
                }
                if (399 === e) return 1 / 0
            }
            let a = Date.now(),
                r = await Promise.race([s.request(new URL("https://play.blooket.com/play"), "GET", null, [
                    ["user-agent", "curl/8"]
                ]), new Promise(((e, s) => setTimeout((() => s(new Error("probe timeout"))), t)))]),
                o = Date.now() - a;
            return r && r.status ? o : 1 / 0
        } catch {
            return 1 / 0
        } finally {
            try {
                s && s.close && s.close()
            } catch {}
        }
    }
    async function F() {
        if (x.wispChosen) return x.wispChosen;
        let e = g(),
            t = [e, ...T.filter((t => t !== e))],
            s = await Promise.all(t.map((async e => ({
                w: e,
                ms: await k(e)
            }))));
        s.sort(((e, t) => e.ms - t.ms));
        let n = s[0];
        return n && isFinite(n.ms) && (x.wispChosen = n.w, x.wispProbe = s.map((e => e.w.replace("wss://", "") + "=" + (isFinite(e.ms) ? e.ms + "ms" : "fail")))), x.wispChosen || e
    }

    function b(e, t = 5e3) {
        return new Promise((s => {
            let n;
            try {
                n = new WebSocket(e)
            } catch {
                return s("ctor")
            }
            try {
                n.binaryType = "arraybuffer"
            } catch {}
            let a = Math.floor(4294967294 * Math.random()) + 1 >>> 0,
                r = !1,
                o = !1,
                i = e => {
                    if (!o) {
                        o = !0, clearTimeout(u);
                        try {
                            n.close()
                        } catch {}
                        s(e)
                    }
                },
                u = setTimeout((() => i("timeout")), t);
            n.onerror = () => i("error"), n.onclose = () => i("closed"), n.onmessage = e => {
                let t = e.data;
                if (!t || !(t instanceof ArrayBuffer) || t.byteLength < 5) return;
                let s = new DataView(t),
                    o = s.getUint8(0),
                    u = s.getUint32(1, !0);
                if (r && u === a && 4 === o) return i("admitted");
                if (!r) {
                    if (5 === o && 0 === u) return i("already");
                    if (3 === o && 0 === u) {
                        r = !0;
                        let e = (new TextEncoder).encode("127.0.0.1"),
                            t = new Uint8Array(8 + e.length);
                        t[0] = 1, new DataView(t.buffer).setUint32(1, a, !0), t[5] = 1, new DataView(t.buffer).setUint16(6, q, !0), t.set(e, 8);
                        try {
                            n.send(t)
                        } catch {
                            i("send")
                        }
                    }
                }
            }
        }))
    }
    async function E() {
        if (x.client) return x.client;
        let e = await async function(e = 12e3) {
            let t = Date.now();
            for (; Date.now() - t < e;) {
                for (let e of [() => window, () => top, () => parent]) {
                    let t;
                    try {
                        t = e()
                    } catch {
                        continue
                    }
                    let s = p(t);
                    if (s) return s
                }
                await B(100)
            }
            return null
        }();
        if (e) return x.client = e, x.source = "window.transport", e;
        let t = f("curl/index.mjs"),
            s = await import(t),
            n = s.default || s.LibcurlClient;
        if ("function" != typeof n) throw new Error("curl module has no client export at " + t);
        let a = await F();
        await b(a);
        let r = new n({
            wisp: a
        });
        for (let e = 0; e < 2e3; e++) {
            try {
                await r.init();
                break
            } catch (e) {
                if (!String(e && e.message || e).includes("wasm not loaded")) throw e;
                await B(10)
            }
            if (1999 === e) throw new Error("transport init timed out")
        }
        return x.client = r, x.source = "own", x.wisp = a, r
    }
    async function S(e) {
        if (null == e) return "";
        if ("string" == typeof e) return e;
        if (e instanceof ArrayBuffer) return (new TextDecoder).decode(e);
        if (e instanceof Uint8Array) return (new TextDecoder).decode(e);
        if (typeof Blob < "u" && e instanceof Blob) return await e.text();
        if (e.getReader) {
            let t = new TextDecoder,
                s = "",
                n = e.getReader();
            for (;;) {
                let {
                    done: e,
                    value: a
                } = await n.read();
                if (e) break;
                s += t.decode(a, {
                    stream: !0
                })
            }
            return s + t.decode()
        }
        return String(e)
    }
    async function A(e, {
        method: t = "GET",
        body: s = null,
        headers: n = {},
        client: a = null
    } = {}) {
        let r = a || await E(),
            o = function(e) {
                if (!e) return [];
                if (Array.isArray(e)) return e.map((e => [String(e[0]), String(e[1])]));
                if ("function" == typeof e.forEach) {
                    let t = [];
                    return e.forEach(((e, s) => t.push([String(s), String(e)]))), t
                }
                return Object.keys(e).map((t => [t, String(e[t])]))
            }(n),
            i = await r.request(new URL(e), t.toUpperCase(), s, o);
        return {
            status: i.status,
            headers: i.headers || [],
            body: await S(i.body),
            text: async () => S(i.body),
            json: async () => JSON.parse(await S(i.body))
        }
    }
    u(d, {
        admit: () => b,
        assetUrl: () => f,
        clearConnectHint: () => w,
        currentTransport: () => C,
        getTransport: () => E,
        makeTransport: () => v,
        pickWisp: () => F,
        readBody: () => S,
        req: () => A,
        setConnectHint: () => y,
        sleep: () => B,
        tstate: () => x,
        wispUrl: () => g
    });
    var B, x, _, T, q, N = o({
            "src/transport.mjs"() {
                B = e => new Promise((t => setTimeout(t, e))), x = {
                    source: null,
                    wisp: null,
                    client: null
                }, _ = null, T = ["wss://cdn.pcesc.org/", "wss://cdn.northstreetumc.org/", "wss://cdn.kcchallengevbc.com/"], q = 69
            }
        }),
        P = {};

    function j(e) {
        for (let t = 0; t < e.length; t++) {
            let s = e[t];
            if (!I.includes(s)) return !1
        }
        return !0
    }
    u(P, {
        BareCompatibleClient: () => G,
        BareCompatibleWebSocket: () => M,
        BareResponse: () => U
    });
    var O, M, I, R, L, Q, z, U, G, J = o({
            "vendor/proxy-transports.mjs"() {
                O = {
                    CLOSED: WebSocket.CLOSED,
                    CONNECTING: WebSocket.CONNECTING,
                    OPEN: WebSocket.OPEN
                }, M = class extends EventTarget {
                    constructor(e, t, s, n) {
                        super(), D(this, "transport"), D(this, "url"), D(this, "readyState", O.CONNECTING), D(this, "extensions", ""), D(this, "protocol", ""), D(this, "_data"), D(this, "_close"), this.transport = s, this.url = e.toString(), n || (n = []), t || (t = []), "string" == typeof t && (t = [t]);
                        let a = (e, t) => {
                                this.protocol = e, this.extensions = t, this.readyState = O.OPEN;
                                let s = new Event("open");
                                this.dispatchEvent(s)
                            },
                            r = async e => {
                                let t = new MessageEvent("message", {
                                    data: e
                                });
                                this.dispatchEvent(t)
                            }, o = (e, t) => {
                                this.readyState = O.CLOSED;
                                let s = new CloseEvent("close", {
                                    code: e,
                                    reason: t
                                });
                                this.dispatchEvent(s)
                            }, i = () => {
                                this.readyState = O.CLOSED;
                                let e = new Event("error");
                                this.dispatchEvent(e)
                            };
                        (async () => {
                            s.ready || await s.init();
                            let [u, l] = s.connect(new URL(e), t, n, a, r, o, i);
                            this._data = u, this._close = l
                        })()
                    }
                    async send(e) {
                        if (this.transport.ready || await this.transport.init(), this.readyState === O.CONNECTING) throw new DOMException("Failed to execute 'send' on 'WebSocket': Still in CONNECTING state.");
                        if ("object" == typeof e && "buffer" in e && e.buffer) {
                            let t = e;
                            e = t.buffer.slice(t.byteOffset, t.byteOffset + t.byteLength)
                        }
                        this._data(e)
                    }
                    close(e, t) {
                        this._close(e, t)
                    }
                }, I = "!#$%&'*+-.0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ^_`abcdefghijklmnopqrstuvwxyz|~", R = ["ws:", "wss:"], L = [101, 204, 205, 304], Q = [301, 302, 303, 307, 308], z = fetch, U = class e extends Response {
                    constructor() {
                        super(...arguments), D(this, "url"), D(this, "rawHeaders"), D(this, "redirected", !1)
                    }
                    static fromTransferrableResponse(t, s) {
                        let n = new e(L.includes(t.status) ? void 0 : t.body, {
                            headers: new Headers(t.headers),
                            status: t.status,
                            statusText: t.statusText
                        });
                        return n.url = s, n.redirected = t.status >= 300 && t.status < 400 && void 0 !== t.headers.location, n.rawHeaders = t.headers, n
                    }
                    static fromNativeResponse(t) {
                        let s = L.includes(t.status) ? void 0 : t.body,
                            n = new e(s, {
                                headers: t.headers,
                                status: t.status,
                                statusText: t.statusText
                            });
                        return n.url = t.url, n.rawHeaders = (a = t.headers, [...a]), n.redirected = t.redirected, n;
                        var a
                    }
                }, 20, G = class {
                    constructor(e) {
                        D(this, "transport"), this.transport = e
                    }
                    createWebSocket(e, t = [], s) {
                        try {
                            e = new URL(e)
                        } catch {
                            throw new DOMException("Faiiled to construct 'WebSocket': The URL '".concat(e, "' is invalid."))
                        }
                        if (!R.includes(e.protocol)) throw new DOMException("Failed to construct 'WebSocket': The URL's scheme must be either 'ws' or 'wss'. '".concat(e.protocol, "' is not allowed."));
                        Array.isArray(t) || (t = [t]), t = t.map(String);
                        for (let e of t)
                            if (!j(e)) throw new DOMException("Failed to construct 'WebSocket': The subprotocol '".concat(e, "' is invalid."));
                        return s = s || [], new M(e, t, this.transport, s)
                    }
                    async fetch(e, t) {
                        this.transport.ready || await this.transport.init();
                        let s = t?.maxRedirects || 20,
                            n = t?.body,
                            a = t?.headers || [],
                            r = t?.method || "GET",
                            o = t?.redirect || "follow",
                            i = new URL(e);
                        if (i.protocol.startsWith("blob:")) {
                            let e = await z(i);
                            return U.fromNativeResponse(e)
                        }
                        for (let e = 0;; e++) {
                            let t = await this.transport.request(i, r, n, a, void 0),
                                u = U.fromTransferrableResponse(t, i.toString());
                            if (!Q.includes(u.status)) return u;
                            switch (o) {
                                case "follow": {
                                    let t = u.headers.get("location");
                                    if (s > e && null !== t) {
                                        i = new URL(t, i);
                                        continue
                                    }
                                    throw new TypeError("Failed to fetch")
                                }
                                case "error":
                                    throw new TypeError("Failed to fetch");
                                case "manual":
                                    return u
                            }
                        }
                    }
                }
            }
        }),
        H = i({
            "src/shims/ws.cjs"(e, t) {
                var {
                    BareCompatibleWebSocket: s
                } = (J(), h(P)), {
                    currentTransport: n
                } = (N(), h(d));
                ! function() {
                    let e = globalThis;
                    if (e.__cheatsZeroDelay) return;
                    e.__cheatsZeroDelay = !0;
                    let t = e.setInterval.bind(e),
                        s = e.clearInterval.bind(e),
                        n = new Set,
                        a = null,
                        r = 0,
                        o = () => {
                            for (let e of n)
                                if (!e.stopped) try {
                                    e.fn()
                                } catch {}
                        },
                        i = () => {
                            if (n.size) {
                                for (let e = 0; e < 6; e++) o();
                                r = performance.now(), e.__cheatsPumpWakes = (e.__cheatsPumpWakes || 0) + 1;
                                try {
                                    e.__cheatsWake && e.__cheatsWake()
                                } catch {}
                            }
                        },
                        u = () => {
                            null === a && (a = t((() => {
                                if (!n.size) return s(a), void(a = null);
                                i()
                            }), 400))
                        },
                        l = () => {
                            if (n.size) {
                                try {
                                    i()
                                } catch {}
                                u()
                            }
                        };
                    e.__cheatsPumpKick = l;
                    let c = e.WebSocket;
                    if (c && c.prototype && !c.prototype.__cheatsHooked) {
                        let e = c.prototype.addEventListener;
                        c.prototype.addEventListener = function(t, s, n) {
                            if ("message" === t && "function" == typeof s) {
                                let a = function(e) {
                                    try {
                                        return s.call(this, e)
                                    } finally {
                                        l()
                                    }
                                };
                                return a.__cheatsWrapped = s, e.call(this, t, a, n)
                            }
                            return e.call(this, t, s, n)
                        }, c.prototype.__cheatsHooked = !0
                    }
                    e.setInterval = function(e, s, ...a) {
                        if ("function" != typeof e || 0 !== s && void 0 !== s) return t(e, s, ...a);
                        let r = {
                            fn: e,
                            stopped: !1
                        };
                        return n.add(r), u(), i(), r
                    }, e.clearInterval = function(e) {
                        return e && e.fn && !1 === e.stopped ? (e.stopped = !0, n.delete(e), void(!n.size && null !== a && (s(a), a = null))) : s(e)
                    }
                }();
                var a = () => {
                    try {
                        return !!globalThis.__wsTrace
                    } catch {
                        return !1
                    }
                };

                function r(e, t) {
                    let s = e.slice(),
                        n = new Set(e.map((([e]) => String(e).toLowerCase())));
                    for (let [e, a] of
                        function(e) {
                            if (!e) return [];
                            if (Array.isArray(e)) return e;
                            if ("function" == typeof e.forEach && "function" == typeof e.get) {
                                let t = [];
                                return e.forEach(((e, s) => t.push([s, e]))), t
                            }
                            return Object.keys(e).map((t => [t, e[t]]))
                        }(t)) {
                        let t = String(e).toLowerCase();
                        if (n.has(t)) {
                            let n = s.findIndex((([e]) => String(e).toLowerCase() === t));
                            n >= 0 && (s[n] = [e, a])
                        } else s.push([e, a]), n.add(t)
                    }
                    return s
                }
                var o = class {
                    constructor(e, t, o) {
                        t && "object" == typeof t && !Array.isArray(t) && (t = (o = t).protocols);
                        let i = n();
                        if (!i) throw new Error("cheats: transport not ready before connecting");
                        let u = "string" == typeof t ? [t] : t || [],
                            l = r(function(e) {
                                let t = "";
                                try {
                                    t = "https://" + new URL(e).host
                                } catch {}
                                let s = "";
                                try {
                                    let t = /[?&]_authToken=([^&]+)/.exec(String(e)),
                                        n = globalThis.__wsCookies;
                                    t && n && (s = n[decodeURIComponent(t[1])] || "")
                                } catch {}
                                return [...t ? [
                                        ["origin", t]
                                    ] : [], ...s ? [
                                        ["cookie", s]
                                    ] : [],
                                    ["user-agent", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"],
                                    ["accept-encoding", "gzip, deflate, br, zstd"],
                                    ["accept-language", "en-US,en;q=0.9"],
                                    ["cache-control", "no-cache"],
                                    ["pragma", "no-cache"],
                                    ["sec-ch-ua", '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"'],
                                    ["sec-ch-ua-platform", '"macOS"'],
                                    ["sec-ch-ua-mobile", "?0"]
                                ]
                            }(e), o && o.headers || []);
                        if (a()) try {
                            let t = globalThis;
                            t.__wsDbg = t.__wsDbg || [], t.__wsDbg.push({
                                url: String(e).replace(/sessionId=[^&]*/, "sessionId=…"),
                                keys: l.map((([e]) => String(e).toLowerCase()))
                            }), t.__wsDbg.length > 40 && t.__wsDbg.shift()
                        } catch {}
                        this._inner = new s(new URL(e), u, i, l), this.readyState = 0, this._handlers = new Map, this._props = null, this.bufferedAmount = 0, this._wire()
                    }
                    _wire() {
                        let e = (e, t) => {
                                let s = this._props && this._props[e];
                                if (s) {
                                    let n = "message" === e ? {
                                        data: t,
                                        type: e
                                    } : "close" === e ? {
                                        code: t,
                                        type: e,
                                        reason: ""
                                    } : "error" === e ? {
                                        type: e,
                                        message: t
                                    } : {
                                        type: e
                                    };
                                    try {
                                        s(n)
                                    } catch {}
                                }
                                let n = this._handlers.get(e);
                                if (n)
                                    for (let e of n.slice()) try {
                                        e(t)
                                    } catch {}
                            },
                            t = e => {
                                if (a()) try {
                                    let t = globalThis;
                                    t.__wsEv = t.__wsEv || [], e && void 0 === e.at && (e.at = Date.now()), t.__wsEv.push(e), t.__wsEv.length > 200 && t.__wsEv.shift()
                                } catch {}
                            };
                        this._inner.addEventListener("open", (() => {
                            this.readyState = 1, t({
                                t: "open"
                            }), e("open")
                        })), this._inner.addEventListener("message", (s => {
                            try {
                                globalThis.__cheatsLastFrame = performance.now()
                            } catch {}
                            let n = s && void 0 !== s.data ? s.data : s;
                            if (a()) {
                                let e = -1;
                                try {
                                    e = n && void 0 !== n.byteLength ? n.byteLength : String(n).length
                                } catch {}
                                let s = "",
                                    a = null;
                                try {
                                    a = n instanceof ArrayBuffer ? new Uint8Array(n) : n && n.buffer ? new Uint8Array(n.buffer, n.byteOffset || 0, n.byteLength || 0) : null, a && (s = [...a.slice(0, 32)].map((e => e.toString(16).padStart(2, "0"))).join(" "))
                                } catch {}
                                if (t({
                                        t: "msg",
                                        n: e,
                                        hex: s
                                    }), a && e > 400) try {
                                    let e = "";
                                    for (let t = 0; t < a.length; t++) e += a[t] >= 32 && a[t] < 127 ? String.fromCharCode(a[t]) : ".";
                                    globalThis.__wsBig = globalThis.__wsBig || [], globalThis.__wsBig.push(e.slice(0, 4e3)), globalThis.__wsBig.length > 3 && globalThis.__wsBig.shift()
                                } catch {}
                            }
                            e("message", n)
                        })), this._inner.addEventListener("close", (s => {
                            this.readyState = 3, t({
                                t: "close",
                                code: s && s.code || 1006
                            }), e("close", s && s.code || 1006)
                        })), this._inner.addEventListener("error", (s => {
                            let n = "";
                            try {
                                n = String(s && (s.message || s.error || s.type) || s || "").slice(0, 120)
                            } catch {}
                            t({
                                t: "error",
                                m: n
                            }), e("error", s)
                        }))
                    }
                    get onopen() {
                        return this._props && this._props.open || null
                    }
                    set onopen(e) {
                        this._props = this._props || {}, this._props.open = e
                    }
                    get onmessage() {
                        return this._props && this._props.message || null
                    }
                    set onmessage(e) {
                        this._props = this._props || {}, this._props.message = e
                    }
                    get onclose() {
                        return this._props && this._props.close || null
                    }
                    set onclose(e) {
                        this._props = this._props || {}, this._props.close = e
                    }
                    get onerror() {
                        return this._props && this._props.error || null
                    }
                    set onerror(e) {
                        this._props = this._props || {}, this._props.error = e
                    }
                    on(e, t) {
                        let s = this._handlers.get(e) || [];
                        return s.push(t), this._handlers.set(e, s), this
                    }
                    once(e, t) {
                        let s = n => {
                            this.removeListener(e, s), t(n)
                        };
                        return this.on(e, s)
                    }
                    removeListener(e, t) {
                        let s = this._handlers.get(e);
                        if (!s) return this;
                        let n = s.indexOf(t);
                        return n >= 0 && s.splice(n, 1), this
                    }
                    addEventListener(e, t) {
                        return this.on(e, (s => t({
                            data: s,
                            type: e
                        })))
                    }
                    removeEventListener(e, t) {
                        return this.removeListener(e, t)
                    }
                    send(e, t) {
                        try {
                            if (this._inner.send(e), a()) try {
                                let t = globalThis;
                                t.__wsEv = t.__wsEv || [];
                                let s = "string" == typeof e ? "str" : e && e.constructor ? e.constructor.name : typeof e,
                                    n = "";
                                try {
                                    let t = "string" == typeof e ? (new TextEncoder).encode(e) : e instanceof ArrayBuffer ? new Uint8Array(e) : e && e.buffer ? new Uint8Array(e.buffer, e.byteOffset || 0, e.byteLength || 0) : null;
                                    t && (n = [...t.slice(0, 8)].map((e => e.toString(16).padStart(2, "0"))).join(" "))
                                } catch {}
                                t.__wsEv.push({
                                    t: "send",
                                    n: e && void 0 !== e.byteLength ? e.byteLength : String(e).length,
                                    kind: s,
                                    bytes: n
                                })
                            } catch {}
                            t && setTimeout((() => t()), 0)
                        } catch (e) {
                            try {
                                (globalThis.__wsEv = globalThis.__wsEv || []).push({
                                    t: "sendfail",
                                    m: String(e && e.message || e).slice(0, 80)
                                })
                            } catch {}
                            if (!t) throw e;
                            setTimeout((() => t(e)), 0)
                        }
                    }
                    close() {
                        this.readyState = 2;
                        try {
                            this._inner.close()
                        } catch {}
                    }
                    terminate() {
                        this.close()
                    }
                };
                o.CONNECTING = 0, o.OPEN = 1, o.CLOSING = 2, o.CLOSED = 3, t.exports = o, t.exports.WebSocket = o, t.exports.default = o
            }
        }),
        W = i({
            "src/shims/events.cjs"(e, t) {
                var s = class {
                    constructor() {
                        this._events = new Map
                    }
                    on(e, t) {
                        let s = this._events.get(e) || [];
                        return s.push(t), this._events.set(e, s), this
                    }
                    addListener(e, t) {
                        return this.on(e, t)
                    }
                    once(e, t) {
                        let s = (...n) => {
                            this.removeListener(e, s), t.apply(this, n)
                        };
                        return s._orig = t, this.on(e, s)
                    }
                    removeListener(e, t) {
                        let s = this._events.get(e);
                        if (!s) return this;
                        for (let e = s.length - 1; e >= 0; e--)(s[e] === t || s[e]._orig === t) && s.splice(e, 1);
                        return this
                    }
                    off(e, t) {
                        return this.removeListener(e, t)
                    }
                    removeAllListeners(e) {
                        return void 0 === e ? this._events.clear() : this._events.delete(e), this
                    }
                    listeners(e) {
                        return (this._events.get(e) || []).slice()
                    }
                    emit(e, ...t) {
                        let s = this._events.get(e);
                        if (!s || !s.length) return !1;
                        for (let n of s.slice()) try {
                            n.apply(this, t)
                        } catch (t) {
                            console.error("[cheats] listener error for " + e + ":", t)
                        }
                        return !0
                    }
                };
                t.exports = s, t.exports.EventEmitter = s, t.exports.default = s
            }
        }),
        K = i({
            "src/shims/got.cjs"(e, t) {
                var {
                    req: s
                } = (N(), h(d));

                function n(e) {
                    let t = {};
                    for (let s of e || []) {
                        if (!s) continue;
                        let e = String(s[0]).toLowerCase();
                        void 0 === t[e] && (t[e] = String(s[1]))
                    }
                    return t
                }

                function a(e) {
                    let t = function(e) {
                            return "string" == typeof e ? e : (e.protocol || "https:") + "//" + (e.host || e.hostname || "kahoot.it") + (e.path || e.pathname || "/")
                        }(e = e || {}),
                        a = (e.method || "GET").toUpperCase(),
                        r = e.headers || {},
                        o = null == e.body ? null : e.body,
                        i = null,
                        u = async () => {
                            if (i) return i;
                            let e = await s(t, {
                                    method: a,
                                    body: o,
                                    headers: r
                                }),
                                u = e && "string" == typeof e.body ? e.body : "";
                            if (i = {
                                    statusCode: e ? e.status : 0,
                                    headers: n(e && e.headers),
                                    body: u
                                }, i.statusCode >= 400) {
                                let e = new Error("got " + i.statusCode + " for " + t);
                                throw e.statusCode = i.statusCode, e.response = i, e
                            }
                            return i
                        }, l = {
                            json: async () => JSON.parse((await u()).body),
                            text: async () => (await u()).body,
                            on: () => l,
                            catch: e => u().catch(e),
                            then: (e, t) => u().then(e, t)
                        };
                    return l
                }
                t.exports = a, t.exports.got = a, t.exports.default = a
            }
        }),
        V = i({
            "src/shims/ua.cjs"(e, t) {
                t.exports = {
                    getRandom: () => "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
                }, t.exports.default = t.exports
            }
        }),
        X = i({
            "vendor/kahoot/src/util/sleep.js"(e, t) {
                t.exports = function(e) {
                    return new Promise((t => {
                        setTimeout(t, 1e3 * e)
                    }))
                }
            }
        }),
        $ = i({
            "vendor/kahoot/src/util/token.js"(e, t) {
                var s = K(),
                    n = V(),
                    a = X();
                t.exports = class {
                    static async requestChallenge(e, t) {
                        let r = 0;
                        return await async function o() {
                            let i = {
                                headers: {
                                    "User-Agent": n.getRandom(),
                                    Origin: "kahoot.it",
                                    Referer: "https://kahoot.it/",
                                    "Accept-Language": "en-US,en;q=0.8",
                                    Accept: "*/*"
                                },
                                host: "kahoot.it",
                                protocol: "https:",
                                path: "/rest/challenges/pin/".concat(e)
                            };
                            i = t.defaults.proxy(i) || i;
                            let u = s(i);
                            t.emit("_Request", u);
                            try {
                                let e = await u.json(),
                                    t = {
                                        data: Object.assign({
                                            isChallenge: !0,
                                            twoFactorAuth: !1,
                                            kahootData: e.kahoot,
                                            rawChallengeData: e.challenge
                                        }, e.challenge.game_options)
                                    };
                                return Object.defineProperty(t, "pinResponse", {
                                    value: e,
                                    configurable: !0
                                }), t
                            } catch (e) {
                                if (r < 2) return r++, await a(2), await o();
                                throw {
                                    description: "Failed to get challenge data",
                                    error: e
                                }
                            }
                        }()
                    }
                    static async requestToken(e, t) {
                        let r = 0;
                        return await async function o() {
                            let i = {
                                headers: {
                                    "User-Agent": n.getRandom(),
                                    Origin: "kahoot.it",
                                    Referer: "https://kahoot.it/",
                                    "Accept-Language": "en-US,en;q=0.8",
                                    Accept: "*/*"
                                },
                                host: "kahoot.it",
                                path: "/reserve/session/".concat(e, "/?").concat(Date.now()),
                                protocol: "https:"
                            };
                            i = t.defaults.proxy(i) || i;
                            let u = s(i);
                            t.emit("_Request", u);
                            try {
                                let {
                                    headers: e,
                                    body: t
                                } = await u, s = JSON.parse(t);
                                if (!e["x-kahoot-session-token"]) throw {
                                    description: "Missing header token (pin doesn't exist)"
                                };
                                return {
                                    token: Buffer.from(e["x-kahoot-session-token"], "base64").toString("utf8"),
                                    data: s
                                }
                            } catch (e) {
                                if (r++, r < 3) return await a(2), await o();
                                throw e.description ? e : {
                                    description: "Request failed or timed out.",
                                    error: e
                                }
                            }
                        }()
                    }
                    static solveChallenge(e) {
                        let t = "";
                        return e = (e = (e = (e = (e = (e = (e = (e = (e = (e = e.replace(/(\u0009|\u2003)/gm, "")).replace(/this /gm, "this")).replace(/ *\. */gm, ".")).replace(/ *\( */gm, "(")).replace(/ *\) */gm, ")")).replace("console.", "")).replace("this.angular.isObject(offset)", "true")).replace("this.angular.isString(offset)", "true")).replace("this.angular.isDate(offset)", "true")).replace("this.angular.isArray(offset)", "true"), t = Function("var _ = {\n        replace: function() {\n          var args = arguments;\n          var str = arguments[0];\n          return str.replace(args[1], args[2]);\n        }\n      };\n      var log = function(){};return " + e)().toString(), t
                    }
                    static concatTokens(e, t) {
                        for (var s = "", n = 0; n < e.length; n++) {
                            let a = e.charCodeAt(n) ^ t.charCodeAt(n % t.length);
                            s += String.fromCharCode(a)
                        }
                        return s
                    }
                    static resolve(e, t) {
                        return isNaN(e) ? new Promise(((e, t) => {
                            t({
                                description: "Invalid/Missing PIN"
                            })
                        })) : "0" === e[0] ? this.requestChallenge(e, t) : this.requestToken(e, t).then((e => {
                            let t = this.solveChallenge(e.data.challenge);
                            return {
                                token: this.concatTokens(e.token, t),
                                data: e.data
                            }
                        }))
                    }
                }
            }
        }),
        Z = i({
            "vendor/kahoot/src/modules/extraData.js"(e, t) {
                t.exports = function() {
                    let e = this;
                    this.data.totalScore = 0, this.data.streak = 0, this.data.rank = 1, this.on("GameReset", (() => {
                        this.data.totalScore = 0, this.data.rank = 0, this.data.streak = 0, delete this.quiz
                    })), this.on("QuestionStart", (t => {
                        Object.assign(t, {
                            get answer() {
                                return e.answer
                            },
                            get type() {
                                return t.type
                            },
                            get index() {
                                return t.questionIndex
                            }
                        });
                        try {
                            Object.assign(e.quiz.currentQuestion, t)
                        } catch {}
                    })), this.on("QuizStart", (t => {
                        Object.assign(t, {
                            get questionCount() {
                                return t.gameBlockCount
                            }
                        });
                        try {
                            Object.assign(e.quiz, t)
                        } catch {}
                    })), this.on("QuestionReady", (t => {
                        Object.assign(t, {
                            get type() {
                                return t.gameBlockType
                            },
                            get index() {
                                return t.questionIndex
                            }
                        });
                        try {
                            Object.assign(e.quiz.currentQuestion, t)
                        } catch {}
                    })), this.on("QuestionEnd", (e => {
                        !1 !== e.hasAnswer && (this.data.totalScore = e.totalScore, this.data.streak = e.pointsData.answerStreakPoints.streakLevel, this.data.rank = e.rank)
                    }))
                }
            }
        }),
        Y = i({
            "vendor/kahoot/src/assets/LiveBaseMessage.js"(e, t) {
                t.exports = class {
                    constructor(e, t, s) {
                        this.channel = t, this.clientId = e.clientId, s && (this.data = s), this.ext = {}
                    }
                }
            }
        }),
        ee = i({
            "vendor/kahoot/src/assets/LiveFeedbackPacket.js"(e, t) {
                var s = Y();
                t.exports = class extends s {
                    constructor(e, t, s, n, a) {
                        super(e, "/service/controller", {
                            id: 11,
                            type: "message",
                            gameid: e.gameid,
                            host: "kahoot.it",
                            content: JSON.stringify({
                                totalScore: e.data && e.data.totalScore || 0,
                                fun: t,
                                learning: s,
                                recommend: n,
                                overall: a,
                                nickname: e.name
                            })
                        })
                    }
                }
            }
        }),
        te = i({
            "vendor/kahoot/src/modules/feedback.js"(e, t) {
                var s = X(),
                    n = ee();
                t.exports = function() {
                    this.handlers.feedback = e => {
                        "/service/player" === e.channel && e.data && 12 === e.data.id && (this.feedbackTime = Date.now(), this._emit("Feedback", JSON.parse(e.data.content)))
                    }, this.sendFeedback = async (e, t, a, r) => {
                        if ("0" === this.gameid[0]) throw "Cannot send feedback in Challenges";
                        let o = Date.now() - this.feedbackTime;
                        return o < 500 && await s((500 - o) / 1e3), new Promise(((s, o) => {
                            this._send(new n(this, e, t, a, r), (e => {
                                e && e.successful ? s(e) : o(e)
                            }))
                        }))
                    }
                }
            }
        }),
        se = i({
            "vendor/kahoot/src/modules/gameReset.js"(e, t) {
                t.exports = function() {
                    this.handlers.gameReset = e => {
                        "/service/player" === e.channel && e.data && 5 === e.data.id && this._emit("GameReset")
                    }
                }
            }
        }),
        ne = i({
            "vendor/kahoot/src/modules/quizStart.js"(e, t) {
                t.exports = function() {
                    this.handlers.quizStart = e => {
                        "/service/player" === e.channel && e.data && 9 === e.data.id && this._emit("QuizStart", JSON.parse(e.data.content))
                    }
                }
            }
        }),
        ae = i({
            "vendor/kahoot/src/modules/quizEnd.js"(e, t) {
                t.exports = function() {
                    this.handlers.quizEnd = e => {
                        "/service/player" === e.channel && e.data && 3 === e.data.id && this._emit("QuizEnd", JSON.parse(e.data.content))
                    }
                }
            }
        }),
        re = i({
            "vendor/kahoot/src/modules/podium.js"(e, t) {
                t.exports = function() {
                    this.handlers.podium = e => {
                        "/service/player" === e.channel && e.data && 13 === e.data.id && this._emit("Podium", JSON.parse(e.data.content))
                    }
                }
            }
        }),
        oe = i({
            "vendor/kahoot/src/modules/timeOver.js"(e, t) {
                t.exports = function() {
                    this.handlers.timeOver = e => {
                        "/service/player" === e.channel && e.data && 4 === e.data.id && this._emit("TimeOver", JSON.parse(e.data.content))
                    }
                }
            }
        }),
        ie = i({
            "vendor/kahoot/src/assets/LiveReconnectPacket.js"(e, t) {
                var s = Y();
                t.exports = class extends s {
                    constructor(e, t, s) {
                        super(e, "/service/controller", {
                            gameid: t + "",
                            host: "kahoot.it",
                            content: JSON.stringify({
                                device: {
                                    userAgent: e.userAgent,
                                    screen: {
                                        width: 1980,
                                        height: 1080
                                    }
                                }
                            }),
                            cid: s + "",
                            type: "relogin"
                        })
                    }
                }
            }
        }),
        ue = i({
            "vendor/kahoot/src/modules/reconnect.js"(e, t) {
                var s = X(),
                    n = ie();
                t.exports = function() {
                    this.reconnect = async (e, t) => {
                        if (this.socket && 1 === this.socket.readyState) throw "Already connected! If there is an issue, close the connection!";
                        if (e = e || this.gameid, t = t || this.cid, "0" === e[0]) throw "Cannot reconnect to a Challenge.";
                        let a = await this._createHandshake();
                        return this.settings = a, await s(.5), await this._send(new n(this, e, t)), new Promise(((e, s) => {
                            this.handlers.recovery && (this.reconnectRecovery = !0), this.handlers.ReconnectFinish = async n => {
                                "/service/controller" === n.channel && n.data && "loginResponse" === n.data.type && (n.data.error ? (s(n.data), this.disconnectReason = n.description, this.leave(!0)) : (this.cid = n.data.cid || t, this.emit("Joined", a), this.connected = !0, e(a)), delete this.handlers.ReconnectFinish)
                            }
                        }))
                    }
                }
            }
        }),
        le = i({
            "vendor/kahoot/src/modules/questionReady.js"(e, t) {
                t.exports = function() {
                    this.handlers.QuestionReady = e => {
                        "/service/player" === e.channel && e.data && 1 === e.data.id && this._emit("QuestionReady", JSON.parse(e.data.content))
                    }
                }
            }
        }),
        ce = i({
            "vendor/kahoot/src/modules/questionStart.js"(e, t) {
                t.exports = function() {
                    this.handlers.questionStart = e => {
                        "/service/player" === e.channel && e.data && 2 === e.data.id && (this.questionStartTime = Date.now(), this._emit("QuestionStart", JSON.parse(e.data.content)))
                    }
                }
            }
        }),
        he = i({
            "vendor/kahoot/src/modules/questionEnd.js"(e, t) {
                t.exports = function() {
                    this.handlers.questionEnd = e => {
                        "/service/player" === e.channel && e.data && 8 === e.data.id && this._emit("QuestionEnd", JSON.parse(e.data.content))
                    }
                }
            }
        }),
        De = i({
            "vendor/kahoot/src/modules/nameAccept.js"(e, t) {
                t.exports = function() {
                    this.handlers.nameAccept = e => {
                        if ("/service/player" === e.channel && e.data && 14 === e.data.id) {
                            let t = JSON.parse(e.data.content);
                            this.name = t.playerName, this.emit("NameAccept", t), delete this.handlers.nameAccept
                        }
                    }
                }
            }
        }),
        de = i({
            "vendor/kahoot/src/modules/teamAccept.js"(e, t) {
                t.exports = function() {
                    this.handlers.teamAccept = e => {
                        if ("/service/player" === e.channel && e.data && 19 === e.data.id) {
                            let t = JSON.parse(e.data.content);
                            this.emit("TeamAccept", t), delete this.handlers.teamAccept, this.handlers.recovery && this.handlers.recovery({
                                channel: "/service/player",
                                data: {
                                    id: 17,
                                    content: JSON.stringify(t.recoveryData)
                                }
                            })
                        }
                    }
                }
            }
        }),
        pe = i({
            "vendor/kahoot/src/modules/teamTalk.js"(e, t) {
                t.exports = function() {
                    this.handlers.teamTalk = e => {
                        "/service/player" === e.channel && e.data && 20 === e.data.id && this._emit("TeamTalk", JSON.parse(e.data.content))
                    }
                }
            }
        }),
        me = i({
            "vendor/kahoot/src/assets/LiveRequestData.js"(e, t) {
                var s = Y();
                t.exports = class extends s {
                    constructor(e) {
                        super(e, "/service/controller", {
                            id: 16,
                            type: "message",
                            gameid: e.gameid,
                            host: "kahoot.it",
                            content: JSON.stringify({
                                usingNamerator: !1
                            })
                        })
                    }
                }
            }
        }),
        fe = i({
            "vendor/kahoot/src/modules/backup.js"(e, t) {
                var s = me(),
                    n = X();
                t.exports = function() {
                    this.requestRecoveryData = async () => (await n(.5), new Promise((e => {
                        this._send(new s(this), (t => {
                            e()
                        }))
                    }))), this.handlers.recovery = e => {
                        if ("/service/player" === e.channel && e.data && 17 === e.data.id) {
                            let t = JSON.parse(e.data.content);
                            this.emit("RecoveryData", t), this.quiz || (this.quiz = {
                                get questionCount() {
                                    return this.quizQuestionAnswers && this.quizQuestionAnswers.length || 10
                                }
                            });
                            let s = t.data;
                            switch (t.state) {
                                case 0:
                                    break;
                                case 1:
                                    this._emit("QuizStart", s);
                                    break;
                                case 2:
                                    this._emit("QuestionReady", s.getReady);
                                    break;
                                case 3:
                                    this._emit("QuestionStart", s);
                                    break;
                                case 4:
                                case 5:
                                    this._emit("TimeUp", s), s.revealAnswer && this._emit("QuestionEnd", s.revealAnswer);
                                    break;
                                case 6:
                                    this._emit("QuizEnd", s);
                                    break;
                                case 7:
                                    this._emit("Feedback")
                            }
                        }
                    }, this.defaults.reconnect && this.on("Joined", (() => {
                        this.reconnectRecovery && this.requestRecoveryData()
                    }))
                }
            }
        }),
        ge = i({
            "vendor/kahoot/src/assets/LiveQuestionAnswer.js"(e, t) {
                var s = Y();
                t.exports = class extends s {
                    constructor(e, t) {
                        let s = e.quiz && e.quiz.currentQuestion || {},
                            n = s.gameBlockType || "quiz",
                            a = null;
                        switch (n) {
                            case "multiple_select_quiz":
                            case "multiple_select_poll":
                            case "jumble":
                                (typeof t.length > "u" || typeof t.push > "u") && (t = isNaN(t) ? [0, 1, 2, 3] : [+t], "jumble" === n && 4 !== t.length && (t = [0, 1, 2, 3]));
                                break;
                            case "word_cloud":
                            case "open_ended":
                            case "brainstorming":
                                a = t + "";
                                break;
                            default:
                                isNaN(t) && (t = 0), t = Number(t)
                        }
                        let r = {
                            gameid: e.gameid,
                            host: "kahoot.it",
                            id: 45,
                            type: "message"
                        };
                        r.content = a ? JSON.stringify({
                            text: a,
                            questionIndex: s.questionIndex || 0,
                            meta: {
                                lag: e._timesync.l || 30
                            },
                            type: n
                        }) : JSON.stringify({
                            choice: t,
                            questionIndex: s.questionIndex || 0,
                            meta: {
                                lag: e._timesync.l || 30
                            },
                            type: n
                        }), super(e, "/service/controller", r)
                    }
                }
            }
        }),
        ye = i({
            "vendor/kahoot/src/modules/answer.js"(e, t) {
                var s = ge(),
                    n = X();
                t.exports = function() {
                    this.answer = async e => {
                        let t = Date.now() - this.questionStartTime;
                        return isNaN(t) && (t = 0), t < 250 && await n((250 - t) / 1e3), new Promise(((t, n) => {
                            this._send(new s(this, e), (e => {
                                e && e.successful ? t(e) : n(e)
                            }))
                        }))
                    }
                }
            }
        }),
        we = i({
            "vendor/kahoot/src/assets/LiveTimesyncData.js"(e, t) {
                t.exports = class {
                    constructor(e, t, s) {
                        "1" === e ? this.timesync = {
                            l: t,
                            o: s,
                            tc: Date.now()
                        } : (this.ack = !0, this.timesync = {
                            l: 0,
                            o: 0,
                            tc: Date.now()
                        })
                    }
                }
            }
        }),
        Ce = i({
            "vendor/kahoot/src/assets/LiveClientHandshake.js"(e, t) {
                var s = we();
                t.exports = class {
                    constructor(e, t, n) {
                        switch (e + "") {
                            case "2":
                                this.channel = "/meta/connect", this.connectionType = "websocket", this.ext = {
                                    ack: "number" == typeof n._connectCount ? n._connectCount : 0,
                                    timesync: n._timesync
                                }, this.clientId = n.clientId;
                                break;
                            case "1":
                                this.advice = {
                                    timeout: 0
                                }, this.channel = "/meta/connect", this.connectionType = "websocket", this.ext = new s(e, t.l, t.o), this.clientId = n.clientId;
                                break;
                            default:
                                this.advice = {
                                    interval: 0,
                                    timeout: 6e4
                                }, this.minimumVersion = "1.0", this.version = "1.0", this.supportedConnectionTypes = ["websocket", "long-polling", "callback-polling"], this.channel = "/meta/handshake", this.ext = new s(e)
                        }
                    }
                }
            }
        }),
        ve = i({
            "vendor/kahoot/src/assets/LiveJoinPacket.js"(e, t) {
                var s = Y();
                t.exports = class extends s {
                    constructor(e, t) {
                        super(e, "/service/controller", {
                            gameid: e.gameid,
                            host: "kahoot.it",
                            name: t || ["Johan Brand", "Morten Versvik", "Jamie Brooker"][Math.floor(3 * Math.random())],
                            type: "login",
                            content: JSON.stringify({})
                        })
                    }
                }
            }
        }),
        ke = i({
            "vendor/kahoot/src/assets/LiveJoinTeamPacket.js"(e, t) {
                var s = Y();
                t.exports = class extends s {
                    constructor(e, t) {
                        super(e, "/service/controller", {
                            gameid: e.gameid,
                            host: "kahoot.it",
                            content: JSON.stringify(t),
                            id: 18,
                            type: "message"
                        })
                    }
                }
            }
        }),
        Fe = i({
            "vendor/kahoot/src/assets/LiveTwoStepAnswer.js"(e, t) {
                var s = Y();
                t.exports = class extends s {
                    constructor(e, t) {
                        super(e, "/service/controller", {
                            id: 50,
                            type: "message",
                            gameid: e.gameid,
                            host: "kahoot.it",
                            content: JSON.stringify({
                                sequence: t.join("")
                            })
                        })
                    }
                }
            }
        }),
        be = i({
            "vendor/kahoot/src/assets/LiveLeavePacket.js"(e, t) {
                var s = Y();
                t.exports = class extends s {
                    constructor(e) {
                        super(e, "/meta/disconnect"), Object.assign(this.ext, {
                            timesync: Date.now()
                        })
                    }
                }
            }
        }),
        Ee = i({
            "vendor/kahoot/src/assets/LiveNameratorPacket.js"(e, t) {
                var s = Y();
                t.exports = class extends s {
                    constructor(e, t) {
                        super(e, "/service/controller", {
                            id: 16,
                            type: "message",
                            gameid: e.gameid,
                            host: "kahoot.it",
                            content: JSON.stringify({
                                usingNamerator: !!t
                            })
                        })
                    }
                }
            }
        }),
        Se = i({
            "vendor/kahoot/src/assets/LivePong.js"(e, t) {
                var s = Y();
                t.exports = class extends s {
                    constructor(e) {
                        super(e, "/service/controller", {
                            id: 136,
                            type: "message",
                            gameid: e.gameid,
                            host: "kahoot.it",
                            content: JSON.stringify(null)
                        })
                    }
                }
            }
        }),
        Ae = i({
            "vendor/kahoot/src/modules/main.js"(e, t) {
                var s = Ce(),
                    n = ve(),
                    a = ke(),
                    r = Fe(),
                    o = be(),
                    i = Ee(),
                    u = me(),
                    l = ge(),
                    c = Se();
                t.exports = function() {
                    this.classes.LiveTwoStepAnswer = r, this.classes.LiveJoinPacket = n, this.classes.LiveClientHandshake = s, this.classes.LiveJoinTeamPacket = a, this.classes.LiveLeavePacket = o, this.classes.LiveNameratorPacket = i, this.classes.LiveRequestData = u, this.classes.LiveQuestionAnswer = l, this.classes.LivePong = c, this.handlers.HandshakeChecker = e => {
                        if ("/meta/handshake" === e.channel)
                            if (e.clientId) {
                                this.clientId = e.clientId;
                                let t = e.ext.timesync,
                                    n = Math.round((Date.now() - t.tc - t.p) / 2),
                                    a = t.ts - t.tc - n;
                                this._timesync = {
                                    l: n,
                                    o: a,
                                    get tc() {
                                        return Date.now()
                                    }
                                }, this._send(new s(1, this._timesync, this)), delete this.handlers.HandshakeChecker
                            } else this.emit("HandshakeFailed", e), this.socket.close()
                    }, this.handlers.PingPong = e => {
                        if ("/service/player" === e.channel && e.data && 135 === e.data.id) try {
                            this._send(new c(this))
                        } catch {}
                    }, this.handlers.PingChecker = e => {
                        if ("/meta/connect" === e.channel && e.ext) {
                            if (e.advice && "retry" === e.advice.reconnect && this.emit("HandshakeComplete"), !this._subscribed) {
                                this._subscribed = !0;
                                for (let e of ["/service/player", "/service/status", "/service/controller"]) this._send({
                                    channel: "/meta/subscribe",
                                    subscription: e,
                                    clientId: this.clientId
                                })
                            }
                            this._send(new s(2, e, this)), this._connectCount = (this._connectCount || 0) + 1
                        }
                    }, this.handlers.timetrack = e => {
                        this.waiting && this.waiting[e.id] && (this.waiting[e.id](e), delete this.waiting[e.id])
                    }, this.handlers.TwoFactor = e => {
                        !this.settings || this.settings.twoFactorAuth ? "/service/player" === e.channel && e.data && (53 === e.data.id ? (this.twoFactorResetTime = Date.now(), this.emit("TwoFactorReset")) : 51 === e.data.id ? this.emit("TwoFactorWrong") : 52 === e.data.id && (this.connected = !0, this.emit("TwoFactorCorrect"), this.lastEvent && this.emit.apply(this, this.lastEvent), delete this.lastEvent, delete this.twoFactorResetTime, delete this.handlers.TwoFactor)) : delete this.handlers.TwoFactor
                    }, this.handlers.Disconnect = e => {
                        "/service/player" === e.channel && e.data && 10 === e.data.id && (JSON.parse(e.data.content).kickCode ? this.disconnectReason = "Kicked" : this.disconnectReason = "Session Ended", this.leave(!0))
                    }
                }
            }
        }),
        Be = i({
            "src/shims/url.cjs"(e, t) {
                t.exports = {
                    URL: globalThis.URL,
                    URLSearchParams: globalThis.URLSearchParams
                }, t.exports.default = t.exports
            }
        }),
        xe = i({
            "vendor/kahoot/src/util/emoji.js"(e, t) {
                t.exports = /\uD83C\uDFF4\uDB40\uDC67\uDB40\uDC62(?:\uDB40\uDC77\uDB40\uDC6C\uDB40\uDC73|\uDB40\uDC73\uDB40\uDC63\uDB40\uDC74|\uDB40\uDC65\uDB40\uDC6E\uDB40\uDC67)\uDB40\uDC7F|\uD83D\uDC69\u200D\uD83D\uDC69\u200D(?:\uD83D\uDC66\u200D\uD83D\uDC66|\uD83D\uDC67\u200D(?:\uD83D[\uDC66\uDC67]))|\uD83D\uDC68(?:\uD83C\uDFFF\u200D(?:\uD83E\uDD1D\u200D\uD83D\uDC68(?:\uD83C[\uDFFB-\uDFFE])|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uD83E[\uDDAF-\uDDB3\uDDBC\uDDBD])|\uD83C\uDFFE\u200D(?:\uD83E\uDD1D\u200D\uD83D\uDC68(?:\uD83C[\uDFFB-\uDFFD\uDFFF])|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uD83E[\uDDAF-\uDDB3\uDDBC\uDDBD])|\uD83C\uDFFD\u200D(?:\uD83E\uDD1D\u200D\uD83D\uDC68(?:\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF])|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uD83E[\uDDAF-\uDDB3\uDDBC\uDDBD])|\uD83C\uDFFC\u200D(?:\uD83E\uDD1D\u200D\uD83D\uDC68(?:\uD83C[\uDFFB\uDFFD-\uDFFF])|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uD83E[\uDDAF-\uDDB3\uDDBC\uDDBD])|\uD83C\uDFFB\u200D(?:\uD83E\uDD1D\u200D\uD83D\uDC68(?:\uD83C[\uDFFC-\uDFFF])|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uD83E[\uDDAF-\uDDB3\uDDBC\uDDBD])|\u200D(?:\u2764\uFE0F\u200D(?:\uD83D\uDC8B\u200D)?\uD83D\uDC68|(?:\uD83D[\uDC68\uDC69])\u200D(?:\uD83D\uDC66\u200D\uD83D\uDC66|\uD83D\uDC67\u200D(?:\uD83D[\uDC66\uDC67]))|\uD83D\uDC66\u200D\uD83D\uDC66|\uD83D\uDC67\u200D(?:\uD83D[\uDC66\uDC67])|(?:\uD83D[\uDC68\uDC69])\u200D(?:\uD83D[\uDC66\uDC67])|[\u2695\u2696\u2708]\uFE0F|\uD83D[\uDC66\uDC67]|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uD83E[\uDDAF-\uDDB3\uDDBC\uDDBD])|(?:\uD83C\uDFFF\u200D[\u2695\u2696\u2708]|\uD83C\uDFFE\u200D[\u2695\u2696\u2708]|\uD83C\uDFFD\u200D[\u2695\u2696\u2708]|\uD83C\uDFFC\u200D[\u2695\u2696\u2708]|\uD83C\uDFFB\u200D[\u2695\u2696\u2708])\uFE0F|\uD83C[\uDFFB-\uDFFF])|\uD83E\uDDD1(?:(?:\uD83C[\uDFFB-\uDFFF])\u200D(?:\uD83E\uDD1D\u200D\uD83E\uDDD1(?:\uD83C[\uDFFB-\uDFFF])|\uD83C[\uDF3E\uDF73\uDF7C\uDF84\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uD83E[\uDDAF-\uDDB3\uDDBC\uDDBD])|\u200D(?:\uD83E\uDD1D\u200D\uD83E\uDDD1|\uD83C[\uDF3E\uDF73\uDF7C\uDF84\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uD83E[\uDDAF-\uDDB3\uDDBC\uDDBD]))|\uD83D\uDC69(?:\u200D(?:\u2764\uFE0F\u200D(?:\uD83D\uDC8B\u200D(?:\uD83D[\uDC68\uDC69])|\uD83D[\uDC68\uDC69])|\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uD83E[\uDDAF-\uDDB3\uDDBC\uDDBD])|\uD83C\uDFFF\u200D(?:\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uD83E[\uDDAF-\uDDB3\uDDBC\uDDBD])|\uD83C\uDFFE\u200D(?:\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uD83E[\uDDAF-\uDDB3\uDDBC\uDDBD])|\uD83C\uDFFD\u200D(?:\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uD83E[\uDDAF-\uDDB3\uDDBC\uDDBD])|\uD83C\uDFFC\u200D(?:\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uD83E[\uDDAF-\uDDB3\uDDBC\uDDBD])|\uD83C\uDFFB\u200D(?:\uD83C[\uDF3E\uDF73\uDF7C\uDF93\uDFA4\uDFA8\uDFEB\uDFED]|\uD83D[\uDCBB\uDCBC\uDD27\uDD2C\uDE80\uDE92]|\uD83E[\uDDAF-\uDDB3\uDDBC\uDDBD]))|\uD83D\uDC69\uD83C\uDFFF\u200D\uD83E\uDD1D\u200D(?:\uD83D[\uDC68\uDC69])(?:\uD83C[\uDFFB-\uDFFE])|\uD83D\uDC69\uD83C\uDFFE\u200D\uD83E\uDD1D\u200D(?:\uD83D[\uDC68\uDC69])(?:\uD83C[\uDFFB-\uDFFD\uDFFF])|\uD83D\uDC69\uD83C\uDFFD\u200D\uD83E\uDD1D\u200D(?:\uD83D[\uDC68\uDC69])(?:\uD83C[\uDFFB\uDFFC\uDFFE\uDFFF])|\uD83D\uDC69\uD83C\uDFFC\u200D\uD83E\uDD1D\u200D(?:\uD83D[\uDC68\uDC69])(?:\uD83C[\uDFFB\uDFFD-\uDFFF])|\uD83D\uDC69\uD83C\uDFFB\u200D\uD83E\uDD1D\u200D(?:\uD83D[\uDC68\uDC69])(?:\uD83C[\uDFFC-\uDFFF])|\uD83D\uDC69\u200D\uD83D\uDC66\u200D\uD83D\uDC66|\uD83D\uDC69\u200D\uD83D\uDC69\u200D(?:\uD83D[\uDC66\uDC67])|(?:\uD83D\uDC41\uFE0F\u200D\uD83D\uDDE8|\uD83D\uDC69(?:\uD83C\uDFFF\u200D[\u2695\u2696\u2708]|\uD83C\uDFFE\u200D[\u2695\u2696\u2708]|\uD83C\uDFFD\u200D[\u2695\u2696\u2708]|\uD83C\uDFFC\u200D[\u2695\u2696\u2708]|\uD83C\uDFFB\u200D[\u2695\u2696\u2708]|\u200D[\u2695\u2696\u2708])|\uD83C\uDFF3\uFE0F\u200D\u26A7|\uD83E\uDDD1(?:(?:\uD83C[\uDFFB-\uDFFF])\u200D[\u2695\u2696\u2708]|\u200D[\u2695\u2696\u2708])|\uD83D\uDC3B\u200D\u2744|(?:\uD83C[\uDFC3\uDFC4\uDFCA]|\uD83D[\uDC6E\uDC70\uDC71\uDC73\uDC77\uDC81\uDC82\uDC86\uDC87\uDE45-\uDE47\uDE4B\uDE4D\uDE4E\uDEA3\uDEB4-\uDEB6]|\uD83E[\uDD26\uDD35\uDD37-\uDD39\uDD3D\uDD3E\uDDB8\uDDB9\uDDCD-\uDDCF\uDDD6-\uDDDD])(?:\uD83C[\uDFFB-\uDFFF])\u200D[\u2640\u2642]|(?:\u26F9|\uD83C[\uDFCB\uDFCC]|\uD83D\uDD75)(?:\uFE0F\u200D[\u2640\u2642]|(?:\uD83C[\uDFFB-\uDFFF])\u200D[\u2640\u2642])|\uD83C\uDFF4\u200D\u2620|(?:\uD83C[\uDFC3\uDFC4\uDFCA]|\uD83D[\uDC6E-\uDC71\uDC73\uDC77\uDC81\uDC82\uDC86\uDC87\uDE45-\uDE47\uDE4B\uDE4D\uDE4E\uDEA3\uDEB4-\uDEB6]|\uD83E[\uDD26\uDD35\uDD37-\uDD39\uDD3C-\uDD3E\uDDB8\uDDB9\uDDCD-\uDDCF\uDDD6-\uDDDF])\u200D[\u2640\u2642])\uFE0F|\uD83D\uDC69\u200D\uD83D\uDC67\u200D(?:\uD83D[\uDC66\uDC67])|\uD83C\uDFF3\uFE0F\u200D\uD83C\uDF08|\uD83D\uDC69\u200D\uD83D\uDC67|\uD83D\uDC69\u200D\uD83D\uDC66|\uD83D\uDC15\u200D\uD83E\uDDBA|\uD83C\uDDFD\uD83C\uDDF0|\uD83C\uDDF6\uD83C\uDDE6|\uD83C\uDDF4\uD83C\uDDF2|\uD83D\uDC08\u200D\u2B1B|\uD83E\uDDD1(?:\uD83C[\uDFFB-\uDFFF])|\uD83D\uDC69(?:\uD83C[\uDFFB-\uDFFF])|\uD83C\uDDFF(?:\uD83C[\uDDE6\uDDF2\uDDFC])|\uD83C\uDDFE(?:\uD83C[\uDDEA\uDDF9])|\uD83C\uDDFC(?:\uD83C[\uDDEB\uDDF8])|\uD83C\uDDFB(?:\uD83C[\uDDE6\uDDE8\uDDEA\uDDEC\uDDEE\uDDF3\uDDFA])|\uD83C\uDDFA(?:\uD83C[\uDDE6\uDDEC\uDDF2\uDDF3\uDDF8\uDDFE\uDDFF])|\uD83C\uDDF9(?:\uD83C[\uDDE6\uDDE8\uDDE9\uDDEB-\uDDED\uDDEF-\uDDF4\uDDF7\uDDF9\uDDFB\uDDFC\uDDFF])|\uD83C\uDDF8(?:\uD83C[\uDDE6-\uDDEA\uDDEC-\uDDF4\uDDF7-\uDDF9\uDDFB\uDDFD-\uDDFF])|\uD83C\uDDF7(?:\uD83C[\uDDEA\uDDF4\uDDF8\uDDFA\uDDFC])|\uD83C\uDDF5(?:\uD83C[\uDDE6\uDDEA-\uDDED\uDDF0-\uDDF3\uDDF7-\uDDF9\uDDFC\uDDFE])|\uD83C\uDDF3(?:\uD83C[\uDDE6\uDDE8\uDDEA-\uDDEC\uDDEE\uDDF1\uDDF4\uDDF5\uDDF7\uDDFA\uDDFF])|\uD83C\uDDF2(?:\uD83C[\uDDE6\uDDE8-\uDDED\uDDF0-\uDDFF])|\uD83C\uDDF1(?:\uD83C[\uDDE6-\uDDE8\uDDEE\uDDF0\uDDF7-\uDDFB\uDDFE])|\uD83C\uDDF0(?:\uD83C[\uDDEA\uDDEC-\uDDEE\uDDF2\uDDF3\uDDF5\uDDF7\uDDFC\uDDFE\uDDFF])|\uD83C\uDDEF(?:\uD83C[\uDDEA\uDDF2\uDDF4\uDDF5])|\uD83C\uDDEE(?:\uD83C[\uDDE8-\uDDEA\uDDF1-\uDDF4\uDDF6-\uDDF9])|\uD83C\uDDED(?:\uD83C[\uDDF0\uDDF2\uDDF3\uDDF7\uDDF9\uDDFA])|\uD83C\uDDEC(?:\uD83C[\uDDE6\uDDE7\uDDE9-\uDDEE\uDDF1-\uDDF3\uDDF5-\uDDFA\uDDFC\uDDFE])|\uD83C\uDDEB(?:\uD83C[\uDDEE-\uDDF0\uDDF2\uDDF4\uDDF7])|\uD83C\uDDEA(?:\uD83C[\uDDE6\uDDE8\uDDEA\uDDEC\uDDED\uDDF7-\uDDFA])|\uD83C\uDDE9(?:\uD83C[\uDDEA\uDDEC\uDDEF\uDDF0\uDDF2\uDDF4\uDDFF])|\uD83C\uDDE8(?:\uD83C[\uDDE6\uDDE8\uDDE9\uDDEB-\uDDEE\uDDF0-\uDDF5\uDDF7\uDDFA-\uDDFF])|\uD83C\uDDE7(?:\uD83C[\uDDE6\uDDE7\uDDE9-\uDDEF\uDDF1-\uDDF4\uDDF6-\uDDF9\uDDFB\uDDFC\uDDFE\uDDFF])|\uD83C\uDDE6(?:\uD83C[\uDDE8-\uDDEC\uDDEE\uDDF1\uDDF2\uDDF4\uDDF6-\uDDFA\uDDFC\uDDFD\uDDFF])|[#*0-9]\uFE0F\u20E3|(?:\uD83C[\uDFC3\uDFC4\uDFCA]|\uD83D[\uDC6E\uDC70\uDC71\uDC73\uDC77\uDC81\uDC82\uDC86\uDC87\uDE45-\uDE47\uDE4B\uDE4D\uDE4E\uDEA3\uDEB4-\uDEB6]|\uD83E[\uDD26\uDD35\uDD37-\uDD39\uDD3D\uDD3E\uDDB8\uDDB9\uDDCD-\uDDCF\uDDD6-\uDDDD])(?:\uD83C[\uDFFB-\uDFFF])|(?:\u26F9|\uD83C[\uDFCB\uDFCC]|\uD83D\uDD75)(?:\uD83C[\uDFFB-\uDFFF])|(?:[\u261D\u270A-\u270D]|\uD83C[\uDF85\uDFC2\uDFC7]|\uD83D[\uDC42\uDC43\uDC46-\uDC50\uDC66\uDC67\uDC6B-\uDC6D\uDC72\uDC74-\uDC76\uDC78\uDC7C\uDC83\uDC85\uDCAA\uDD74\uDD7A\uDD90\uDD95\uDD96\uDE4C\uDE4F\uDEC0\uDECC]|\uD83E[\uDD0C\uDD0F\uDD18-\uDD1C\uDD1E\uDD1F\uDD30-\uDD34\uDD36\uDD77\uDDB5\uDDB6\uDDBB\uDDD2-\uDDD5])(?:\uD83C[\uDFFB-\uDFFF])|(?:[\u231A\u231B\u23E9-\u23EC\u23F0\u23F3\u25FD\u25FE\u2614\u2615\u2648-\u2653\u267F\u2693\u26A1\u26AA\u26AB\u26BD\u26BE\u26C4\u26C5\u26CE\u26D4\u26EA\u26F2\u26F3\u26F5\u26FA\u26FD\u2705\u270A\u270B\u2728\u274C\u274E\u2753-\u2755\u2757\u2795-\u2797\u27B0\u27BF\u2B1B\u2B1C\u2B50\u2B55]|\uD83C[\uDC04\uDCCF\uDD8E\uDD91-\uDD9A\uDDE6-\uDDFF\uDE01\uDE1A\uDE2F\uDE32-\uDE36\uDE38-\uDE3A\uDE50\uDE51\uDF00-\uDF20\uDF2D-\uDF35\uDF37-\uDF7C\uDF7E-\uDF93\uDFA0-\uDFCA\uDFCF-\uDFD3\uDFE0-\uDFF0\uDFF4\uDFF8-\uDFFF]|\uD83D[\uDC00-\uDC3E\uDC40\uDC42-\uDCFC\uDCFF-\uDD3D\uDD4B-\uDD4E\uDD50-\uDD67\uDD7A\uDD95\uDD96\uDDA4\uDDFB-\uDE4F\uDE80-\uDEC5\uDECC\uDED0-\uDED2\uDED5-\uDED7\uDEEB\uDEEC\uDEF4-\uDEFC\uDFE0-\uDFEB]|\uD83E[\uDD0C-\uDD3A\uDD3C-\uDD45\uDD47-\uDD78\uDD7A-\uDDCB\uDDCD-\uDDFF\uDE70-\uDE74\uDE78-\uDE7A\uDE80-\uDE86\uDE90-\uDEA8\uDEB0-\uDEB6\uDEC0-\uDEC2\uDED0-\uDED6])|(?:[#*0-9\xA9\xAE\u203C\u2049\u2122\u2139\u2194-\u2199\u21A9\u21AA\u231A\u231B\u2328\u23CF\u23E9-\u23F3\u23F8-\u23FA\u24C2\u25AA\u25AB\u25B6\u25C0\u25FB-\u25FE\u2600-\u2604\u260E\u2611\u2614\u2615\u2618\u261D\u2620\u2622\u2623\u2626\u262A\u262E\u262F\u2638-\u263A\u2640\u2642\u2648-\u2653\u265F\u2660\u2663\u2665\u2666\u2668\u267B\u267E\u267F\u2692-\u2697\u2699\u269B\u269C\u26A0\u26A1\u26A7\u26AA\u26AB\u26B0\u26B1\u26BD\u26BE\u26C4\u26C5\u26C8\u26CE\u26CF\u26D1\u26D3\u26D4\u26E9\u26EA\u26F0-\u26F5\u26F7-\u26FA\u26FD\u2702\u2705\u2708-\u270D\u270F\u2712\u2714\u2716\u271D\u2721\u2728\u2733\u2734\u2744\u2747\u274C\u274E\u2753-\u2755\u2757\u2763\u2764\u2795-\u2797\u27A1\u27B0\u27BF\u2934\u2935\u2B05-\u2B07\u2B1B\u2B1C\u2B50\u2B55\u3030\u303D\u3297\u3299]|\uD83C[\uDC04\uDCCF\uDD70\uDD71\uDD7E\uDD7F\uDD8E\uDD91-\uDD9A\uDDE6-\uDDFF\uDE01\uDE02\uDE1A\uDE2F\uDE32-\uDE3A\uDE50\uDE51\uDF00-\uDF21\uDF24-\uDF93\uDF96\uDF97\uDF99-\uDF9B\uDF9E-\uDFF0\uDFF3-\uDFF5\uDFF7-\uDFFF]|\uD83D[\uDC00-\uDCFD\uDCFF-\uDD3D\uDD49-\uDD4E\uDD50-\uDD67\uDD6F\uDD70\uDD73-\uDD7A\uDD87\uDD8A-\uDD8D\uDD90\uDD95\uDD96\uDDA4\uDDA5\uDDA8\uDDB1\uDDB2\uDDBC\uDDC2-\uDDC4\uDDD1-\uDDD3\uDDDC-\uDDDE\uDDE1\uDDE3\uDDE8\uDDEF\uDDF3\uDDFA-\uDE4F\uDE80-\uDEC5\uDECB-\uDED2\uDED5-\uDED7\uDEE0-\uDEE5\uDEE9\uDEEB\uDEEC\uDEF0\uDEF3-\uDEFC\uDFE0-\uDFEB]|\uD83E[\uDD0C-\uDD3A\uDD3C-\uDD45\uDD47-\uDD78\uDD7A-\uDDCB\uDDCD-\uDDFF\uDE70-\uDE74\uDE78-\uDE7A\uDE80-\uDE86\uDE90-\uDEA8\uDEB0-\uDEB6\uDEC0-\uDEC2\uDED0-\uDED6])\uFE0F|(?:[\u261D\u26F9\u270A-\u270D]|\uD83C[\uDF85\uDFC2-\uDFC4\uDFC7\uDFCA-\uDFCC]|\uD83D[\uDC42\uDC43\uDC46-\uDC50\uDC66-\uDC78\uDC7C\uDC81-\uDC83\uDC85-\uDC87\uDC8F\uDC91\uDCAA\uDD74\uDD75\uDD7A\uDD90\uDD95\uDD96\uDE45-\uDE47\uDE4B-\uDE4F\uDEA3\uDEB4-\uDEB6\uDEC0\uDECC]|\uD83E[\uDD0C\uDD0F\uDD18-\uDD1F\uDD26\uDD30-\uDD39\uDD3C-\uDD3E\uDD77\uDDB5\uDDB6\uDDB8\uDDB9\uDDBB\uDDCD-\uDDCF\uDDD1-\uDDDD])/g
            }
        }),
        _e = i({
            "vendor/kahoot/src/util/ChallengeHandler.js"(e, t) {
                var s = W(),
                    {
                        URL: n
                    } = Be(),
                    a = K(),
                    r = xe();

                function o() {
                    this.data = this.data || {}, Object.assign(this.data, {
                        totalScore: 0,
                        totalScoreNoBonus: 0,
                        totalStreak: 0,
                        streak: -1,
                        phase: "start",
                        questionIndex: 0,
                        correctCount: 0,
                        incorrectCount: 0,
                        unansweredCount: 0
                    }), this.answer = async (e, t) => {
                        clearTimeout(this.ti);
                        let s = this.challengeData.kahoot.questions[this.data.questionIndex],
                            n = Date.now() - this.receivedQuestionTime;
                        (this.defaults.options.ChallengeGetFullScore || this.defaults.options.ChallengeWaitForInput || !this.challengeData.challenge.game_options.question_timer) && (n = 1);
                        let a = this.challengeData.progress.questions,
                            o = a[a.length - 1].pointsQuestion || !1; + this.defaults.options.ChallengeScore > 1500 ? this.defaults.options.ChallengeScore = 1500 : +this.defaults.options.ChallengeScore < 0 && (this.defaults.options.ChallengeScore = 0);
                        let i = +this.defaults.options.ChallengeScore || Math.round(1e3 * (1 - n / s.time / 2)) * s.pointsMultiplier * +o;
                        if (-1 === this.data.streak) {
                            this.data.streak = 0;
                            let e = this.challengeData.progress.playerProgress.playerProgressEntries,
                                t = 0;
                            for (let s in e) {
                                if (s >= this.data.questionIndex || !e[s].questionMetrics) break;
                                e[s].questionMetrics[this.name] > t || !this.challengeData.kahoot.questions[s].points ? this.data.streak++ : this.data.streak = 0, t = e[s].questionMetrics[this.name], this.data.score = t
                            }
                        }
                        let u = this.defaults.options.ChallengeAlwaysCorrect,
                            l = !1,
                            c = "";
                        null === t && (e = -1);
                        let h = +e,
                            D = [],
                            d = 0;
                        switch (s.type) {
                            case "quiz":
                                try {
                                    l = s.choices[h].correct, c = s.choices[h].answer
                                } catch {
                                    l = !1, c = ""
                                } finally {
                                    u && (l = !0), l && (d += i)
                                }
                                break;
                            case "jumble": {
                                l = JSON.stringify(e) === JSON.stringify([0, 1, 2, 3]), ("object" != typeof e || typeof e.length > "u") && (e = []);
                                for (let t in e) e[t] = +e[t];
                                let t = [];
                                for (let n of e) try {
                                    t.push(s.choices[n].answer)
                                } catch {
                                    t.push("")
                                }
                                c = t.join("|"), h = -1, u && (l = !0), l && (d += i);
                                break
                            }
                            case "multiple_select_quiz": {
                                ("object" != typeof e || typeof e.length > "u") && (e = []), l = !0;
                                let t = [];
                                for (let n in e) e[n] = +e[n], t.push(s.choices[n].answer);
                                t = t.join("|");
                                for (let t in s.choices) s.choices[t].correct && (D.push(t), e.includes(+t) || u ? l && (d += i) : (d = 0, l = !1));
                                break
                            }
                            case "open_ended": {
                                c = e + "";
                                let t = /[~`!@#$%^&*(){}[\];:"'<,.>?/\\|\-_+=]/gm,
                                    n = c.replace(t, ""),
                                    a = n.replace(r, "").toLowerCase();
                                for (let e of s.choices) {
                                    let o = e.answer.replace(r, "");
                                    if (l = o ? a == o.replace(t, "").toLowerCase() : n == e, l) {
                                        h = s.choices.indexOf(e);
                                        break
                                    }
                                }
                                u && (l = !0), l && (d += i);
                                break
                            }
                            case "word_cloud":
                                c = e + "", h = -1, l = !0, this.defaults.options.ChallengeScore && (d += i);
                                break;
                            default:
                                h = +e || 0, c = s.choices[h] && s.choices[h].answer || "", l = !0, this.defaults.options.ChallengeScore && (d += i)
                        }
                        let p = this.data.streak;
                        l ? this.data.streak++ : this.data.streak = 0;
                        let m = {
                            device: {
                                screen: {
                                    width: 1920,
                                    height: 1080
                                },
                                userAgent: this.userAgent
                            },
                            gameMode: this.challengeData.progress.gameMode,
                            gameOptions: this.challengeData.progress.gameOptions,
                            hostOriganizationId: null,
                            kickedPlayers: [],
                            numQuestions: this.challengeData.kahoot.questions.length,
                            organizationId: "",
                            question: {
                                answers: [{
                                    bonusPoints: {
                                        answerStreakBonus: this._calculateStreakBonus()
                                    },
                                    choiceIndex: h,
                                    isCorrect: l,
                                    playerCid: +this.cid,
                                    playerId: this.name,
                                    points: +l * d,
                                    reactionTime: n,
                                    receivedTime: Date.now(),
                                    text: c
                                }],
                                choices: s.choices,
                                duration: s.time,
                                format: s.questionFormat,
                                index: this.data.questionIndex,
                                lag: 0,
                                layout: s.layout,
                                playerCount: 1,
                                pointsQuestion: o,
                                skipped: null === t,
                                startTime: this.receivedQuestionTime,
                                title: s.question,
                                type: s.type,
                                video: s.video
                            },
                            quizId: this.challengeData.kahoot.uuid,
                            quizMaster: this.challengeData.challenge.quizMaster,
                            quizTitle: this.challengeData.kahoot.title,
                            quizType: this.challengeData.progress.quizType,
                            sessionId: this.gameid,
                            startTime: this.challengeData.progress.timestamp
                        };
                        switch (s.type) {
                            case "word_cloud":
                            case "open_ended":
                                Object.assign(m.question.answers[0], {
                                    originalText: c,
                                    text: c.toLowerCase().replace(/[~`!@#$%^&*(){}[\];:"'<,.>?/\\|\-_+=]/gm, "")
                                }), m.question.choices = [];
                                break;
                            case "jumble": {
                                let t = e;
                                4 !== t.length && (t = [3, 2, 1, 0]), m.question.answers[0].selectedJumbleOrder = t;
                                break
                            }
                            case "multiple_select_quiz":
                                m.question.answers[0].selectedChoices = e, m.question.answers[0].choiceIndex = -5;
                                break;
                            case "content":
                                Object.assign(m.question.answers[0], {
                                    choiceIndex: -2,
                                    isCorrect: !0,
                                    reactionTime: 0
                                })
                        }
                        let f = d;
                        d += m.question.answers[0].bonusPoints.answerStreakBonus, this.data.totalStreak += d - f, this.data.totalScoreNoBonus += f, this.data.totalScore += d, l && this.data.correctCount++, !l && null === t && this.data.unansweredCount++, !l && null !== t && this.data.incorrectCount++;
                        let g = this._getNemesis(),
                            y = {
                                choice: e,
                                type: s.type,
                                isCorrect: l,
                                text: c,
                                receivedTime: Date.now(),
                                pointsQuestion: o,
                                points: d,
                                correctChoices: D,
                                totalScore: this.data.totalScore,
                                rank: g ? g.rank + 1 : 1,
                                nemesis: g,
                                pointsData: {
                                    questionPoints: f,
                                    totalPointsWithBonuses: this.data.totalScore,
                                    totalPointsWithoutBonuses: this.data.totalScoreNoBonus,
                                    answerStreakPoints: {
                                        streakLevel: l && this.data.streak || 0,
                                        streakBonus: this._calculateStreakBonus(),
                                        totalStreakPoints: this.data.totalStreak,
                                        previousStreakLevel: p,
                                        previousStreakBonus: this._calculateStreakBonus(p)
                                    }
                                },
                                lastGameBlockIndex: this.data.questionIndex < 0 ? 0 : this.data.questionIndex - 1
                            };
                        this.data.finalResult = {
                            rank: y.rank,
                            cid: this.cid,
                            correctCount: this.data.correctCount,
                            incorrectCount: this.data.incorrectCount,
                            unansweredCount: this.data.unansweredCount,
                            isKicked: !1,
                            isGhost: !1,
                            playerCount: this.challengeData.challenge.challengeUsersList.length + 1,
                            startTime: this.challengeData.progress.timestamp,
                            quizId: this.challengeData.kahoot.uuid,
                            name: this.name,
                            totalScore: this.data.totalScore,
                            hostId: "",
                            challengeId: "",
                            isOnlyNonPointGameBlockKahoot: !1
                        };
                        let w = JSON.stringify(m);
                        return this._httpRequest("https://kahoot.it/rest/challenges/".concat(this.challengeData.challenge.challengeId, "/answers"), {
                            headers: {
                                "Content-Type": "application/json",
                                "Content-Length": Buffer.byteLength(w)
                            },
                            method: "POST"
                        }, !1, w).finally((e => {
                            if (null === t) return y;
                            this.ti = setTimeout((() => {
                                this._emit("TimeOver"), this._emit("QuestionEnd", y), this.next()
                            }), 1e3)
                        }))
                    }, this.next = () => {
                        if (!this.stop) switch (this.data.phase) {
                            case "start": {
                                this.data.phase = "ready";
                                let e = this.challengeData.kahoot,
                                    t = [];
                                for (let s of e.questions) t.push(s.choices ? s.choices.length : null);
                                this._emit("QuizStart", {
                                    name: e.title,
                                    quizQuestionAnswers: t
                                }), setTimeout((() => {
                                    this.next()
                                }), 5e3);
                                break
                            }
                            case "ready":
                                this._getProgress(this.data.questionIndex).then((e => {
                                    !0 === this.data.hitError && (this.data.hitError = !1), 0 !== Object.keys(e).length && (this.challengeData.progress = e), this.data.phase = "answer";
                                    let t = this.challengeData.kahoot.questions[this.data.questionIndex];
                                    this._emit("QuestionReady", Object.assign(t, {
                                        questionIndex: this.data.questionIndex,
                                        timeLeft: 5,
                                        gameBlockType: t.type,
                                        gameBlockLayout: t.layout,
                                        quizQuestionAnswers: this.quiz.quizQuestionAnswers
                                    })).catch((e => {
                                        this.leave("Failed to fetch challenge progress.")
                                    })), setTimeout((() => {
                                        this.next()
                                    }), 5e3)
                                })).catch((e => {
                                    this.data.hitError && (clearTimeout(this.ti), this.leave("Kahoot - Internal Server Error")), this.data.hitError = !0, this.next()
                                }));
                                break;
                            case "answer": {
                                let e = this.challengeData.kahoot.questions[this.data.questionIndex];
                                if (this.receivedQuestionTime = Date.now(), this.data.phase = "leaderboard", !e) return void this.leave("Unknown Error");
                                if ("content" === e.type) return this.data.questionIndex++, this.data.phase = "ready", this.data.questionIndex === this.challengeData.kahoot.questions.length && (this.data.phase = "close"), void(this.challengeData.challenge.game_options.question_timer && !this.defaults.options.ChallengeWaitForInput && setTimeout((() => {
                                    this.next()
                                }), 1e4));
                                if (this.challengeData.challenge.game_options.question_timer && !this.defaults.options.ChallengeWaitForInput) return this.ti = setTimeout((async () => {
                                    let t = await this.answer(null, null);
                                    "content" !== e.type && (this._emit("TimeOver"), this._emit("QuestionEnd", t)), this.next()
                                }), e.time || 5e3), void this._emit("QuestionStart", Object.assign(e, {
                                    questionIndex: this.data.questionIndex,
                                    gameBlockType: e.type,
                                    gameBlockLayout: e.layout,
                                    quizQuestionAnswers: this.quiz.quizQuestionAnswers,
                                    timeAvailable: e.time
                                }));
                                this._emit("QuestionStart", Object.assign(e, {
                                    questionIndex: this.data.questionIndex,
                                    gameBlockType: e.type,
                                    gameBlockLayout: e.layout,
                                    quizQuestionAnswers: this.quiz.quizQuestionAnswers,
                                    timeAvailable: e.time
                                }));
                                break
                            }
                            case "leaderboard":
                                if (this.data.questionIndex++, this.data.phase = "ready", this.data.questionIndex === this.challengeData.kahoot.questions.length) return this.data.phase = "close", void(this.defaults.options.ChallengeAutoContinue && setTimeout((() => {
                                    this.next()
                                }), 5e3));
                                this.defaults.options.ChallengeAutoContinue && setTimeout((() => {
                                    this.next()
                                }), 5e3);
                                break;
                            case "close":
                                this.data.phase = "complete", this._emit("QuizEnd", this.data.finalResult), this._emit("Podium", {
                                    podiumMedalType: ["gold", "silver", "bronze"][this._getRank() - 1]
                                }), this.defaults.options.ChallengeAutoContinue && setTimeout((() => {
                                    this.next()
                                }), 3e4);
                                break;
                            case "complete":
                                this.leave("Session Ended")
                        }
                    }, this.leave = e => {
                        this.stop = !0, this.disconnectReason = e || "Player Left", this.socket.close()
                    };
                    let e = e => {
                        setTimeout((() => {
                            this.socket.emit("message", JSON.stringify([{
                                channel: "/service/controller",
                                data: {
                                    type: "loginResponse",
                                    cid: e + ""
                                }
                            }]))
                        })), this._send = async () => {
                            throw "This error should not appear unless you are trying to do something silly."
                        }
                    };
                    this._calculateStreakBonus = e => {
                        let t = e || this.data.streak;
                        return this.defaults.options.ChallengeUseStreakBonus ? t >= 6 ? 500 : t > 0 ? 100 * (t - 1) : 0 : 0
                    }, this._send = async t => {
                        if (t.data && "login" === t.data.type) return this.name = t.data.name + "", this._httpRequest("https://kahoot.it/rest/challenges/".concat(this.challengeData.challenge.challengeId, "/join/?nickname=").concat(encodeURIComponent(this.name)), {
                            method: "POST"
                        }, !0).then((t => {
                            if (t.error) throw t;
                            return Object.assign(this.challengeData, t), this.cid = t.playerCid, e(this.cid), this.defaults.options.ChallengeAutoContinue && setTimeout((() => {
                                this.next()
                            }), 5e3), this.challengeData
                        })).catch((() => {
                            this.leave("Error connecting to Challenge")
                        }))
                    }, this._httpRequest = async (e, t, s, r) => {
                        let o = new n(e),
                            i = {
                                headers: {
                                    "User-Agent": this.userAgent,
                                    Origin: "kahoot.it",
                                    Referer: "https://kahoot.it/",
                                    "Accept-Language": "en-US,en;q=0.8",
                                    Accept: "*/*"
                                },
                                host: o.hostname,
                                protocol: o.protocol,
                                path: o.pathname + (o.search || ""),
                                retry: 3,
                                body: r
                            };
                        for (let e in t) "object" == typeof t[e] && i[e] ? Object.assign(i[e], t[e]) : i[e] = t[e];
                        i = this.defaults.proxy(i) || i, this.loggingMode && console.log("SEND: " + JSON.stringify({
                            options: i,
                            packet: r
                        }));
                        let u = a(i);
                        this.emit("_Request", u);
                        let l = await u;
                        return s ? JSON.parse(l.body) : l.body
                    }, this._getNemesis = () => {
                        if (!this.challengeData.progress.playerProgress) return null;
                        let e = this.challengeData.progress.playerProgress.playerProgressEntries,
                            t = e[e.length - 1].questionMetrics,
                            s = 0,
                            n = null,
                            a = null;
                        for (let e in t) e !== this.name && t[e] >= this.data.totalScore && (s++, (t[e] < a || null === n) && (n = e, a = t[e]));
                        return s ? {
                            name: n,
                            isGhost: !1,
                            rank: s,
                            totalScore: a
                        } : void 0
                    }, this._getRank = () => {
                        let e = this._getNemesis();
                        return e ? e.rank + 1 : 1
                    }, this._getProgress = e => {
                        if (typeof e < "u") return this._httpRequest("https://kahoot.it/rest/challenges/".concat(this.challengeData.challenge.challengeId, "/progress/?upToQuestion=").concat(e), null, !0);
                        {
                            let e = this.challengeData && this.challengeData.pinResponse;
                            return (e ? Promise.resolve(e) : this._httpRequest("https://kahoot.it/rest/challenges/pin/".concat(this.gameid), null, !0)).then((e => this._httpRequest("https://kahoot.it/rest/challenges/".concat(e.challenge.challengeId, "/progress"), null, !0).then((t => Object.assign(e, {
                                progress: t
                            })))))
                        }
                    }, this._getProgress().then((e => 0 == Object.keys(e.progress).length ? this.leave("Invalid Challenge") : (this.challengeData = e, e.challenge.endTime <= Date.now() || e.challenge.challengeUsersList.length >= e.challenge.maxPlayers ? this.leave("Challenge Ended/Full") : void this.emit("HandshakeComplete")))).catch((e => {
                        this.leave("Failed to fetch challenge progress.")
                    }))
                }
                t.exports = class extends s {
                    constructor(e, t) {
                        super(), e.challengeData = t, o.call(e), this.readyState = 3, this.close = () => {
                            this.stop = !0, clearTimeout(e.ti), this.emit("close")
                        }
                    }
                }
            }
        }),
        Te = i({
            "vendor/kahoot/src/kahoot.js"(e, t) {
                var s = W(),
                    n = $(),
                    a = H(),
                    r = {
                        extraData: Z(),
                        feedback: te(),
                        gameReset: se(),
                        quizStart: ne(),
                        quizEnd: ae(),
                        podium: re(),
                        timeOver: oe(),
                        reconnect: ue(),
                        questionReady: le(),
                        questionStart: ce(),
                        questionEnd: he(),
                        nameAccept: De(),
                        teamAccept: de(),
                        teamTalk: pe(),
                        backup: fe(),
                        answer: ye(),
                        main: Ae()
                    },
                    o = X(),
                    i = V(),
                    u = _e(),
                    l = class extends s {
                        constructor(e) {
                            e = e || {}, super(), this.defaults = {};
                            for (let e in this._defaults) "function" != typeof this._defaults[e] ? (this.defaults[e] = {}, Object.assign(this.defaults[e], this._defaults[e])) : this.defaults[e] = this._defaults[e].bind({});
                            Object.assign(this.defaults.options, e.options), Object.assign(this.defaults.modules, e.modules), this.defaults.proxy = e.proxy || this.defaults.proxy, this.defaults.wsproxy = e.wsproxy || this.defaults.wsproxy, this.classes = {}, this.handlers = {}, this.waiting = {}, this.data = {};
                            for (let e in this.defaults.modules)
                                if (this.defaults.modules[e] || void 0 === this.defaults.modules[e]) try {
                                    (r[e] || function() {}).call(this)
                                } catch {}
                            r.main.call(this), this.userAgent = i.getRandom(), this.messageId = 0
                        }
                        static defaults(e) {
                            var t = this;

                            function s() {
                                return new t(e)
                            }
                            return s.defaults = this.defaults.bind(s), s.join = this.join.bind(s), s
                        }
                        static join() {
                            let e = new this,
                                t = e.join.apply(e, arguments);
                            return {
                                client: e,
                                event: t
                            }
                        }
                        async answerTwoFactorAuth(e) {
                            if ("0" == this.gameid[0]) throw "Cannot answer two steps in Challenges";
                            e = e || [0, 1, 2, 3];
                            let t = Date.now() - this.twoFactorResetTime;
                            return t < 250 && await o((250 - t) / 1e3), new Promise(((t, s) => {
                                this._send(new this.classes.LiveTwoStepAnswer(this, e), (e => {
                                    null !== e && e.successful ? t(e) : s(e)
                                }))
                            }))
                        }
                        async join(e, t, s) {
                            this.gameid = e + "", this.name = t;
                            let n = await this._createHandshake();
                            return this.settings = n, await o(1), await this._send(new this.classes.LiveJoinPacket(this, t)), new Promise(((e, t) => {
                                this.handlers.JoinFinish = async a => {
                                    if ("/service/status" === a.channel && (this.emit("status", a.data), "LOCKED" === a.data.status)) return a.data.description = "Locked", t(a.data), delete this.handlers.JoinFinish, this.disconnectReason = "Quiz Locked", void this.leave(!0);
                                    if ("/service/controller" === a.channel && a.data && "loginResponse" === a.data.type) {
                                        if (a.data.error) t(a.data), "duplicate name" !== a.data.description.toLowerCase() && (this.disconnectReason = a.description, this.leave(!0));
                                        else {
                                            if (this.cid = a.data.cid, !n.isChallenge && this.classes.LiveNameratorPacket) {
                                                let e = !!n.namerator;
                                                try {
                                                    await this._send(new this.classes.LiveNameratorPacket(this, e)), await o(.05), await this._send(new this.classes.LiveNameratorPacket(this, e))
                                                } catch {}
                                            }
                                            if ("team" === n.gameMode)
                                                if (await o(1), !1 !== s) {
                                                    s = s || ["Player 1", "Player 2", "Player 3", "Player 4"];
                                                    try {
                                                        await this.joinTeam(s, !0)
                                                    } catch {
                                                        console.log("ERR! Failed to send team members. Retrying");
                                                        try {
                                                            await this.joinTeam(s, !0)
                                                        } catch {
                                                            console.log("ERR! Failed to send team members a second time. Assuming the best.")
                                                        }
                                                    }
                                                    this.emit("Joined", n), this.settings.twoFactorAuth ? this.emit("TwoFactorReset") : this.connected = !0, e(n)
                                                } else this.emit("Joined", n), this.settings.twoFactorAuth && this.emit("TwoFactorReset"), e(n);
                                            else this.emit("Joined", n), this.settings.twoFactorAuth ? this.emit("TwoFactorReset") : this.connected = !0, e(n)
                                        }
                                        delete this.handlers.JoinFinish
                                    }
                                }
                            }))
                        }
                        async joinTeam(e, t) {
                            if ("0" === this.gameid[0] || "team" !== this.settings.gameMode || !this.socket || 1 !== this.socket.readyState) throw "Failed to send the team.";
                            if (e = e || ["Player 1", "Player 2", "Player 3", "Player 4"], "team" !== this.settings.gameMode) throw "The gameMode is not 'team'.";
                            return new Promise(((s, n) => {
                                this._send(new this.classes.LiveJoinTeamPacket(this, e), (e => {
                                    null !== e && e.successful ? (!t && this.emit("Joined", this.settings), this.settings.twoFactorAuth ? !t && this.emit("TwoFactorReset") : this.connected = !0, s(e)) : n(e)
                                }))
                            }))
                        }
                        leave() {
                            this._send(new this.classes.LiveLeavePacket(this)), arguments[0] || (this.disconnectReason = "Client Left"), setTimeout((() => {
                                this.socket && this.socket.close()
                            }), 500)
                        }
                        async _createHandshake() {
                            if (this.socket && 1 === this.socket.readyState && this.settings) return this.settings;
                            let e = await n.resolve(this.gameid, this);
                            return new Promise(((t, s) => {
                                if (e.data && !e.data.isChallenge) {
                                    let t = this._defaults.wsproxy("wss://kahoot.it/cometd/".concat(this.gameid, "/").concat(e.token)),
                                        s = [t.options];
                                    t.protocols && s.splice(0, 0, t.protocols), "number" == typeof t.readyState && "function" == typeof t.close ? this.socket = t : this.socket = new a(t.address, ...s)
                                } else this.socket = new u(this, e);
                                this.socket.on("close", (() => {
                                    this.emit("Disconnect", this.disconnectReason || "Lost Connection")
                                })), this.socket.on("open", (() => {
                                    this._send(new this.classes.LiveClientHandshake(0))
                                })), this.socket.on("message", (e => {
                                    this._message(e)
                                })), this.socket.on("error", (() => {
                                    this.emit("HandshakeFailed");
                                    try {
                                        this.socket.close()
                                    } catch {}
                                }));
                                let n = () => {
                                        this.removeListener("HandshakeFailed", r), t(e.data)
                                    },
                                    r = () => {
                                        this.removeListener("HandshakeComplete", n), s({
                                            description: "HandshakeFailed"
                                        })
                                    };
                                this.once("HandshakeComplete", n), this.once("HandshakeFailed", r)
                            }))
                        }
                        async _send(e, t) {
                            if (this.socket && 1 === this.socket.readyState) {
                                if (typeof e > "u" || null === e) throw "empty_message";
                                return new Promise((s => {
                                    if (e.length ? (e[0].id = ++this.messageId + "", this.socket.send(JSON.stringify(e), s)) : (e.id = ++this.messageId + "", this.socket.send(JSON.stringify([e]), s)), this.loggingMode && console.log("SEND: " + JSON.stringify([e])), t) {
                                        let e = this.messageId + "",
                                            s = setTimeout((() => {
                                                this.waiting[e] && (t(null), delete this.waiting[e])
                                            }), 1e4);
                                        this.waiting[e] = e => {
                                            clearTimeout(s), t(e)
                                        }
                                    }
                                }))
                            }
                        }
                        _message(e) {
                            let t;
                            this.loggingMode && console.log("RECV: " + e);
                            try {
                                t = JSON.parse(Buffer.isBuffer(e) ? e.toString("utf8") : e)
                            } catch {
                                return
                            }
                            Array.isArray(t) || (t = [t]);
                            for (let e of t)
                                if (e) {
                                    "/meta/handshake" !== e.channel && (this._ackCount = (this._ackCount || 0) + 1);
                                    for (let t in this.handlers) this.handlers[t](e)
                                }
                        }
                        _emit(e, t) {
                            this.quiz || (this.quiz = {}), t && void 0 !== t.questionIndex && (this.quiz.currentQuestion || (this.quiz.currentQuestion = {}), Object.assign(this.quiz.currentQuestion, t)), this.connected ? this.emit.apply(this, arguments) : this.lastEvent = arguments
                        }
                    };
                l.prototype._defaults = {
                    modules: {
                        extraData: !0,
                        feedback: !0,
                        gameReset: !0,
                        quizStart: !0,
                        quizEnd: !0,
                        podium: !0,
                        timeOver: !0,
                        reconnect: !0,
                        questionReady: !0,
                        questionStart: !0,
                        questionEnd: !0,
                        nameAccept: !0,
                        teamAccept: !0,
                        teamTalk: !0,
                        backup: !0,
                        answer: !0
                    },
                    proxy: e => {},
                    wsproxy: e => ({
                        address: e
                    }),
                    options: {
                        ChallengeAutoContinue: !0,
                        ChallengeGetFullScore: !1,
                        ChallengeAlwaysCorrect: !1,
                        ChallengeUseStreakBonus: !1,
                        ChallengeWaitForInput: !1,
                        ChallengeScore: null
                    }
                }, t.exports = l
            }
        }),
        qe = i({
            "vendor/kahoot/index.js"(e, t) {
                var s = Te();
                t.exports = s
            }
        }),
        Ne = class e extends Uint8Array {
            static get[Symbol.species]() {
                return Uint8Array
            }
            static isBuffer(e) {
                return e instanceof Uint8Array
            }
            static isView(e) {
                return ArrayBuffer.isView(e)
            }
            static allocUnsafe(t) {
                return new e(t)
            }
            static allocUnsafeSlow(t) {
                return new e(t)
            }
            static alloc(t, s) {
                let n = new e(t);
                return void 0 !== s && n.fill("string" == typeof s ? s.charCodeAt(0) : s), n
            }
            static byteLength(e) {
                return (new TextEncoder).encode(String(e)).length
            }
            static from(t, s) {
                if ("string" == typeof t) {
                    if ("base64" === s) {
                        let s = atob(t),
                            n = new e(s.length);
                        for (let e = 0; e < s.length; e++) n[e] = s.charCodeAt(e);
                        return n
                    }
                    let n = (new TextEncoder).encode(t),
                        a = new e(n.length);
                    return a.set(n), a
                }
                if (t instanceof ArrayBuffer) {
                    let s = new e(t.byteLength);
                    return s.set(new Uint8Array(t)), s
                }
                if (t instanceof Uint8Array) {
                    let s = new e(t.length);
                    return s.set(t), s
                }
                return new e(0)
            }
            static alloc(t) {
                return new e(t)
            }
            static allocUnsafe(t) {
                return new e(t)
            }
            static concat(t, s) {
                let n = s ?? t.reduce(((e, t) => e + t.length), 0),
                    a = new e(n),
                    r = 0;
                for (let e of t) a.set(e, r), r += e.length;
                return a
            }
        };
    if (!Uint8Array.prototype.__cheatsToString) {
        Object.defineProperty(Uint8Array.prototype, "__cheatsToString", {
            value: !0
        });
        let e = Uint8Array.prototype.toString;
        Object.defineProperty(Uint8Array.prototype, "toString", {
            configurable: !0,
            writable: !0,
            value: function(t) {
                if ("utf8" === t || "utf-8" === t || void 0 === t) try {
                    return (new TextDecoder).decode(this)
                } catch {
                    return e.call(this)
                }
                return e.call(this)
            }
        })
    }
    N();
    var Pe = {};
    u(Pe, {
        answerManual: () => Ht,
        botByName: () => zt,
        botDetail: () => Ut,
        clearKey: () => bt,
        debugBots: () => Zt,
        debugSend: () => $t,
        joinBlooket: () => Mt,
        keyStats: () => Ft,
        kick: () => Qt,
        kickAll: () => Lt,
        knownFor: () => kt,
        modeActions: () => jt,
        modeCheats: () => Ot,
        onLog: () => Me,
        resolveTransport: () => mt,
        runAction: () => Gt,
        runActionFor: () => Jt,
        setAnswerMode: () => ft,
        setBlook: () => Wt,
        setScore: () => Kt,
        snapshot: () => Xt,
        state: () => pt,
        upgrade: () => Vt
    });
    var je = c(H(), 1);
    N();
    var Oe = new Set;

    function Me(e) {
        Oe.add(e)
    }

    function Ie(e, t = "info") {
        for (let s of Oe) try {
            s(e, t)
        } catch {}
    }
    var Re = null,
        Le = null;
    var Qe = {
            classic: "Classic",
            gold: "Gold Quest",
            fish: "Fishing Frenzy",
            cyber: "Crypto Hack",
            royale: "Battle Royale",
            defense: "Tower Defense",
            defense2: "Tower Defense 2",
            dinos: "Deceptive Dinos",
            brawl: "Monster Brawl",
            rush: "Blook Rush",
            hack: "Cyber Hack",
            cafe: "Cafe",
            factory: "Factory",
            racing: "Racing"
        },
        ze = {
            gold: {
                pull: !0,
                prize: !0,
                swap: !0
            },
            cyber: {
                pull: !0,
                prize: !0,
                hack: !0,
                password: !0
            },
            classic: {
                pull: !1
            },
            racing: {
                pull: !0,
                power: !0
            },
            defense: {
                setScore: {
                    msg: "playerUpdateScore",
                    val: (e, t) => ({
                        score: $e(t)
                    })
                },
                setRound: {
                    msg: "playerRoundComplete",
                    val: (e, t) => ({
                        id: "",
                        round: (Number(e.round) || 1) + 1,
                        health: 100,
                        tokens: Number(e.tokens) || 0,
                        towers: [],
                        dmg: Number(e.score) || 0,
                        gameAnswersId: ""
                    }),
                    skip: (e, t) => (Number(e.round) || 1) >= Ze(t)
                },
                maxTowers: {
                    msg: "playerUpgradeTower",
                    val: () => ({})
                },
                upgrade: {
                    msg: "playerUpgradeTower",
                    val: () => ({})
                }
            },
            defense2: {
                setScore: {
                    msg: "playerUpdateScore",
                    val: (e, t) => ({
                        score: $e(t)
                    })
                },
                maxTowers: {
                    msg: "playerUpgradeTower",
                    val: () => ({})
                },
                upgrade: {
                    msg: "playerUpgradeTower",
                    val: () => ({})
                }
            },
            factory: {
                setScore: {
                    msg: "playerSetScore",
                    val: (e, t) => ({
                        score: $e(t)
                    })
                },
                setCash: {
                    msg: "playerSetScore",
                    val: (e, t) => ({
                        score: $e(t)
                    })
                },
                upgrade: {
                    msg: "playerUpgradeFactory",
                    val: () => ({})
                },
                maxBlooks: {
                    msg: "playerUpgradeFactory",
                    val: () => ({})
                }
            },
            brawl: {
                pull: !0
            },
            rush: {
                pull: !0
            },
            fish: {
                pull: !0,
                claim: !0
            },
            cafe: {
                pull: !0
            },
            royale: {
                pull: !1
            },
            dinos: {
                excavate: {
                    msg: "playerExcavate",
                    val: (e, t) => ({
                        rock: Math.max(0, Math.min(2, Number(t) || 0))
                    })
                },
                chooseAction: {
                    msg: "playerChooseAction",
                    val: () => ({
                        action: "EXCAVATE"
                    })
                }
            },
            gold: {
                pull: !0,
                prize: !0,
                swap: !0
            },
            cyber: {
                pull: !0,
                prize: !0,
                hack: !0,
                password: !0
            },
            classic: {
                pull: !1
            },
            racing: {
                pull: !0,
                power: !0
            },
            defense: {
                setScore: {
                    msg: "playerUpdateScore",
                    val: (e, t) => ({
                        score: $e(t)
                    })
                },
                maxTowers: {
                    msg: "playerUpgradeTower",
                    val: () => ({})
                },
                upgrade: {
                    msg: "playerUpgradeTower",
                    val: () => ({})
                }
            },
            defense2: {
                setScore: {
                    msg: "playerUpdateScore",
                    val: (e, t) => ({
                        score: $e(t)
                    })
                },
                maxTowers: {
                    msg: "playerUpgradeTower",
                    val: () => ({})
                },
                upgrade: {
                    msg: "playerUpgradeTower",
                    val: () => ({})
                }
            },
            factory: {
                setScore: {
                    msg: "playerSetScore",
                    val: (e, t) => ({
                        score: $e(t)
                    })
                },
                setCash: {
                    msg: "playerSetScore",
                    val: (e, t) => ({
                        score: $e(t)
                    })
                },
                upgrade: {
                    msg: "playerUpgradeFactory",
                    val: () => ({})
                },
                maxBlooks: {
                    msg: "playerUpgradeFactory",
                    val: () => ({})
                }
            },
            brawl: {
                pull: !0
            },
            rush: {
                pull: !0
            },
            fish: {
                pull: !0,
                claim: !0
            },
            cafe: {
                pull: !0
            },
            royale: {
                pull: !1
            },
            dinos: {
                pull: !1
            }
        },
        Ue = {
            dinos: ["cheat", "chooseAction", "doneAction", "excavate", "investigate"],
            cafe: ["buyItem", "foodUpgrade", "placeCustomerOrder", "promptQuestion"],
            brawl: [],
            hack: ["requestPrize"],
            rush: ["actionSelect"],
            defense: ["startGame", "roundComplete"],
            defense2: ["startGame", "roundComplete"],
            factory: ["madeChoice"]
        },
        Ge = {
            madeChoice: ["playerMadeChoice", e => ({
                index: Number.isFinite(Number(e)) ? Math.max(0, Math.min(2, Number(e))) : Math.floor(3 * Math.random()),
                synergy: 0,
                numQuestions: 3
            })],
            startGame: ["playerStartGame", (e, t) => ({
                map: "string" == typeof e && e ? e : t.me()?.map || "meadow"
            })],
            roundComplete: ["playerRoundComplete", (e, t) => e && "object" == typeof e ? e : {
                round: Number(t.me()?.round) || 1
            }],
            abilityUpgrade: ["playerAbilityUpgrade", e => e && "object" == typeof e ? e : {}],
            setXp: ["playerSetXp", e => ({
                xp: Math.max(0, Number(e) || 0)
            })],
            requestPrize: ["playerRequestPrize", () => ({})],
            buyItem: ["playerBuyItem", e => e && "object" == typeof e ? e : {}],
            foodUpgrade: ["playerFoodUpgrade", () => ({})],
            placeCustomerOrder: ["playerPlaceCustomerOrder", e => e && "object" == typeof e ? e : {}],
            promptQuestion: ["playerPromptQuestion", () => ({})],
            cheat: ["playerCheat", () => ({})],
            chooseAction: ["playerChooseAction", e => e && "object" == typeof e ? e : {}],
            doneAction: ["playerDoneAction", () => ({})],
            excavate: ["playerExcavate", e => e && "object" == typeof e ? e : {}],
            investigate: ["playerInvestigate", e => e && "object" == typeof e ? e : {}],
            actionSelect: ["playerActionSelect", e => e && "object" == typeof e ? e : {}]
        },
        Je = {
            dinos: [
                ["playerChooseAction", () => ({
                    action: "EXCAVATE"
                })],
                ["playerExcavate", e => ({
                    rock: Math.floor(3 * Math.random())
                })],
                ["playerDoneAction", () => ({})]
            ],
            cyber: [
                ["requestPasswordOptions", () => ({})],
                ["selectPasswordIndex", () => ({
                    index: Math.floor(8 * Math.random())
                })],
                ["introComplete", () => ({})],
                ["playerRequestPrize", () => ({})],
                ["claimPrize", () => ({
                    skipHack: !1
                })],
                ["requestHackPasswordOptions", () => ({})],
                ["playerGetNewQuestion", () => ({})]
            ],
            hack: null,
            fish: [
                ["claimFish", () => ({})],
                ["playerGetNewQuestion", () => ({})]
            ],
            rush: [
                ["playerActionSelect", () => ({
                    action: "gather"
                })],
                ["playerActionSelect", () => ({
                    action: "defend"
                })],
                ["playerGetNewQuestion", () => ({})]
            ],
            cafe: [
                ["playerBuyItem", () => ({
                    item: {
                        name: "Toast"
                    }
                })],
                ["playerPlaceCustomerOrder", () => ({})],
                ["playerPromptQuestion", () => ({})]
            ],
            defense: [
                ["playerGetQuestions", () => ({
                    numQuestions: 3
                })],
                ["playerUpdateScore", () => ({
                    score: 100
                })],
                ["playerRoundComplete", () => ({
                    round: 2,
                    health: 100,
                    tokens: 6,
                    towers: [],
                    dmg: 100
                })],
                ["playerUpgradeTower", () => ({})]
            ],
            defense2: [
                ["playerGetQuestions", () => ({
                    numQuestions: 3
                })],
                ["playerUpdateScore", () => ({
                    score: 100
                })],
                ["playerRoundComplete", () => ({
                    round: 2,
                    health: 100,
                    coins: 6,
                    unlockedTowers: [],
                    towers: [],
                    totalDamage: 100
                })],
                ["playerUpgradeTower", () => ({})]
            ],
            factory: [
                ["playerGetNewQuestion", () => ({
                    numQuestions: 3
                })],
                ["playerMadeChoice", () => ({
                    index: 0,
                    synergy: 0,
                    numQuestions: 3
                })],
                ["playerUpgradeFactory", () => ({})],
                ["playerRequestQuestion", () => ({})]
            ],
            brawl: [
                ["playerGetNewQuestion", () => ({})]
            ],
            gold: [
                ["revealPrize", () => ({})],
                ["claimPrize", () => ({})],
                ["playerGetNewQuestion", () => ({})]
            ],
            racing: [
                ["playerRequestQuestion", () => ({})],
                ["playerClaimPowerUp", () => ({})]
            ],
            royale: [
                ["playerGetNewQuestion", () => ({})]
            ],
            classic: [
                ["playerRequestQuestion", () => ({})],
                ["playerAnswerNext", () => ({})]
            ],
            fishfrenzy: null
        };
    Je.hack = Je.cyber;
    var He = [
            ["playerRequestQuestion", () => ({})],
            ["playerGetNewQuestion", () => ({})],
            ["playerAnswerNext", () => ({})]
        ],
        We = ["score", "weight", "round", "tokens", "coins", "progress", "stage", "playerPhase", "pendingAction", "foodServed", "totalCustomersServed", "hackUnlocked", "lure", "correctCounter", "day", "cash", "cafeCash", "inQuestion"],
        Ke = {},
        Ve = {},
        Xe = {
            defense: {
                setScore: {
                    msg: "playerUpdateScore",
                    val: (e, t) => ({
                        score: $e(t)
                    })
                },
                setRound: {
                    msg: "playerRoundComplete",
                    val: (e, t) => ({
                        id: "",
                        round: (Number(e.round) || 1) + 1,
                        health: 100,
                        tokens: Number(e.tokens) || 0,
                        towers: [],
                        dmg: Number(e.score) || 0,
                        gameAnswersId: ""
                    }),
                    skip: (e, t) => (Number(e.round) || 1) >= Ze(t)
                },
                maxTowers: {
                    msg: "playerUpgradeTower",
                    val: () => ({})
                },
                upgrade: {
                    msg: "playerUpgradeTower",
                    val: () => ({})
                }
            },
            defense2: {
                setScore: {
                    msg: "playerUpdateScore",
                    val: (e, t) => ({
                        score: $e(t)
                    })
                },
                maxTowers: {
                    msg: "playerUpgradeTower",
                    val: () => ({})
                },
                upgrade: {
                    msg: "playerUpgradeTower",
                    val: () => ({})
                }
            },
            factory: {
                setScore: {
                    msg: "playerSetScore",
                    val: (e, t) => ({
                        score: $e(t)
                    })
                },
                setCash: {
                    msg: "playerSetScore",
                    val: (e, t) => ({
                        score: $e(t)
                    })
                },
                upgrade: {
                    msg: "playerUpgradeFactory",
                    val: () => ({})
                },
                maxBlooks: {
                    msg: "playerUpgradeFactory",
                    val: () => ({})
                }
            },
            brawl: {},
            dinos: {
                excavate: {
                    msg: "playerExcavate",
                    val: (e, t) => ({
                        rock: Math.max(0, Math.min(2, Number(t) || 0))
                    })
                },
                chooseAction: {
                    msg: "playerChooseAction",
                    val: () => ({
                        action: "EXCAVATE"
                    })
                }
            },
            gold: {
                revealPrize: {
                    msg: "revealPrize",
                    val: () => ({})
                },
                claimPrize: {
                    msg: "claimPrize",
                    val: () => ({})
                }
            },
            cyber: {
                setPassword: {
                    msg: "selectPasswordIndex",
                    val: (e, t) => ({
                        index: Math.max(0, Number(t) || 0)
                    })
                },
                requestPrize: {
                    msg: "playerRequestPrize",
                    val: () => ({})
                },
                claimPrize: {
                    msg: "claimPrize",
                    val: () => ({
                        skipHack: !1
                    })
                },
                autoGuess: {
                    msg: "requestHackPasswordOptions",
                    val: () => ({})
                }
            },
            cafe: {
                stockFood: {
                    msg: "playerBuyItem",
                    val: (e, t) => ({
                        item: {
                            name: String(t || "Toast")
                        }
                    })
                },
                promptQuestion: {
                    msg: "playerPromptQuestion",
                    val: () => ({})
                }
            },
            fish: {
                claimFish: {
                    msg: "claimFish",
                    val: () => ({})
                },
                frenzy: {
                    msg: "claimFish",
                    val: () => ({})
                }
            },
            rush: {
                setDefense: {
                    msg: "playerActionSelect",
                    val: () => ({
                        action: "defend"
                    })
                },
                gather: {
                    msg: "playerActionSelect",
                    val: () => ({
                        action: "gather"
                    })
                }
            },
            racing: {},
            classic: {},
            royale: {}
        };

    function $e(e) {
        let t = Math.floor(Number(e));
        return Number.isFinite(t) ? Math.max(0, Math.min(9999999, t)) : 0
    }

    function Ze(e) {
        let t = Math.floor(Number(e));
        return Number.isFinite(t) ? Math.max(1, Math.min(999, t)) : 1
    }
    Xe.hack = Xe.cyber, Xe.fishing = Xe.fish;
    var Ye = {
            gold: "Chest, claim, then swap with another player.",
            cyber: "Pick a password, answer, roll a prize, then hack a player.",
            classic: "Host-paced. Answer and continue, nothing else.",
            royale: "Answer to survive; the game removes players as it goes.",
            fish: "Cast, answer, reel in. Host-paced.",
            defense: "Pick a map, then answer to earn coins and upgrade towers. Score is client-sent.",
            defense2: "Pick a map, then answer to earn coins and upgrade towers. Score is client-sent.",
            factory: "Answer to earn coins, then upgrade the factory. Score is client-sent.",
            cafe: "Answer to serve customers.",
            racing: "Answer to move up the track; a power-up every 4 correct answers.",
            dinos: "Answer, then pick a card to deceive.",
            brawl: "Answer to charge abilities, then spend them on other players.",
            rush: "Team mode: answer to push the line."
        },
        et = {
            defense: "playerUpdateScore",
            defense2: "playerUpdateScore",
            factory: "playerSetScore"
        },
        tt = {
            defense: "playerUpgradeTower",
            defense2: "playerUpgradeTower",
            factory: "playerUpgradeFactory"
        },
        st = new Set(["defense", "defense2"]),
        nt = {
            cafe: ["playerPromptQuestion", "playerGetNewQuestion", "playerRequestQuestion"],
            fish: ["playerGetNewQuestion", "playerRequestQuestion"],
            gold: ["playerGetNewQuestion", "playerRequestQuestion", "playerAnswerNext"],
            cyber: ["playerGetNewQuestion", "playerRequestQuestion", "playerAnswerNext"],
            racing: ["playerRequestQuestion", "playerAnswerNext", "playerGetNewQuestion"],
            brawl: ["playerGetNewQuestion", "playerRequestQuestion", "playerAnswerNext"],
            rush: ["playerRequestQuestion", "playerGetNewQuestion", "playerAnswerNext"],
            factory: ["playerRequestQuestion", "playerGetNewQuestion"],
            defense: ["playerGetQuestions", "playerGetNewQuestion", "playerRequestQuestion"],
            defense2: ["playerGetQuestions", "playerGetNewQuestion", "playerRequestQuestion"]
        },
        at = {
            playerGetQuestions: {
                numQuestions: 3
            },
            playerGetNewQuestion: {
                numQuestions: 3
            }
        },
        rt = {
            playerGetQuestions: 3e3
        },
        ot = new Set(["royale", "dinos"]),
        it = ["playerRequestQuestion", "playerAnswerNext", "playerGetNewQuestion"],
        ut = ["playerRequestQuestion", "playerAnswerNext"],
        lt = new Set(["Busy Bees", "Rocket Attack", "Mega Rocket Attack", "Whoosh", "FREEZE"]),
        ct = {};

    function ht(e) {
        return ct[e] || (ct[e] = {
            step: 0
        })
    }

    function Dt(e) {
        let t = "classic" === e ? ut : nt[e] || it,
            s = ht(e),
            n = Math.min(s.step || 0, t.length - 1);
        return {
            list: t,
            step: n,
            type: t[n]
        }
    }
    var dt = class {
            constructor(e, t = "") {
                this.send = e, this.label = t, this.q = [], this.busy = !1, this.closed = !1, this.lastAt = 0, this.timer = null, this.dropped = 0
            }
            push(e, t = {}, {
                key: s = e,
                stale: n = null,
                priority: a = !1
            } = {}) {
                if (this.closed) return !1;
                let r = this.q.findIndex((e => e.key === s));
                if (r >= 0) return this.q[r] = {
                    type: e,
                    payload: t,
                    key: s,
                    stale: n
                }, !0;
                if (this.q.length >= 16) return this.dropped++, !1;
                let o = {
                    type: e,
                    payload: t,
                    key: s,
                    stale: n
                };
                return a ? this.q.unshift(o) : this.q.push(o), this.pump(), !0
            }
            cancel(e) {
                let t = this.q.length;
                return this.q = this.q.filter((t => t.key !== e)), t - this.q.length
            }
            pump() {
                if (this.busy || this.closed || !this.q.length) return;
                let e = Math.max(0, this.lastAt + 140 + 90 * Math.random() - Date.now());
                if (e > 0) return void(this.timer || (this.timer = setTimeout((() => {
                    this.timer = null, this.pump()
                }), e)));
                let t = this.q.shift();
                if (t.stale && t.stale()) return this.dropped++, void this.pump();
                this.busy = !0, this.lastAt = Date.now(), Promise.resolve().then((() => this.send(t.type, t.payload))).catch((e => {
                    this.dropped++, this.lastError = t.type + ": " + String(e && e.message || e).slice(0, 120)
                })).finally((() => {
                    this.busy = !1, this.pump()
                }))
            }
            close() {
                this.closed = !0, this.q.length = 0, this.timer && (clearTimeout(this.timer), this.timer = null)
            }
        },
        pt = {
            transportSource: null,
            game: null,
            pin: null,
            mode: null,
            modeInfo: null,
            answerMode: "correct",
            bots: [],
            questions: 0,
            answers: 0,
            correct: 0,
            wrong: 0,
            misses: 0,
            served: 0,
            liveAnswers: 0,
            lastServed: null,
            lastRawQuestion: null,
            errors: [],
            inbound: {},
            open: null,
            joining: 0,
            wanted: 0,
            joinMs: null
        };
    async function mt() {
        return await E(), pt.transportSource = x.source, pt.transportSource
    }

    function ft(e) {
        return ("manual" === e || "random" === e || "correct" === e) && (pt.answerMode = e), pt.answerMode
    }
    var gt = new Map,
        yt = new Set,
        wt = new Map,
        Ct = e => String(e ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").replace(/[^\w ?!.,'-]/g, "").trim(),
        vt = e => "".concat(e?.number ?? "?", "|").concat(Ct(e?.text || ""));

    function kt(e, t) {
        let s = "|" + Ct(t);
        for (let [e, t] of gt)
            if (e.endsWith(s)) return t;
        return null
    }

    function Ft() {
        return {
            scope: "live",
            size: gt.size
        }
    }

    function bt() {
        gt.clear(), yt.clear(), wt.clear(), pt.liveAnswers = 0, pt.lastServed = null
    }
    var Et = "https://".concat("play.blooket.com"),
        St = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        At = '"Google Chrome";v="131", "Chromium";v="131", "Not_A Brand";v="24"',
        Bt = e => e.replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#x([0-9a-f]+);/gi, ((e, t) => String.fromCharCode(parseInt(t, 16)))).replace(/&#(\d+);/g, ((e, t) => String.fromCharCode(Number(t)))).replace(/&amp;/g, "&");
    var xt = e => {
        let t = e.match(/"message":"((?:[^"\\]|\\.)*)"/);
        return t ? t[1] : /"status":"ERROR"/.test(e) ? "server rejected the join" : ""
    };
    async function _t(e) {
        let t = await A("".concat(Et, "/play?id=").concat(e), {
            headers: {
                "user-agent": St,
                "sec-ch-ua": At,
                "sec-ch-ua-mobile": "?0",
                "sec-ch-ua-platform": '"macOS"',
                accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                "accept-language": "en-US,en;q=0.9",
                "accept-encoding": "deflate",
                "sec-fetch-site": "none",
                "sec-fetch-mode": "navigate",
                "sec-fetch-user": "?1",
                "sec-fetch-dest": "document",
                "upgrade-insecure-requests": "1",
                priority: "u=0, i"
            }
        });
        if (200 !== t.status) throw new Error("play page ".concat(t.status));
        let s = function(e) {
                let t = (Array.isArray(e) ? e : []).filter((([e]) => "set-cookie" === String(e).toLowerCase())).map((([, e]) => String(e).split(";")[0]));
                return t.length ? t.join("; ") : null
            }(t.headers),
            n = function(e) {
                let t = [];
                for (let s of e.matchAll(/<input\b[^>]*>/gi)) {
                    let e = s[0],
                        n = e.match(/\bname="([^"]+)"/i)?.[1];
                    if (!n) continue;
                    let a = Bt(e.match(/\bvalue="([^"]*)"/i)?.[1] ?? ""),
                        r = (e.match(/\btype="([^"]*)"/i)?.[1] || "text").toLowerCase(),
                        o = Number(e.match(/\bmaxLength="(\d+)"/i)?.[1] || 0),
                        i = e.match(/\bplaceholder="([^"]*)"/i)?.[1] || "",
                        u = null;
                    "hidden" === r ? u = "joincode" === n.toLowerCase() ? "pin" : null : o >= 8 && o <= 24 || /nick|name|gamer/i.test(i) || /nick|gamer/i.test(n) ? u = "name" : /joincode|gamecode|pincode/i.test(n) && (u = "pin"), t.push({
                        name: n,
                        value: a,
                        fill: u
                    })
                }
                return t
            }(t.body),
            a = n.find((e => "$ACTION_1:0" === e.name));
        if (!a) throw new Error("page action fields missing");
        if (!n.some((e => "name" === e.fill))) {
            let e = /placeholder="Game ID"|aria-label="Enter Game ID"/i.test(t.body);
            throw new Error(e ? "game not found (pin closed or wrong)" : "nickname field not found")
        }
        let r = a.value.match(/"id":"(.*?)"/)?.[1];
        if (!r) throw new Error("next-action id unparsable");
        return {
            cookies: s,
            fields: n,
            nextAction: r
        }
    }
    async function Tt({
        pin: e,
        name: t,
        hs: s,
        client: n
    }) {
        let a = {};
        for (let n of s.fields) a[n.name] = "name" === n.fill ? t : "pin" === n.fill ? e : n.value;
        let r = function(e) {
                let t = "----cheats" + Math.random().toString(16).slice(2) + Date.now().toString(16),
                    s = "";
                for (let [n, a] of Object.entries(e)) s += "--".concat(t, '\r\nContent-Disposition: form-data; name="').concat(n, '"\r\n\r\n').concat(a, "\r\n");
                return s += "--".concat(t, "--\r\n"), {
                    boundary: t,
                    body: (new TextEncoder).encode(s)
                }
            }(a),
            o = await A("".concat(Et, "/play"), {
                client: n,
                method: "POST",
                body: r.body,
                headers: {
                    "user-agent": St,
                    "sec-ch-ua": At,
                    "sec-ch-ua-mobile": "?0",
                    "sec-ch-ua-platform": '"macOS"',
                    accept: "text/x-component",
                    "content-type": "multipart/form-data; boundary=".concat(r.boundary),
                    "content-length": r.body.length,
                    origin: Et,
                    referer: "".concat(Et, "/play?id=").concat(e),
                    "sec-fetch-site": "same-origin",
                    "sec-fetch-mode": "cors",
                    "sec-fetch-dest": "empty",
                    "accept-language": "en-US,en;q=0.9",
                    "accept-encoding": "deflate",
                    ...s.cookies ? {
                        cookie: s.cookies
                    } : {},
                    priority: "u=1, i"
                }
            });
        if (403 === o.status) throw new Error("join POST hit a cloudflare challenge");
        let i = xt(o.body);
        if (!i.includes("blooket.com")) throw new Error("refused: ".concat(i || "http ".concat(o.status)));
        let u, l = i.split("/"),
            c = l[2],
            h = l[3],
            D = await A("https://".concat(c, "/matchmake/joinById/").concat(h), {
                client: n,
                method: "POST",
                body: "{}",
                headers: {
                    authorization: "Bearer ".concat(l[5]),
                    "user-agent": St,
                    accept: "application/json",
                    "content-type": "application/json",
                    "sec-ch-ua": At,
                    "sec-ch-ua-mobile": "?0",
                    "sec-ch-ua-platform": '"macOS"',
                    origin: "https://".concat(c),
                    referer: i,
                    "sec-fetch-site": "same-origin",
                    "sec-fetch-mode": "cors",
                    "sec-fetch-dest": "empty",
                    "accept-language": "en-US,en;q=0.9",
                    "accept-encoding": "deflate",
                    ...s.cookies ? {
                        cookie: s.cookies
                    } : {},
                    priority: "u=1, i"
                }
            });
        try {
            u = JSON.parse(D.body)
        } catch {
            throw new Error("matchmake: http ".concat(D.status))
        }
        if (!u?.sessionId) throw new Error("matchmake refused: ".concat(JSON.stringify(u).slice(0, 100)));
        return {
            seat: u,
            regionHost: c,
            roomId: h,
            authToken: l[5],
            cookies: s.cookies
        }
    }
    var qt = class {
        constructor(e, t) {
            this.name = e, this.room = t, this.answered = 0, this.correct = 0, this.wrong = 0, this.misses = 0, this.open = null, this.pending = [], this.inQuestion = !1, this.answeredThis = !1, this.answeredAt = 0, this.left = !1, this.stage = void 0, this.outbox = new dt(((e, t) => this.rawSend(e, t)), e), this.nextTimer = null, this.waitTimer = null, this.tutored = !1, this.mapSent = !1, this.opened = !1, this.choiceAt = 0, this.catchPending = 0, this.prizeSelected = null, this.passwordOptions = null
        }
        rawSend(e, t) {
            this.room.send(e, t)
        }
        send(e, t = {}, s) {
            return this.outbox.push(e, t, s)
        }
        me() {
            try {
                let e = this.room?.state?.players;
                return e && (e.get(this.name) || e.get(this.room.sessionId)) || null
            } catch {
                return null
            }
        }
        roomPhase() {
            try {
                return String(this.room?.state?.phase || "").toLowerCase()
            } catch {
                return ""
            }
        }
        drive() {
            if (this.bail = "start", this.left) return void(this.bail = "left");
            let e = this.me();
            if (!e) return this.bail = "noMe", void this.statelessPull();
            let t = this.roomPhase();
            if (this.bail = "phase:" + t, t !== this.lastPhase && ("play" === t && "play" !== this.lastPhase && (ht(pt.mode || "default").step = 0), this.tutored = !1, this.cryptoAsked = !1, this.lastPhase = t), st.has(pt.mode) && "MENU" === String(e.phase || "").toUpperCase()) return void this.send("playerStartGame", {
                map: "string" == typeof e.map && e.map ? e.map : "meadow",
                difficulty: "string" == typeof e.difficulty && e.difficulty ? e.difficulty : "normal"
            }, {
                key: "map",
                stale: () => "MENU" !== String(this.me()?.phase || "").toUpperCase()
            });
            e.inTutorial && "cyber" === pt.mode && !this.cryptoAsked && (this.cryptoAsked = !0, this.send("requestPasswordOptions", {}, {
                key: "password"
            })), e.inTutorial && !this.tutored && (this.tutored = !0, this.send("playerDoneTutorial", {}, {
                key: "tutorial"
            })), this.bail = "reached";
            let s = e.stage ?? null,
                n = !!e.inQuestion;
            if (s !== this.stage && (this.stage = s, this.noteStage(s), "prize" !== s && (this.prizeSelected = null)), this.inQuestion = n, "factory" === pt.mode)
                if ("play" !== t) this.opened = !1, this.choiceAt = 0;
                else {
                    if (!this.opened) return this.opened = !0, this.send("playerRequestQuestion", {}, {
                        key: "op1"
                    }), this.send("playerGetNewQuestion", {
                        numQuestions: 3
                    }, {
                        key: "op2"
                    }), void this.send("playerSetScore", {
                        score: 0
                    }, {
                        key: "op3"
                    });
                    if (Number(e.progress) >= 3 && e.choices && e.choices.length && Date.now() - (this.choiceAt || 0) > 4e3) {
                        this.choiceAt = Date.now();
                        let t = Math.floor(Math.random() * e.choices.length);
                        return void this.send("playerMadeChoice", {
                            index: t,
                            synergy: 0,
                            numQuestions: 3
                        }, {
                            key: "choice"
                        })
                    }
                } if ("cyber" === pt.mode && this.driveCrypto(e, s, n) || "dinos" === pt.mode && this.driveDinos(e)) return;
            if ("fish" === pt.mode && this.driveFish(e, s, n)) return void(this.lastActAt = Date.now());
            if ("rush" === pt.mode && this.driveRush(e) || st.has(pt.mode) && this.driveDefense(e, n)) return;
            if ("cafe" === pt.mode && Date.now() - (this.lastActAt || 0) > 2500 && this.driveCafe(e, !1)) return void(this.lastActAt = Date.now());
            if ("prize" === s) return void(null == e.pendingPrizeIndex ? this.send("revealPrize", {}, {
                key: "prize",
                stale: () => "prize" !== this.stage || null != this.me()?.pendingPrizeIndex
            }) : this.send("claimPrize", {}, {
                key: "prize",
                stale: () => "prize" !== this.stage || null == this.me()?.pendingPrizeIndex
            }));
            if ("swap" === s || "take" === s) return void this.pickTarget();
            let a = e.powerUp;
            if (a && "racing" === pt.mode) this.spendPowerUp(a);
            else if (n) this.answeredThis && Date.now() - this.answeredAt > 900 && (this.send("playerAnswerNext", {}, {
                key: "next"
            }), this.climbPull());
            else if (!this.nudge(e)) {
                if (this.answeredThis = !1, "cafe" === pt.mode || "fish" === pt.mode) {
                    if (Date.now() - (this.lastActAt || 0) < 1200) return void(this.bail = "act");
                    this.lastActAt = Date.now()
                }
                this.bail = "pull", this.climbPull()
            }
        }
        noteStage(e) {
            let t = pt.modeInfo && pt.modeInfo.caps || {};
            e && ("prize" === e && !t.prize && (t.prize = !0, Pt()), ("swap" === e || "take" === e) && !t.swap && (t.swap = !0, Pt()), "question" === e && !t.pull && (t.pull = !0, Pt()))
        }
        statelessPull() {
            let e = pt.mode || "default";
            if (ot.has(e)) return;
            let t = Date.now();
            if (!(t - (this.lastStatelessPull || 0) < 2500)) {
                if (this.lastStatelessPull = t, "factory" === e) return this.send("playerRequestQuestion", {}, {
                    key: "pullA"
                }), this.send("playerGetNewQuestion", {
                    numQuestions: 3
                }, {
                    key: "pullB"
                }), void(this.sentInitScore || (this.sentInitScore = !0, this.send("playerSetScore", {
                    score: 0
                }, {
                    key: "pullC"
                })));
                this.send("playerRequestQuestion", {}, {
                    key: "pull"
                })
            }
        }
        climbPull() {
            let e = pt.mode || "default";
            if (ot.has(e) || "lobby" === this.roomPhase()) return;
            let {
                list: t,
                step: s,
                type: n
            } = Dt(e);
            this.send(n, at[n] || {}, {
                key: "pull",
                stale: () => this.inQuestion || "prize" === this.stage || "swap" === this.stage || "take" === this.stage
            }) && (clearTimeout(this.climbTimer), this.climbTimer = setTimeout((() => {
                if (!this.left && !this.me()?.inQuestion) {
                    ht(e).step = (s + 1) % t.length;
                    try {
                        this.drive()
                    } catch {}
                }
            }), rt[n] || 1400))
        }
        progressKey(e) {
            let t = [];
            for (let s of We) {
                let n = e && e[s];
                null != n && ("object" == typeof n ? t.push(s + ":" + ("number" == typeof n.size ? n.size : JSON.stringify(n).length)) : t.push(s + ":" + n))
            }
            return t.join("|")
        }
        nudge(e) {
            let t = pt.mode || "default",
                s = Je[t] || He,
                n = this.progressKey(e),
                a = Date.now();
            if (n !== this.lastProgressKey) return this.lastNudgeType && a - (this.lastNudgeAt || 0) < 4e3 && (Ke[t] = this.lastNudgeType, Ie(t + ": advance step learned -> " + this.lastNudgeType, "ok")), this.lastProgressKey = n, this.lastProgressAt = a, !1;
            if (a - (this.lastProgressAt || a) < 2500 || a - (this.lastNudgeAt || 0) < 1200) return !1;
            let r = null;
            if (Ke[t])
                for (let e of s)
                    if (e[0] === Ke[t]) {
                        r = e;
                        break
                    } if (!r) {
                let e = (Ve[t] || 0) % s.length;
                Ve[t] = e + 1, r = s[e]
            }
            let o = r[1] ? r[1](e, this) : {};
            return this.lastNudgeType = r[0], this.lastNudgeAt = a, this.nudgeStamp = (this.nudgeStamp || 0) + 1, Ie(t + ": nudging with " + r[0], "info"), this.send(r[0], o, {
                key: "nudge" + this.nudgeStamp
            }), !0
        }
        driveDefense(e, t) {
            if (t) return !1;
            let s = Number(e.round) || 1,
                n = Date.now();
            if (n - (this.manualAt || 0) < 3e4 || n - (this.defRoundAt || 0) < 2e3) return !1;
            this.defRoundAt = n, this.defDmg = (this.defDmg || 0) + 50 + Math.floor(80 * Math.random()) + 10 * s;
            let a = Je[pt.mode] || [];
            this.send("playerUpdateScore", {
                score: this.defDmg
            }, {
                key: "defScore"
            });
            let r = (i = "playerRoundComplete", a.filter((e => e[0] === i))[0]),
                o = r ? r[1](e, this) : {
                    round: s + 1
                };
            var i;
            for (let e of ["round"]) e in o && (o[e] = s + 1);
            for (let e of ["health"]) e in o && (o[e] = 100);
            for (let t of ["tokens", "coins"]) t in o && (o[t] = (Number(e.tokens || e.coins) || 0) + 3);
            for (let e of ["dmg", "totalDamage"]) e in o && (o[e] = this.defDmg);
            return this.send("playerRoundComplete", o, {
                key: "defRound"
            }), this.send("playerGetQuestions", {
                numQuestions: 3
            }, {
                key: "defQ"
            }), !0
        }
        foodPayload(e) {
            let t = {};
            try {
                if (e && "function" == typeof e.toJSON) return e.toJSON();
                for (let s of ["id", "name", "level", "quantity", "served", "prices", "profits", "isHappy", "hasPaid", "wasServed", "order", "food", "blook"]) {
                    let n = e && e[s];
                    void 0 !== n && (Array.isArray(n) ? t[s] = Array.from(n) : t[s] = n && "object" == typeof n ? n.name || n.id || void 0 : n)
                }
            } catch {}
            return t
        }
        driveCafe(e, t) {
            if (t) return !1;
            let s = e => {
                    if (!e) return [];
                    let t = [];
                    try {
                        if ("function" == typeof e.forEach && (e.forEach(((e, s) => t.push({
                                key: s,
                                value: e
                            }))), t.length)) return t
                    } catch {}
                    if ("number" == typeof e.length && !e.childType) return Array.from(e).map(((e, t) => ({
                        key: t,
                        value: e
                    })));
                    try {
                        return Object.keys(e).filter((e => !/^(childType|\$items|journal|_stream)$/.test(e))).map((t => ({
                            key: t,
                            value: e[t]
                        })))
                    } catch {
                        return []
                    }
                },
                n = s(e.foods).filter((e => e.value)),
                a = n.filter((e => Number(e.value.quantity) > 0)).sort(((e, t) => Number(e.value.level) - Number(t.value.level)));
            if (!a.length) {
                let e = n.slice().sort(((e, t) => Number(e.value.level) - Number(t.value.level)))[0];
                if (e) {
                    let t = Date.now();
                    if (t - (this.stockedAt || 0) > 2500) return this.stockedAt = t, this.send("playerBuyItem", {
                        item: this.foodPayload(e.value)
                    }, {
                        key: "cafeStock"
                    }), !0
                }
                return !1
            }
            let r = s(e.customers).filter((e => e.value && !e.value.wasServed))[0];
            if (!r) return !1;
            let o = r.value.id || r.key;
            if (this.orderedCustomer !== String(o)) return this.orderedCustomer = String(o), this.send("playerPlaceCustomerOrder", {
                customer: this.foodPayload(r.value)
            }, {
                key: "cafeOrder"
            }), !0;
            let i = a[0].value,
                u = i.name || a[0].key;
            return this.lastItem !== u ? (this.lastItem = u, this.send("playerBuyItem", {
                item: this.foodPayload(i)
            }, {
                key: "cafeItem"
            }), !0) : (this.lastItem = null, !1)
        }
        driveRush(e) {
            return "canChoose" === String(e.pendingAction || "") && (e.canGather ? this.send("playerActionSelect", {
                action: "gather"
            }, {
                key: "rushAct",
                stale: () => "canChoose" !== String(this.me()?.pendingAction || "")
            }) : this.send("playerActionSelect", {
                action: "defend"
            }, {
                key: "rushAct",
                stale: () => "canChoose" !== String(this.me()?.pendingAction || "")
            }), !0)
        }
        driveFish(e, t, s) {
            return this.catchPending > 0 && !s && (this.catchPending = 0, this.send("claimFish", {}, {
                key: "fishClaim"
            }), !0)
        }
        driveDinos(e) {
            let t = String(e.playerPhase || "").toUpperCase();
            if (!t || "QUESTION" === t) return !1;
            let s = e => e ? "function" == typeof e.toArray ? e.toArray() : "number" == typeof e.length ? Array.from(e) : [] : [];
            switch (t) {
                case "CHOOSE_ACTION":
                    return this.send("playerChooseAction", {
                        action: "EXCAVATE"
                    }, {
                        key: "dinoAct"
                    }), !0;
                case "EXCAVATE":
                case "EXCAVATE_CHEAT": {
                    let t = s(e.rocksContents).length || 3;
                    return this.send("playerExcavate", {
                        rock: Math.floor(Math.random() * t)
                    }, {
                        key: "dinoRock"
                    }), !0
                }
                case "AFTER_EXCAVATE":
                case "AFTER_EXCAVATE_CHEAT":
                case "AFTER_INVESTIGATE":
                    return this.send("playerDoneAction", {}, {
                        key: "dinoDone"
                    }), !0;
                case "INVESTIGATE": {
                    let t = s(e.investigationPool).filter((e => e && !e.wasSelected))[0];
                    return t && null != t.id ? this.send("playerInvestigate", {
                        playerId: t.id
                    }, {
                        key: "dinoInv"
                    }) : this.send("playerDoneAction", {}, {
                        key: "dinoDone"
                    }), !0
                }
                default:
                    return !1
            }
        }
        driveCrypto(e, t, s) {
            let n = e => e ? "function" == typeof e.toArray ? e.toArray() : "number" == typeof e.length ? Array.from(e) : [] : [],
                a = n(this.passwordOptions),
                r = n(a.length ? a : e.passwordOptionIndexes);
            if ("intro" === t || !e.hasChosenPassword && "question" !== t) {
                if (e.hasChosenPassword) return this.send("introComplete", {}, {
                    key: "intro"
                }), !0;
                if (r.length) {
                    let e = r[Math.floor(Math.random() * r.length)];
                    this.send("selectPasswordIndex", {
                        index: Number(e)
                    }, {
                        key: "password",
                        stale: () => !!this.me()?.hasChosenPassword
                    })
                } else this.send("requestPasswordOptions", {}, {
                    key: "password"
                });
                return !0
            }
            if ("prize" === t) return this.prizeSelected ? this.send("claimPrize", {
                skipHack: !1
            }, {
                key: "prize",
                stale: () => "prize" !== String(this.me()?.stage || "")
            }) : this.send("playerRequestPrize", {}, {
                key: "prize",
                stale: () => !!this.prizeSelected
            }), !0;
            if ("hack" === t || e.hackUnlocked) {
                let t = e.hackingPasswordIndexes,
                    s = t ? "function" == typeof t.toArray ? t.toArray() : Array.from(t) : [];
                return s.length ? this.send("submitPasswordGuess", {
                    passwordIndex: Number(s[Math.floor(Math.random() * s.length)])
                }, {
                    key: "guess"
                }) : this.send("requestHackPasswordOptions", {}, {
                    key: "guess"
                }), !0
            }
            return !!e.defensiveHackType && (this.send("completeDefensiveHack", {}, {
                key: "defend"
            }), !0)
        }
        pickTarget() {
            let e = null,
                t = -1;
            try {
                let s = this.room?.state?.players;
                s && "function" == typeof s.forEach && s.forEach(((s, n) => {
                    if (!s || n === this.name || s.sessionId === this.room.sessionId) return;
                    let a = Number(s.score) || 0;
                    a > t && (t = a, e = n)
                }))
            } catch {}
            e && this.send("swapOrTake", {
                targetUserId: e
            }, {
                key: "swap"
            })
        }
        powerTargets(e) {
            let t = [];
            try {
                this.room.state.players.forEach(((s, n) => {
                    t.length >= e || n === this.name || s.sessionId === this.room.sessionId || t.push(n)
                }))
            } catch {}
            return t
        }
        spendPowerUp(e) {
            let t = lt.has(e) ? {
                targets: this.powerTargets(3)
            } : {};
            this.send("playerClaimPowerUp", t, {
                key: "power",
                stale: () => !this.me()?.powerUp
            })
        }
        wake() {
            if (!this.left) {
                if (this.open && !this.answeredThis && this.answerDue && Date.now() >= this.answerDue) {
                    let e = this.open;
                    this.answerDue = 0;
                    try {
                        this.answer(e)
                    } catch {}
                }
                if (this.outbox && this.outbox.q.length && !this.outbox.busy) try {
                    this.outbox.pump()
                } catch {}
            }
        }
        onQuestion(e) {
            try {
                pt.lastRawQuestion = {
                    keys: Object.keys(e || {}),
                    json: JSON.stringify(e || {}).slice(0, 4e3)
                }
            } catch {}
            if (clearTimeout(this.closeTimer), clearTimeout(this.pullTimer), this.open = {
                    text: e?.text || e?.question?.text || "",
                    answers: e?.answers || e?.question?.answers || [],
                    number: e?.number,
                    at: Date.now()
                }, this.inQuestion = !0, this.answeredThis = !1, pt.questions++, pt.open = this.open, "manual" !== pt.answerMode) {
                let e = this.open;
                clearTimeout(this.answerTimer), this.answerDue = Date.now() + 350 + Math.floor(550 * Math.random()), this.answerTimer = setTimeout((() => {
                    if (!this.left && this.inQuestion) try {
                        this.answer(e)
                    } catch {}
                }), 350 + Math.floor(550 * Math.random()))
            }
        }
        answer(e) {
            if (!e || !e.answers?.length || "manual" === pt.answerMode) return;
            let t = vt(e),
                s = gt.get(t);
            if (s?.length) this.sendLive(e, s);
            else {
                if ("correct" === pt.answerMode) {
                    if (!yt.has(t)) return yt.add(t), void this.sendGuess(e, "probe");
                    this._waiting = e;
                    let s = wt.get(t) || [];
                    return s.push(this), wt.set(t, s), clearTimeout(this.waitTimer), void(this.waitTimer = setTimeout((() => {
                        let s = gt.get(t);
                        s?.length ? this.sendLive(e, s) : (yt.delete(t), this.sendGuess(e, "timeout"))
                    }), 900))
                }
                this.sendGuess(e, "random")
            }
        }
        sendLive(e, t) {
            let s = e.answers.find((e => t.some((t => Ct(t) === Ct(e)))));
            null != s ? (this.sendChoice(e, s, "live"), pt.served++) : this.sendGuess(e, "no-match")
        }
        sendGuess(e, t) {
            let s = e.answers[Math.floor(Math.random() * e.answers.length)];
            this.misses++, pt.misses++, this.sendChoice(e, s, t)
        }
        sendChoice(e, t, s) {
            this.pending.push({
                key: vt(e),
                text: e.text,
                answers: e.answers.slice(),
                sent: String(t),
                src: s
            }), this.pending.length > 6 && this.pending.shift(), this.answered++, this.answeredThis = !0, this.answeredAt = Date.now(), pt.answers++, this.send("playerAnswerQuestion", {
                answer: String(t)
            }, {
                key: "answer"
            })
        }
        onVerdict(e) {
            let t = Array.isArray(e?.correctAnswers) ? e.correctAnswers : null,
                s = this.pending.shift();
            if (t?.length && s?.key) {
                gt.set(s.key, t.slice()), yt.delete(s.key), pt.liveAnswers = gt.size, pt.lastServed = {
                    q: String(s.text || "").slice(0, 70),
                    correct: t.slice()
                };
                let e = wt.get(s.key) || [];
                wt.delete(s.key);
                for (let s of e) clearTimeout(s.waitTimer), !s.left && s._waiting && s.sendLive(s._waiting, t)
            }
            e?.isCorrect ? (this.correct++, pt.correct++) : e && "isCorrect" in e && (this.wrong++, pt.wrong++)
        }
        setBlook(e) {
            let t = String(e || "").trim().slice(0, 40);
            return !!t && (this.send("playerChangeBlook", {
                blook: t
            }, {
                key: "blook",
                priority: !0
            }), !0)
        }
        setScore(e) {
            let t = et[pt.mode];
            if (!t) return !1;
            let s = Math.max(0, Math.min(999999, Math.floor(Number(e) || 0)));
            return "play" === this.roomPhase() && (this.send(t, {
                score: s
            }, {
                key: "score",
                priority: !0
            }), !0)
        }
        upgrade() {
            let e = tt[pt.mode];
            return !!e && (this.send(e, {}, {
                key: "upgrade",
                priority: !0
            }), !0)
        }
        answerManual(e) {
            return !(!this.open || !this.open.answers) && (this.sendChoice(this.open, e, "manual"), !0)
        }
        leave() {
            this.left = !0, this.outbox.close(), clearTimeout(this.climbTimer), clearTimeout(this.waitTimer), clearTimeout(this.closeTimer);
            try {
                this.room.leave()
            } catch {}
            setTimeout((() => {
                try {
                    let e = this.room?.connection?.transport?.ws;
                    e && (e.close(), setTimeout((() => {
                        try {
                            e.terminate && e.terminate()
                        } catch {}
                    }), 800))
                } catch {}
            }), 50)
        }
    };

    function Nt() {
        let e = pt.mode;
        if (!e) return null;
        let t = ze[e] ? {
            ...ze[e]
        } : {
            pull: !0
        };
        for (let e of pt.bots) "prize" === e.stage && (t.prize = !0), ("swap" === e.stage || "take" === e.stage) && (t.swap = !0);
        let s = ["answer"];
        t.pull ? s.push("pull") : s.push("next"), t.prize && s.push("reveal", "claim"), t.swap && s.push("swap"), t.hack && s.push("hack", "guess"), t.power && s.push("power"), t.score && s.push("setScore"), t.upgrade && s.push("upgrade");
        for (let t of Ue[e] || []) s.indexOf(t) < 0 && s.push(t);
        for (let t of Object.keys(Xe[e] || {})) s.indexOf(t) < 0 && s.push(t);
        return {
            slug: e,
            name: Qe[e] || e,
            note: Ye[e] || null,
            selfPaced: !!t.pull,
            actions: s,
            caps: t
        }
    }

    function Pt() {
        let e = Nt();
        if (!e) return;
        let t = JSON.stringify(pt.modeInfo && pt.modeInfo.actions);
        pt.modeInfo = e, JSON.stringify(e.actions) !== t && Ie("mode actions: " + e.actions.join(", "))
    }

    function jt() {
        return pt.modeInfo && pt.modeInfo.actions || []
    }

    function Ot() {
        let e = Xe[pt.mode || ""] || {};
        return Object.keys(e)
    }
    async function Mt({
        pin: e,
        amount: t,
        prefix: s = "c",
        answerMode: n = "correct",
        mode: a,
        concurrency: r = 6
    }) {
        await mt(), await async function() {
            return Re || Le || (Le = (async () => {
                let e = globalThis.WebSocket;
                globalThis.WebSocket = je.default;
                try {
                    Re = await import(f("cheats/colyseus.mjs"))
                } finally {
                    globalThis.WebSocket = e
                }
                return Re
            })())
        }(), pt.game = "blooket", pt.pin = e, pt.mode = a || pt.mode || null, pt.answerMode = n, gt.clear(), yt.clear(), wt.clear(), pt.liveAnswers = 0, pt.lastServed = null, pt.joining = 0, pt.wanted = t, pt.joinMs = null;
        let o, i = Array.from({
                length: t
            }, ((e, t) => (e => "".concat(s).concat(e + 1).slice(0, 15))(t))),
            u = performance.now();
        Ie("joining ".concat(t, " as ").concat(s, "* (answer=").concat(n, ", ").concat(r, " at a time)"));
        try {
            o = await _t(e)
        } catch (e) {
            return pt.errors.push(String(e.message || e)), Ie(String(e.message || e), "err"), 0
        }
        let l = 0,
            c = !1,
            h = x.client || await E(),
            D = Math.max(1, Math.min(t, 10));
        x.pool = x.pool || [h];
        let d = x.pool;
        for (; d.length < D;) try {
            d.push(await v())
        } catch (e) {
            Ie("pool: only " + d.length + " connection(s) — " + String(e.message || e).slice(0, 60), "warn");
            break
        }
        Ie("fleet: " + d.length + " wisp connection(s) for " + t + " bot(s)", "info");
        return await Promise.all(Array.from({
            length: Math.min(r, i.length)
        }, (async () => {
            for (; l < i.length;) {
                let s = l,
                    n = i[l++],
                    a = d[s % d.length];
                pt.joining++;
                try {
                    let s = null,
                        r = null;
                    for (let t = 1; t <= 4 && !s; t++) {
                        let i, u = n;
                        try {
                            i = await Tt({
                                pin: e,
                                name: u,
                                hs: o,
                                client: a
                            })
                        } catch (t) {
                            if (c || !/refused|action|matchmake/i.test(String(t.message))) throw t;
                            c = !0, o = await _t(e), i = await Tt({
                                pin: e,
                                name: u,
                                hs: o,
                                client: a
                            })
                        }
                        let {
                            seat: l,
                            regionHost: h,
                            authToken: D,
                            cookies: d
                        } = i, p = String(h || "").split(".")[0];
                        p && p !== pt.mode && (pt.mode = p, Pt());
                        let m = {
                                ...l,
                                sessionId: l.sessionId,
                                room: {
                                    ...l,
                                    ...l.room || {}
                                }
                            },
                            f = new Re.Client("wss://".concat(l.publicAddress));
                        d && D && (globalThis.__wsCookies = globalThis.__wsCookies || {}, globalThis.__wsCookies[D] = d);
                        let g = f.buildEndpoint.bind(f);
                        f.buildEndpoint = (e, t) => {
                            let s = g(e, t);
                            return D ? s + "&_authToken=" + encodeURIComponent(D) : s
                        };
                        try {
                            y(a), s = await Promise.race([f.consumeSeatReservation(m), new Promise(((e, t) => setTimeout((() => t(new Error("socket refused (no join within 30s)"))), 3e4)))]), w()
                        } catch (e) {
                            if (w(), r = e, !/socket refused/.test(String(e.message))) throw e;
                            try {
                                f.close()
                            } catch {}
                            t < 4 && Ie("".concat(n, ": address mismatch, retrying (").concat(t, "/4)"), "warn")
                        }
                    }
                    if (!s) throw r || new Error("socket refused after retries");
                    let i = new qt(n, s);
                    It(i), pt.bots.push(i), pt.gameId || (pt.gameId = s?.state?.gameId || null), Ie("".concat(n, ": joined (").concat(pt.bots.length, "/").concat(t, ")"), "ok")
                } catch (e) {
                    let t = "".concat(n, ": ").concat(String(e.message || e).slice(0, 120));
                    pt.errors.push(t), Ie(t, "err")
                } finally {
                    pt.joining--
                }
            }
        }))), pt.joinMs = Math.round(performance.now() - u), Pt(), Rt || (globalThis.__cheatsWakeInstalled || (globalThis.__cheatsWakeInstalled = !0, globalThis.__cheatsWake = () => {
            for (let e of pt.bots)
                if (!e.left) try {
                    e.wake()
                } catch {}
        }), Rt = setInterval((() => {
            for (let e of pt.bots)
                if (!e.left) try {
                    e.drive()
                } catch {}
        }), 1500)), Ie("fleet ".concat(pt.bots.length, "/").concat(t, " in ").concat(pt.joinMs, " ms"), pt.bots.length ? "ok" : "err"), pt.bots.length
    }

    function It(e) {
        let t = e.room;
        return t.onMessage("*", ((t, s) => {
            pt.inbound[t] = (pt.inbound[t] || 0) + 1, "passwordOptions" === t ? e.passwordOptions = s && (s.options || s) || s : "passwordSelectionConfirmed" === t ? e.passwordConfirmed = !0 : "prizeSelected" === t ? e.prizeSelected = s : "fishCaught" === t && (e.catchPending = (e.catchPending || 0) + 1), "showQuestion" === t ? e.onQuestion(s) : "answerResult" === t && e.onVerdict(s)
        })), t.onStateChange((() => {
            e.stateChanges = (e.stateChanges || 0) + 1, pt.liveAnswers = gt.size;
            let t = Date.now();
            if (!(t - (e.lastDrive || 0) < 80)) {
                e.lastDrive = t;
                try {
                    e.drive()
                } catch {}
            }
        })), t.onLeave(((t, s) => {
            e.left = !0, e.leaveCode = t, pt.errors.push("".concat(e.name, ": left code=").concat(t, " ").concat(s ? String(s).slice(0, 40) : ""))
        })), t.onError(((t, s) => pt.errors.push("".concat(e.name, ": room ").concat(t, " ").concat(s || "")))), e
    }
    var Rt = null;

    function Lt() {
        for (let e of pt.bots) e.leave();
        pt.bots = [], pt.open = null, Ie("kicked all", "warn")
    }

    function Qt(e) {
        let t = pt.bots.find((t => t.name === e));
        return !!t && (t.leave(), pt.bots = pt.bots.filter((e => e !== t)), Ie("kicked ".concat(e), "warn"), !0)
    }

    function zt(e) {
        return pt.bots.find((t => t.name === e)) || null
    }

    function Ut(e) {
        let t = pt.bots.find((t => t.name === e));
        if (!t) return null;
        let s = t.me() || {},
            n = {
                name: t.name,
                left: !!t.left,
                answered: t.answered || 0,
                correct: t.correct || 0,
                wrong: t.wrong || 0,
                bail: t.bail || null
            };
        for (let e of Object.keys(s)) {
            if (/^(x|y|width|height|spriteName|bannerUrl|ownedBlooks|questionMasteries|journal|\$items|childType|_stream)$/.test(e)) continue;
            let t = s[e];
            n[e] = t && "object" == typeof t ? "number" == typeof t.size ? t.size : void 0 : t
        }
        return n
    }

    function Gt(e, t) {
        let s = pt.bots.filter((e => !e.left));
        if (!s.length) return {
            ok: 0,
            failed: 0,
            note: "no bots"
        };
        let n = 0,
            a = Xe[pt.mode] || {};
        for (let r of s) {
            let s = !1;
            if (a[e]) {
                let o = a[e],
                    i = r.me() || {},
                    u = {};
                try {
                    u = o.val(i, t) || {}
                } catch {
                    u = null
                }
                u && (r.manualAt = Date.now(), s = r.send(o.msg, u, {
                    key: "cheat:" + e,
                    priority: !0
                }), s && n++)
            } else {
                switch (e) {
                    case "pull": {
                        let {
                            type: e
                        } = Dt(pt.mode || "default");
                        s = r.send(e, at[e] || {}, {
                            key: "pull"
                        });
                        break
                    }
                    case "next":
                        s = r.send("playerAnswerNext", {}, {
                            key: "next"
                        });
                        break;
                    case "reveal":
                        s = r.send("revealPrize", {}, {
                            key: "prize"
                        });
                        break;
                    case "claim":
                        s = r.send("claimPrize", {}, {
                            key: "prize"
                        });
                        break;
                    case "swap":
                        r.pickTarget(), s = !0;
                        break;
                    case "hack":
                        s = r.send("requestHackPasswordOptions", {}, {
                            key: "guess"
                        });
                        break;
                    case "guess":
                        s = r.send("submitPasswordGuess", {
                            passwordIndex: Number(t) || 0
                        }, {
                            key: "guess"
                        });
                        break;
                    case "power": {
                        let e = r.me();
                        e && e.powerUp && (r.spendPowerUp(e.powerUp), s = !0);
                        break
                    }
                    case "setScore":
                        s = r.setScore(t);
                        break;
                    case "upgrade":
                        s = r.upgrade();
                        break;
                    default: {
                        let n = Ge[e];
                        s = !!n && r.send(n[0], n[1] && n[1](t, r) || {}, {
                            key: e
                        })
                    }
                }
                s && n++
            }
        }
        return {
            ok: n,
            failed: s.length - n
        }
    }

    function Jt(e, t, s) {
        let n = pt.bots.find((t => t.name === e && !t.left));
        if (!n) return !1;
        let a = Xe[pt.mode] || {};
        if (a[t]) {
            let e = a[t],
                r = n.me() || {};
            if (e.skip && e.skip(r, s)) return !0;
            let o = {};
            try {
                o = e.val(r, s) || {}
            } catch {
                return !1
            }
            e.seq || (n.manualAt = Date.now()), "defense" === e.seq && n.send("playerUpdateScore", {
                score: Number(r.score) || 0
            }, {
                key: "cheat:dscore",
                priority: !0
            });
            let i = n.send(e.msg || "playerRoundComplete", o, {
                key: "cheat:" + t,
                priority: !0
            });
            if ("defense" === e.seq && n.send("playerGetQuestions", {
                    numQuestions: 3
                }, {
                    key: "cheat:dq",
                    priority: !0
                }), i && e.skip) {
                let a = pt.mode,
                    r = 0,
                    o = () => {
                        if (pt.mode !== a || n.left) return;
                        let i = n.me() || {};
                        if (e.skip(i, s) || ++r > 80) return;
                        let u = {};
                        try {
                            u = e.val(i, s) || {}
                        } catch {
                            return
                        }
                        "defense" === e.seq && n.send("playerUpdateScore", {
                            score: Number(i.score) || 0
                        }, {
                            key: "cheat:dscore",
                            priority: !0
                        }), n.send(e.msg || "playerRoundComplete", u, {
                            key: "cheat:" + t,
                            priority: !0
                        }), "defense" === e.seq && n.send("playerGetQuestions", {
                            numQuestions: 3
                        }, {
                            key: "cheat:dq",
                            priority: !0
                        }), setTimeout(o, 800)
                    };
                setTimeout(o, 800)
            }
            return i
        }
        switch (t) {
            case "pull": {
                let {
                    type: e
                } = Dt(pt.mode || "default");
                return n.send(e, at[e] || {}, {
                    key: "pull"
                })
            }
            case "next":
                return n.send("playerAnswerNext", {}, {
                    key: "next"
                });
            case "reveal":
                return n.send("revealPrize", {}, {
                    key: "prize"
                });
            case "claim":
                return n.send("claimPrize", {}, {
                    key: "prize"
                });
            case "swap":
                return n.pickTarget(), !0;
            case "hack":
                return n.send("requestHackPasswordOptions", {}, {
                    key: "guess"
                });
            case "guess":
                return n.send("submitPasswordGuess", {
                    passwordIndex: Number(s) || 0
                }, {
                    key: "guess"
                });
            case "power": {
                let e = n.me();
                return !(!e || !e.powerUp) && (n.spendPowerUp(e.powerUp), !0)
            }
            case "setScore":
                return n.setScore(s);
            case "upgrade":
                return n.upgrade();
            case "setBlook":
                return Wt(e, s);
            case "send": {
                let e = String(s || "").trim(),
                    t = e.indexOf(" "),
                    a = t < 0 ? e : e.slice(0, t),
                    r = {};
                if (t > 0) try {
                    r = JSON.parse(e.slice(t + 1))
                } catch {
                    return !1
                }
                return !!a && n.send(a, r, {
                    key: "manual"
                })
            }
            default: {
                let e = Ge[t];
                return !!e && n.send(e[0], e[1] && e[1](s, n) || {}, {
                    key: t
                })
            }
        }
    }

    function Ht(e, t) {
        let s = null == t ? null : Ct(String(t)),
            n = 0,
            a = 0;
        for (let t of pt.bots) !t.left && t.open && (null === s || Ct(String(t.open.text || "")) === s) ? t.answeredThis ? a++ : t.answerManual(e) && n++ : a++;
        return {
            ok: n,
            skipped: a
        }
    }

    function Wt(e, t) {
        let s = zt(e);
        return !!s && s.setBlook(t)
    }

    function Kt(e, t) {
        let s = zt(e);
        return !!s && s.setScore(t)
    }

    function Vt(e) {
        let t = zt(e);
        return !!t && t.upgrade()
    }

    function Xt() {
        let e = Nt();
        return pt.modeInfo = e, {
            transport: pt.transportSource,
            game: pt.game,
            pin: pt.pin,
            mode: pt.mode,
            modeInfo: e,
            answerMode: pt.answerMode,
            bots: pt.bots.filter((e => !e.left)).length,
            joining: pt.joining,
            wanted: pt.wanted,
            joinMs: pt.joinMs,
            questions: pt.questions,
            answers: pt.answers,
            correct: pt.correct,
            wrong: pt.wrong,
            misses: pt.misses,
            accuracy: pt.answers ? Math.round(pt.correct / pt.answers * 1e3) / 10 : null,
            keyScope: "live",
            keySize: gt.size,
            served: pt.served,
            lastServed: pt.lastServed,
            lastRawQuestion: pt.lastRawQuestion,
            inbound: {
                ...pt.inbound
            },
            errors: pt.errors.slice(-12),
            open: pt.open ? {
                text: pt.open.text,
                answers: pt.open.answers,
                number: pt.open.number
            } : null,
            roster: pt.bots.filter((e => !e.left)).map((e => {
                let t = e.me();
                return {
                    name: e.name,
                    answered: e.answered,
                    correct: e.correct,
                    wrong: e.wrong,
                    stage: e.stage ?? null,
                    phase: t ? String(t.phase || "") : null,
                    score: t && Number(t.score) || 0,
                    blook: t && t.blook || "",
                    powerUp: t && t.powerUp || null,
                    inQuestion: !!e.inQuestion
                }
            }))
        }
    }

    function $t(e, t) {
        let s = pt.bots[pt.bots.length - 1];
        return s ? {
            queued: s.send(e, t || {}, {
                key: "dbg"
            }),
            q: s.outbox.q.map((e => e.type)),
            busy: !!s.outbox.busy
        } : "no bots"
    }

    function Zt() {
        return pt.bots.map((e => {
            let t = e.me(),
                s = {};
            if (t) try {
                for (let e of Object.keys(t)) s[e] = t[e]
            } catch {}
            let n = null;
            try {
                let t = e.room && e.room.state;
                if (t) {
                    let s = [];
                    for (let e of Object.keys(t)) s.push(e);
                    let a = null;
                    try {
                        let e = t.players;
                        e && (a = [], "function" == typeof e.forEach ? e.forEach(((e, t) => {
                            a.length < 12 && a.push(String(t))
                        })) : e.keys && (a = [...e.keys()].slice(0, 12)))
                    } catch (e) {
                        a = "err:" + String(e).slice(0, 40)
                    }
                    n = {
                        stateKeys: s.slice(0, 14),
                        playerKeys: a,
                        myName: e.name,
                        sessionId: e.room && e.room.sessionId,
                        stateChanges: e.stateChanges || 0
                    }
                }
            } catch (e) {
                n = {
                    err: String(e).slice(0, 60)
                }
            }
            if (!n) try {
                n = {
                    noState: !0,
                    roomKeys: e.room ? Object.keys(e.room).slice(0, 16) : null,
                    hasSerializer: !(!e.room || !e.room.serializer),
                    stateChanges: e.stateChanges || 0,
                    sessionId: e.room && e.room.sessionId
                }
            } catch (e) {
                n = {
                    err2: String(e).slice(0, 60)
                }
            }
            let a = null;
            if (t) try {
                a = {
                    hasMe: !0,
                    inQuestion: t.inQuestion,
                    stage: t.stage,
                    phase: t.phase,
                    score: t.score,
                    blook: t.blook,
                    inTutorial: t.inTutorial,
                    keys: Object.keys(t).length
                }
            } catch (e) {
                a = {
                    hasMe: !0,
                    err: String(e).slice(0, 60)
                }
            }
            return {
                name: e.name,
                fields: s,
                stage: e.stage,
                inQuestion: e.inQuestion,
                probe: a,
                stateProbe: n,
                bail: e.bail || null,
                leaveCode: e.leaveCode ?? null,
                left: !!e.left,
                outbox: e.outbox ? {
                    q: e.outbox.q.map((e => e.type)),
                    busy: !!e.outbox.busy,
                    closed: !!e.outbox.closed,
                    dropped: e.outbox.dropped,
                    lastError: e.outbox.lastError || null
                } : null
            }
        }))
    }
    var Yt = c(qe(), 1),
        es = e => new Promise((t => setTimeout(t, e)));

    function ts(e) {
        if (e && e.numberOfChoices) return e.numberOfChoices;
        let t = e && (e.gameBlockType || e.type);
        return "open_ended" === t || "word_cloud" === t || "content" === t || "slider" === t || "pin_it" === t || "drop_pin" === t ? 0 : "true_false" === t ? 2 : 4
    }
    var ss = ["yes", "no", "blue", "42", "maybe"];
    var ns = class {
            constructor(e, t) {
                this.fleet = e, this.name = t, this.client = null, this.state = "joining", this.answered = 0, this.errors = 0, this.lastAnswer = null, this.inQuestion = !1, this.answerMode = e.answerMode
            }
            note(e, t) {
                this.fleet.log("".concat(this.name, ": ").concat(e), t)
            }
            async join(e) {
                let t = new Yt.default;
                this.client = t, t.loggingMode = !1;
                let s = e => (...t) => {
                    try {
                        e(...t)
                    } catch (e) {
                        this.errors++, this.fleet.log("".concat(this.name, ": ").concat(e && e.message || e), "err")
                    }
                };
                return t.on("Joined", s((e => {
                    this.state = "joined", e && e.gameMode && (this.fleet.gameMode = e.gameMode), this.note("joined" + (e && e.gameMode ? " (" + e.gameMode + ")" : ""));
                    try {
                        let e = new t.classes.LiveRequestData(t);
                        t._send(e).catch((() => {}))
                    } catch {}
                }))), t.on("HandshakeFailed", s((e => {
                    this.state = "gone", this.note("handshake failed" + (e && e.errorCode ? " " + e.errorCode : ""), "err")
                }))), t.on("QuestionReady", s((e => this.onQuestion(e, "ready")))), t.on("QuestionStart", s((e => this.onQuestion(e, "start")))), t.on("QuestionEnd", s((e => {
                    this.inQuestion = !1, this.fleet.lastReveal = Array.isArray(e && e.correctChoices) ? e.correctChoices : null
                }))), t.on("Disconnect", s((e => {
                    this.state = "gone", this.note("disconnected: " + e, "err")
                }))), await Promise.race([t.join(String(e), this.name), new Promise(((e, t) => setTimeout((() => t(new Error("no handshake within 20s (game already started, or pin closed)"))), 2e4)))]), "joined" === this.state
            }
            onQuestion(e, t) {
                this.inQuestion = !0, this.questionAt = Date.now();
                let s = ts(e);
                if (this.lastChoices = s, this.fleet.onQuestion({
                        text: e && (e.question || e.text) || null,
                        type: e && (e.gameBlockType || e.type) || null,
                        choices: s,
                        phase: t
                    }), this.lastType = e && (e.gameBlockType || e.type) || "quiz", "start" !== t || "manual" === this.answerMode) return;
                let n = function(e) {
                    let t = e && (e.gameBlockType || e.type) || "quiz",
                        s = ts(e);
                    switch (t) {
                        case "multiple_select_quiz":
                        case "multiple_select_poll": {
                            let e = Math.max(2, s || 4),
                                t = [];
                            for (let s = 0; s < e; s++) Math.random() < .5 && t.push(s);
                            return t.length || t.push(Math.floor(Math.random() * e)), t
                        }
                        case "jumble": {
                            let e = [0, 1, 2, 3];
                            for (let t = e.length - 1; t > 0; t--) {
                                let s = Math.floor(Math.random() * (t + 1)),
                                    n = e[t];
                                e[t] = e[s], e[s] = n
                            }
                            return e
                        }
                        case "open_ended":
                        case "word_cloud":
                        case "brainstorming":
                            return ss[Math.floor(Math.random() * ss.length)];
                        case "slider": {
                            let t = e && e.choiceRange;
                            if (t && Number.isFinite(Number(t.start)) && Number.isFinite(Number(t.end))) {
                                let e = Number(t.start),
                                    s = Number(t.end);
                                return Math.round(e + Math.random() * (s - e))
                            }
                            return 2
                        }
                        case "content":
                        case "feedback":
                        case "nps":
                        case "survey":
                        case "pin_it":
                        case "drop_pin":
                            return null;
                        default:
                            return Math.floor(Math.random() * Math.max(2, s))
                    }
                }(e);
                null !== n && this.submit(n, s || 1)
            }
            async submit(e, t) {
                let s = this.client;
                if (!s || !s.classes || !s.classes.LiveQuestionAnswer) return this.errors++, this.note("answer class missing", "err"), !1;
                let n = new s.classes.LiveQuestionAnswer(s, e),
                    a = Date.now() - (this.questionAt || 0),
                    r = Math.max(0, 300 + 900 * Math.random() - a);
                r > 0 && await es(r);
                try {
                    return s._send(n).catch((() => {})), this.answered++, this.lastAnswer = e, this.fleet.onAnswer(this, e), this.note("answered ".concat(e, " of ").concat(t)), !0
                } catch (e) {
                    return this.errors++, this.note("answer failed: " + (e && (e.description || e.message) || e), "err"), !1
                }
            }
            answer(e) {
                return this.submit(Math.floor(Math.random() * e), e)
            }
            async answerManual(e) {
                return !!this.inQuestion && this.submit(e, this.lastChoices || 4)
            }
            leave() {
                this.state = "left";
                try {
                    this.client.leave()
                } catch {}
                try {
                    this.client.socket && this.client.socket.close && this.client.socket.close()
                } catch {}
            }
        },
        as = class {
            constructor({
                onLog: e,
                onState: t
            } = {}) {
                this.bots = [], this.logs = [], this.answerMode = "random", this.pin = null, this.questions = 0, this.answers = 0, this.openQuestion = null, this.lastReveal = null, this.onLog = e || (() => {}), this.onState = t || (() => {})
            }
            log(e, t = "info") {
                this.logs.push({
                    msg: e,
                    kind: t,
                    at: Date.now()
                }), this.logs.length > 400 && this.logs.shift(), this.onLog(e, t)
            }
            onQuestion(e) {
                this.questions++, this.openQuestion = e, this.onState()
            }
            onAnswer(e, t) {
                this.answers++, e.lastAnswer = t, this.onState()
            }
            async join({
                pin: e,
                amount: t,
                prefix: s = "k",
                answerMode: n = "random",
                concurrency: a = 4
            }) {
                this.pin = String(e), this.answerMode = n;
                let r = Math.max(1, Math.min(44, Number(t) || 1)),
                    o = e => "".concat(s).concat(e + 1).slice(0, 15);
                this.log("joining ".concat(r, " to kahoot ").concat(e, " as ").concat(s, "* (").concat(a, " at a time)"));
                let i = 0,
                    u = 0;
                await Promise.all(Array.from({
                    length: Math.min(a, r)
                }, (async () => {
                    for (; i < r;) {
                        let e = i++,
                            t = o(e),
                            s = new ns(this, t);
                        this.bots.push(s);
                        try {
                            await s.join(this.pin), u++, this.log("".concat(t, ": joined (").concat(u, "/").concat(r, ")"), "ok")
                        } catch (e) {
                            s.state = "gone", s.errors++, this.log("".concat(t, ": ").concat(e && (e.description || e.message) || e), "err")
                        }
                        await es(180 + 140 * Math.random()), this.onState()
                    }
                })));
                let l = this.bots.filter((e => "joined" === e.state)).length;
                return this.log("fleet ".concat(l, "/").concat(r)), this.onState(), l
            }
            roster() {
                return this.bots.map((e => ({
                    name: e.name,
                    state: e.state,
                    answered: e.answered,
                    last: e.lastAnswer,
                    errors: e.errors
                })))
            }
            kickAll() {
                for (let e of this.bots) e.leave();
                this.bots = [], this.onState()
            }
            kick(e) {
                let t = this.bots.find((t => t.name === e));
                t && (t.leave(), this.bots = this.bots.filter((e => e !== t)), this.onState())
            }
            snapshot() {
                return {
                    game: "kahoot",
                    pin: this.pin,
                    bots: this.bots.filter((e => "joined" === e.state)).length,
                    questions: this.questions,
                    answers: this.answers,
                    open: this.openQuestion,
                    reveal: this.lastReveal,
                    gameMode: this.gameMode || null,
                    types: this.bots.filter((e => "joined" === e.state)).reduce(((e, t) => {
                        let s = t.lastType || "quiz";
                        return e[s] = (e[s] || 0) + 1, e
                    }), {}),
                    roster: this.roster()
                }
            }
        };
    globalThis.Buffer && globalThis.Buffer.__cheatsShim ? globalThis.Buffer : (Ne.__cheatsShim = !0, globalThis.Buffer = Ne),
        function() {
            "use strict";
            if (!window.__cheats) {
                var e = function(e) {
                        return document.getElementById(e)
                    },
                    t = null,
                    s = null,
                    n = "manual",
                    a = 10,
                    r = "bot",
                    o = "",
                    i = null,
                    u = !1,
                    l = null,
                    c = "",
                    h = {
                        kahoot: "Kahoot Flooder",
                        blooket: "Blooket Flooder"
                    },
                    D = {
                        kahoot: 44,
                        blooket: 60
                    },
                    d = {
                        pull: "Pull question",
                        next: "Next",
                        reveal: "Open chest",
                        claim: "Claim",
                        swap: "Swap / Take",
                        hack: "Hack",
                        guess: "Guess password",
                        power: "Use power-up",
                        setScore: "Set score",
                        upgrade: "Upgrade",
                        madeChoice: "Pick blook",
                        startGame: "Start map",
                        roundComplete: "Finish round",
                        abilityUpgrade: "Upgrade ability",
                        setXp: "Set XP",
                        requestPrize: "Roll prize",
                        buyItem: "Buy item",
                        foodUpgrade: "Upgrade food",
                        placeCustomerOrder: "Place order",
                        promptQuestion: "Prompt question",
                        cheat: "Cheat",
                        chooseAction: "Choose action",
                        doneAction: "Done action",
                        excavate: "Excavate",
                        investigate: "Investigate",
                        actionSelect: "Select action",
                        setRound: "Set round",
                        setTokens: "Set tokens",
                        setCoins: "Set coins",
                        setHealth: "Set health",
                        maxTowers: "Max towers",
                        setCash: "Set cash",
                        makeChoice: "Pick blook",
                        setXp: "Set XP",
                        nextLevel: "Next level",
                        upgradeAbility: "Upgrade ability",
                        maxCurrentAbilities: "Max abilities",
                        setPassword: "Set password",
                        autoGuess: "Auto guess",
                        setDefense: "Defend",
                        gather: "Gather",
                        stockFood: "Stock food",
                        claimFish: "Claim fish",
                        frenzy: "Frenzy",
                        revealPrize: "Reveal prize",
                        claimPrize: "Claim prize",
                        excavate: "Excavate",
                        makeChoiceOnce: "Pick blook",
                        spamBuyBlooks: "Buy blooks"
                    },
                    p = {
                        manual: "You pick each answer.",
                        random: "Bots answer at random.",
                        correct: "Bots answer with the game's own verdict, served live."
                    },
                    m = {
                        score: "score",
                        gold: "gold",
                        coins: "coins",
                        tokens: "tokens",
                        xp: "xp",
                        level: "level",
                        blook: "avatar",
                        stage: "stage",
                        powerUp: "power-up",
                        powerUpProgress: "power-up",
                        questionsCorrect: "correct",
                        answeredQuestions: "answered",
                        isShielded: "shield",
                        numPowerupsActivated: "used",
                        teamId: "team",
                        inQuestion: "in question",
                        phase: "phase"
                    },
                    f = ["score", "gold", "coins", "tokens", "level", "xp", "questionsCorrect", "blook", "stage", "powerUpProgress", "phase"],
                    g = new Map;
                window.__cheats = {
                    show: j,
                    hide: function() {},
                    version: 4,
                    start: B,
                    kick: _,
                    setMode: S,
                    snapshot: T,
                    transportSource: function() {
                        return "blooket" === s ? Xt().transport : x.source
                    },
                    api: {
                        blooket: Pe,
                        fleet: function() {
                            return i
                        },
                        kahoot: {
                            Fleet: as
                        },
                        kickBot: function(e) {
                            return "kahoot" === s ? !!i && i.kick(e) : Qt(e)
                        },
                        debugBots: function() {
                            return Zt ? Zt() : null
                        },
                        debugSend: function(e, t) {
                            return $t ? $t(e, t) : null
                        },
                        bot: function(e) {
                            return Ut ? Ut(e) : null
                        },
                        bots: function() {
                            return Xt().roster
                        },
                        kick: function(e) {
                            return Qt(e)
                        },
                        kickAll: function() {
                            return Lt()
                        },
                        act: function(e, t, s) {
                            return Jt(e, t, s)
                        },
                        send: function(e, t, s) {
                            return Jt(e, "send", t + " " + JSON.stringify(s || {}))
                        },
                        modeActions: function() {
                            return jt()
                        }
                    }
                }, j(), setInterval((function() {
                    t && t.classList.contains("open") && "live" === w() && q()
                }), 700)
            }

            function y(s) {
                t && (t.dataset.view = s);
                var n = e("chScroll");
                n && (n.scrollTop = 0)
            }

            function w() {
                return t && t.dataset.view || "list"
            }

            function C(t, s) {
                var n = e("chNote");
                n && (n.textContent = t || "", n.className = "ch-note" + (t ? " show" : "") + (s ? " err" : ""))
            }

            function v(t) {
                var s = e("chSetupHint");
                s && (s.textContent = t || "")
            }

            function k(t) {
                if ("kahoot" === t || "blooket" === t) {
                    s = t;
                    var a = e("chSetupTitle");
                    a && (a.textContent = h[t]);
                    var o = e("chAutoSetup");
                    if (o) {
                        for (var i = o.querySelectorAll("[data-auto]"), u = 0; u < i.length; u++) {
                            var l = i[u],
                                c = "correct" === l.getAttribute("data-auto") && "kahoot" === t;
                            l.hidden = c, l.classList.toggle("on", !c && l.getAttribute("data-auto") === n)
                        }
                        "kahoot" === t && "correct" === n && (n = "manual", b())
                    }
                    var d = e("chRange");
                    d && (d.max = String(D[t]), Number(d.value) > D[t] && (d.value = String(D[t]))), F(Number(d && d.value) || 10);
                    var p = e("chPin");
                    if (p) {
                        p.value = "";
                        try {
                            p.focus()
                        } catch {}
                    }
                    v("Bots join as " + r + "1, " + r + "2…"), y("setup")
                }
            }

            function F(t) {
                a = Math.max(1, Math.min(D[s] || 60, t || 1));
                var n = e("chAmount");
                n && (n.textContent = String(a));
                var r = e("chRange");
                r && Number(r.value) !== a && (r.value = String(a))
            }

            function b() {
                for (var t = [e("chAutoSetup"), e("chAuto")], s = 0; s < t.length; s++)
                    if (t[s])
                        for (var a = t[s].querySelectorAll("[data-auto]"), r = 0; r < a.length; r++) a[r].classList.toggle("on", a[r].getAttribute("data-auto") === n);
                var o = e("chAutoHint");
                o && (o.textContent = p[n] || "")
            }

            function S(e) {
                "correct" === e && "kahoot" === s || "manual" !== e && "random" !== e && "correct" !== e || (n = e, b(), i && (i.answerMode = e), ft(e))
            }

            function A() {
                var t = e("chBack");
                t && t.addEventListener("click", (function() {
                    y("list")
                }));
                var n = e("chRange");
                n && n.addEventListener("input", (function() {
                    F(Number(n.value))
                }));
                var o = e("chMinus");
                o && o.addEventListener("click", (function() {
                    F(a - 1)
                }));
                var u = e("chPlus");
                u && u.addEventListener("click", (function() {
                    F(a + 1)
                }));
                var c = e("chPrefix");
                c && c.addEventListener("input", (function() {
                    v("Bots join as " + (r = String(c.value || "bot").replace(/[^\w-]/g, "").slice(0, 5) || "bot") + "1, " + r + "2…")
                }));
                for (var h = [e("chAutoSetup"), e("chAuto")], D = 0; D < h.length; D++) h[D] && h[D].addEventListener("click", (function(e) {
                    var t = e.target && e.target.closest ? e.target.closest("[data-auto]") : null;
                    t && S(t.getAttribute("data-auto"))
                }));
                var p = e("chStart");
                p && p.addEventListener("click", B);
                var m = e("chKickAll");
                m && m.addEventListener("click", _);
                var f = e("chActionGrid");
                f && f.addEventListener("click", (function(t) {
                    var s = t.target && t.target.closest ? t.target.closest("[data-op]") : null;
                    s && function(t) {
                        var s = ((e("chValue") || {}).value || "").trim(),
                            n = "" === s ? void 0 : /^-?\d+$/.test(s) ? Number(s) : s;
                        try {
                            var a = Gt(t, n);
                            C((d[t] || t) + ": " + a.ok + "/" + (a.ok + a.failed) + " bots")
                        } catch (e) {
                            C((d[t] || t) + " failed: " + (e && e.message || e), !0)
                        }
                    }(s.getAttribute("data-op"))
                }));
                var g = e("chBotClose");
                g && g.addEventListener("click", (function() {
                    l = null, q()
                }));
                var w = e("chBotBlookSet");
                w && w.addEventListener("click", (function() {
                    var t = ((e("chBotBlook") || {}).value || "").trim();
                    if (l) {
                        if (!t) return void C("Type an avatar name first.", !0);
                        Wt(l, t) ? C("Avatar changed to " + t + ".") : C("That bot is gone.", !0), q()
                    }
                }));
                var k = e("chBotScoreSet");
                k && k.addEventListener("click", (function() {
                    var t = ((e("chBotScore") || {}).value || "").trim();
                    if (l) {
                        if (!/^\d{1,7}$/.test(t)) return void C("Score must be a whole number, 0 to 999999.", !0);
                        Kt(l, Number(t)) ? C("Score set to " + t + ".") : C("This mode has no score setter, or the game is not playing yet.", !0), q()
                    }
                }));
                var b = e("chBotUpgrade");
                b && b.addEventListener("click", (function() {
                    l && (Vt(l) ? C("Upgraded.") : C("This mode has no upgrade action.", !0))
                })), P("chBotKick", "button", "chBot", "ch-kick", "Kick this bot"), P("chBotActions", "div", "chBot", "ch-bot-actions"), P("chBotValue", "input", "chBot", "ch-bot-value");
                var E = e("chBotKick");
                E && E.addEventListener("click", (function() {
                    if (l) {
                        var e = l;
                        ("kahoot" === s ? !(!i || !i.kick(e)) : Qt(e)) ? C("Kicked " + e + "."): C("That bot is already gone.", !0), l = null, q()
                    }
                }));
                var A = e("chBotActions");
                A && A.addEventListener("click", (function(t) {
                    var s = t.target && t.target.closest ? t.target.closest("[data-bop]") : null;
                    if (s && l) {
                        var n = s.getAttribute("data-bop"),
                            a = ((e("chBotValue") || {}).value || "").trim(),
                            r = "" === a ? void 0 : /^-?\d+$/.test(a) ? Number(a) : a,
                            o = Jt(l, n, r);
                        C((d[n] || n) + " on " + l + ": " + (o ? "sent" : "failed"), !o)
                    }
                }))
            }

            function B() {
                if (!u) {
                    var t = e("chPin");
                    if ((o = String(t && t.value || "").replace(/\D/g, "")).length < 4) return void v("Enter the game PIN from the host screen.");
                    u = !0, l = null;
                    var c = e("chStart");
                    c && (c.disabled = !0, c.textContent = "Starting…"), v("Resolving transport…"), E().then((function() {
                        return v("Joining " + a + " as " + r + "* …"), "kahoot" === s ? ((i = new as({
                            onLog: function() {},
                            onState: q
                        })).answerMode = n, i.join({
                            pin: o,
                            amount: a,
                            prefix: r,
                            answerMode: n
                        })) : Mt({
                            pin: o,
                            amount: a,
                            prefix: r,
                            answerMode: n
                        })
                    })).then((function(e) {
                        u = !1, c && (c.disabled = !1, c.textContent = "Start fleet"), y("live"), e ? C("") : C("No bots joined. " + function() {
                            try {
                                var e = "kahoot" === s ? i && i.logs || [] : Xt().errors;
                                if ("kahoot" === s) {
                                    var t = e.filter((function(e) {
                                        return "err" === e.kind
                                    }));
                                    return t.length ? t[t.length - 1].msg : ""
                                }
                                return e.length ? e[e.length - 1] : ""
                            } catch {
                                return ""
                            }
                        }(), !0), q()
                    })).catch((function(e) {
                        u = !1, c && (c.disabled = !1, c.textContent = "Start fleet"), v("Join failed: " + (e && e.message || e))
                    }))
                }
            }

            function _() {
                try {
                    "kahoot" === s ? (i && i.kickAll(), i = null) : Lt()
                } catch {}
                l = null, C("Kicked all bots."), y("list")
            }

            function T() {
                return "kahoot" === s ? i ? i.snapshot() : null : Xt()
            }

            function q() {
                var t = T();
                if (t) {
                    var n = e("chStripGame");
                    n && (n.textContent = "kahoot" === s ? "Kahoot" : t.modeInfo && t.modeInfo.name || "Blooket");
                    var a = e("chStripPin");
                    a && (a.textContent = t.pin || "—");
                    var r = e("chStripAlive");
                    if (r) {
                        var o = (t.joining ? " · joining " + t.joining : "") + (t.joinMs ? " · " + t.joinMs + "ms" : "");
                        r.textContent = (t.bots || 0) + " alive" + o
                    }
                    var u = e("chAliveDot");
                    u && u.classList.toggle("on", (t.bots || 0) > 0);
                    var h = t.open,
                        D = e("chQMeta"),
                        p = e("chQText");
                    if (h && h.text) {
                        if (p && (p.textContent = String(h.text), p.classList.remove("idle")), D) {
                            var y = ["Q" + (t.questions || 0)];
                            "blooket" === s ? (y.push((t.correct || 0) + " right", (t.wrong || 0) + " wrong"), t.served && y.push(t.served + " served live"), null != t.accuracy && y.push(t.accuracy + "% accurate")) : h.type && y.push(h.type), D.textContent = y.join(" · ")
                        }
                    } else h ? p && (p.textContent = "Question " + (t.questions || "") + " — waiting for it to open", p.classList.remove("idle")) : (p && (p.textContent = "Waiting for the first question…", p.classList.add("idle")), D && (D.textContent = "waiting for a question"));
                    (function(t, n) {
                        var a = e("chAnswers"),
                            r = e("chSent");
                        if (a) {
                            var o = null;
                            if ("kahoot" === s) {
                                var i = n && n.choices || 0;
                                if (i >= 2) {
                                    o = [];
                                    for (var u = 0; u < i; u++) o.push(String(u + 1))
                                }
                            } else n && n.answers && n.answers.length && (o = n.answers);
                            if (!o || !o.length) return a.hidden = !0, a.textContent = "", a.removeAttribute("data-q"), void(r && (r.hidden = !0));
                            var l = o.join("|");
                            if (a.getAttribute("data-q") !== l) {
                                a.setAttribute("data-q", l), a.textContent = "";
                                for (var c = "blooket" === s && t.lastServed && t.lastServed.correct, h = 0; h < o.length; h++) ! function(e, t) {
                                    var s = document.createElement("button");
                                    s.type = "button", s.className = "ch-answer", s.textContent = String(e), c && c.some((function(t) {
                                        return String(t).trim().toLowerCase() === String(e).trim().toLowerCase()
                                    })) && s.classList.add("correct"), s.addEventListener("click", (function() {
                                        N(e, t)
                                    })), a.appendChild(s)
                                }(o[h], h)
                            }
                            a.hidden = !1, r && !1 === r.hidden && (r.hidden = !0)
                        }
                    })(t, h),
                    function(t) {
                        var s = e("chActions"),
                            n = e("chActionGrid"),
                            a = e("chActionsTitle"),
                            r = e("chValue");
                        if (s && n) {
                            var o = (t.modeInfo && t.modeInfo.actions || []).filter((function(e) {
                                    return "answer" !== e
                                })),
                                i = o.join(",");
                            if (i !== c) {
                                c = i, n.textContent = "";
                                for (var u = 0; u < o.length; u++) l = o[u], h = void 0, (h = document.createElement("button")).type = "button", h.dataset.op = l, h.textContent = d[l] || l, n.appendChild(h)
                            }
                            r && (r.hidden = o.indexOf("guess") < 0), a && (a.textContent = t.modeInfo && t.modeInfo.name ? t.modeInfo.name + (t.modeInfo.note ? " — " + t.modeInfo.note : " actions") : "Game actions"), s.hidden = !o.length, o.length || (s.open = !1)
                        }
                        var l, h
                    }(t),
                    function(t) {
                        var n = e("chChips");
                        if (n) {
                            for (var a = new Set, r = t.slice().sort((function(e, t) {
                                    return String(e.name).localeCompare(String(t.name), void 0, {
                                        numeric: !0
                                    })
                                })), o = 0; o < r.length; o++) {
                                var u = r[o];
                                a.add(u.name);
                                var c, h = g.get(u.name);
                                if (!h) {
                                    (h = document.createElement("button")).type = "button", h.className = "ch-chip", h.dataset.bot = u.name;
                                    var D = document.createElement("span");
                                    D.className = "ch-chip-name", D.textContent = u.name;
                                    var d = document.createElement("span");
                                    d.className = "ch-chip-stat", h.appendChild(D), h.appendChild(d), h._stat = d;
                                    var p = document.createElement("span");
                                    p.className = "ch-chip-x", p.textContent = "×", p.title = "Kick " + u.name, h.appendChild(p),
                                        function(e, t) {
                                            t.addEventListener("click", (function(t) {
                                                t.stopPropagation(), ("kahoot" === s ? !(!i || !i.kick(e)) : Qt(e)) && C("Kicked " + e + "."), l === e && (l = null), q()
                                            })), h.addEventListener("click", (function() {
                                                l = l === e ? null : e, q()
                                            }))
                                        }(u.name, p), g.set(u.name, h), n.appendChild(h)
                                }
                                c = "kahoot" === s ? "joined" === u.state ? (u.answered || 0) + "a" : u.state || "" : (u.answered || 0) + "a " + (u.correct || 0) + "+" + (u.wrong || 0) + "-", h._stat.textContent !== c && (h._stat.textContent = c), h.classList.toggle("live", l === u.name)
                            }
                            g.forEach((function(e, t) {
                                a.has(t) || (e.remove(), g.delete(t))
                            }))
                        }
                    }(t.roster || []),
                    function(t) {
                        var n = e("chBot");
                        if (n) {
                            for (var a = null, r = 0; r < t.length; r++)
                                if (t[r].name === l) {
                                    a = t[r];
                                    break
                                } if (!a) return n.hidden = !0, void(l && (l = null));
                            n.hidden = !1, e("chBotKick") || P("chBotKick", "button", "chBot", "ch-kick", "Kick this bot"), e("chBotActions") || P("chBotActions", "div", "chBot", "ch-bot-actions"), e("chBotValue") || P("chBotValue", "input", "chBot", "ch-bot-value");
                            var o = e("chBotName");
                            o && (o.textContent = a.name);
                            var i = e("chBotStats");
                            if (i) {
                                i.textContent = "";
                                for (var u = f.filter((function(e) {
                                        return void 0 !== a[e] && null !== a[e] && "" !== a[e]
                                    })), c = 0; c < u.length; c++) {
                                    var h = document.createElement("div");
                                    h.className = "ch-bot-stat";
                                    var D = document.createElement("span");
                                    D.className = "k", D.textContent = m[u[c]] || u[c];
                                    var p = document.createElement("span");
                                    p.className = "v", p.textContent = "boolean" == typeof a[u[c]] ? a[u[c]] ? "yes" : "no" : String(a[u[c]]), h.appendChild(D), h.appendChild(p), i.appendChild(h)
                                }
                                if (!u.length) {
                                    var g = document.createElement("div");
                                    g.className = "ch-bot-stat";
                                    var y = document.createElement("span");
                                    y.className = "v", y.textContent = "reading…", g.appendChild(y), i.appendChild(g)
                                }
                            }
                            var w = e("chBotBlook");
                            w && document.activeElement !== w && (w.value = a.blook || "");
                            var C = "kahoot" === s ? [] : Xt().modeInfo && Xt().modeInfo.actions || [],
                                v = C.indexOf("setScore") >= 0,
                                k = C.indexOf("upgrade") >= 0,
                                F = e("chBotScoreRow");
                            F && (F.hidden = !v);
                            var b = e("chBotUpgrade");
                            b && (b.hidden = !k);
                            var E = e("chBotScore");
                            E && v && document.activeElement !== E && "" === E.value && (E.placeholder = String(null == a.score ? "score" : a.score));
                            var S = e("chBotNote");
                            S && (S.textContent = v ? "This mode lets a player write the score. It only lands once the game is playing, not in the lobby." : "The avatar is the one thing this mode lets a player set. Score and coins are awarded by the game server.");
                            var A = e("chBotActions");
                            if (A && "kahoot" !== s) {
                                A.textContent = "";
                                for (var B = ["pull", "next"].concat(C.filter((function(e) {
                                        return "pull" !== e && "next" !== e && "setScore" !== e && "upgrade" !== e
                                    }))), x = 0; x < B.length; x++) {
                                    var _ = document.createElement("button");
                                    _.type = "button", _.className = "ch-op", _.setAttribute("data-bop", B[x]), _.textContent = d[B[x]] || B[x], A.appendChild(_)
                                }
                            }
                        }
                    }(t.roster || [])
                }
            }

            function N(t, n) {
                try {
                    if ("kahoot" === s) {
                        if (!i) return;
                        for (var a = 0; a < i.bots.length; a++) {
                            var r = i.bots[a];
                            r.inQuestion && r.answerManual(n).catch((function() {}))
                        }
                    } else {
                        var o = Ht(t, (T() || {}).open && T().open.text);
                        o && 0 === o.ok && C("No bot is holding that question any more.", !0)
                    }
                    var u = e("chSent");
                    u && (u.textContent = "Sent: " + t, u.hidden = !1)
                } catch {}
            }

            function P(t, s, n, a, r) {
                var o = e(t);
                if (o) return o;
                var i = e(n);
                return i ? ((o = document.createElement(s || "button")).id = t, ("button" === s || !s) && (o.type = "button"), a && (o.className = a), r && (o.textContent = r), i.appendChild(o), o) : null
            }

            function j() {
                (t = t || e("cheatsScreen")) && (t.__cheatsBound || (t.__cheatsBound = !0, function() {
                    for (var e = t ? t.querySelectorAll(".ch-card[data-cheat]") : [], s = 0; s < e.length; s++) ! function(e) {
                        e.addEventListener("click", (function() {
                            k(e.getAttribute("data-cheat"))
                        }))
                    }(e[s])
                }(), A()), "live" === w() && !i && "kahoot" === s && y("list"), q())
            }
        }()
})();