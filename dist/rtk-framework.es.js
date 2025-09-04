var Ot = Object.defineProperty;
var xt = (i, t, n) => t in i ? Ot(i, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : i[t] = n;
var y = (i, t, n) => xt(i, typeof t != "symbol" ? t + "" : t, n);
import { configureStore as wt, createAsyncThunk as Tt, createSlice as St, combineReducers as jt } from "@reduxjs/toolkit";
import Be, { useMemo as q } from "react";
import { useSelector as Je, shallowEqual as Ge, useDispatch as Lt } from "react-redux";
import { Navigate as Pt, Outlet as Ie } from "react-router-dom";
import { Spin as Kt } from "antd";
const C = {
  Key: 0,
  Name: 1,
  Path: 2,
  KeyOrName: 3
}, N = "", kt = ["src", "routes", "layout", "page", "model", "service"], Mt = /(\w)+((.ts)|(.tsx)|(.js)|(.jsx))$/;
function J(i, t = kt) {
  return $t(i, t);
}
function $t(i, t) {
  const n = new RegExp(t.map((r) => "(" + r + ")").join("|"), "g");
  return i.replace(n, "").replace(Mt, "").replace(/\/+/g, "/").replace(/^\//, "").replace(/\/$/, "");
}
function He(i) {
  return !i && i !== 0 && i !== "" ? !0 : RegExp.prototype.isPrototypeOf(i) ? !1 : Array.prototype.isPrototypeOf(i) ? i.length === 0 : Map.prototype.isPrototypeOf(i) || Set.prototype.isPrototypeOf(i) ? i.size === 0 : Object.prototype.isPrototypeOf(i) ? Object.keys(i).length === 0 : !1;
}
class ae {
  // name -> key
  constructor(t, n, r, a, u) {
    y(this, "type");
    // the type of loader
    y(this, "moduleLoaders", {});
    // key -> val
    y(this, "configLoaders", {});
    // key -> val
    y(this, "moduleAsyncLoaders", {});
    // key -> val
    y(this, "configAsyncLoaders", {});
    // key -> val
    y(this, "modules", {});
    // name -> val
    y(this, "configs", {});
    // name -> val
    y(this, "usedName", /* @__PURE__ */ new Set());
    y(this, "nameToKeyManual", {});
    // name -> key
    y(this, "nameToKeyAuto", {});
    this.nameToKeyManual = u, Object.entries(a).forEach(([f, v]) => {
      const l = J(f);
      this.configAsyncLoaders[l] = async () => (await v()).default;
    }), Object.entries(n).forEach(([f, v]) => {
      const l = J(f);
      this.configLoaders[l] = v.default;
    }), Object.entries(r).forEach(([f, v]) => {
      const l = J(f);
      this.moduleAsyncLoaders[l] = async () => (await v()).default, this.configAsyncLoaders[l] || (this.configAsyncLoaders[l] = async () => await this.buildConfig({}, l)), this.configLoaders[l] || (this.configLoaders[l] = this.buildConfig({}, l));
    }), Object.entries(t).forEach(([f, v]) => {
      const l = J(f);
      this.moduleLoaders[l] = v.default, this.configAsyncLoaders[l] || (this.configAsyncLoaders[l] = async () => await this.buildConfig({}, l)), this.configLoaders[l] || (this.configLoaders[l] = this.buildConfig({}, l));
    });
  }
  getKey(t, n) {
    let r;
    switch (n) {
      case C.Key:
        r = t;
        break;
      case C.Name:
        r = this.nameToKeyManual[t] ?? this.nameToKeyAuto[t];
        break;
      case C.Path:
        r = J(t);
        break;
      case C.KeyOrName:
        this.moduleLoaders[t] || this.moduleAsyncLoaders[t] || this.configLoaders[t] || this.configAsyncLoaders[t] ? r = t : r = this.nameToKeyManual[t] ?? this.nameToKeyAuto[t];
        break;
      default:
        r = t;
        break;
    }
    return He(r) && console.warn(`${this.type}: GetKey may failed , param:${t} type:${n} result:${r}`), r;
  }
  getType() {
    return this.type;
  }
  getModuleLoadersKeys() {
    return Object.keys(this.moduleLoaders);
  }
  getConfigLoadersKeys() {
    return Object.keys(this.configLoaders);
  }
  getModuleAsyncLoadersKeys() {
    return Object.keys(this.moduleAsyncLoaders);
  }
  getgetConfigAsyncLoadersKeys() {
    return Object.keys(this.configAsyncLoaders);
  }
  getModuleLoader(t, n) {
    const r = this.getKey(t, n);
    return this.moduleLoaders[r];
  }
  getConfigLoader(t, n) {
    const r = this.getKey(t, n);
    return this.configLoaders[r];
  }
  getModuleAsyncLoader(t, n) {
    const r = this.getKey(t, n);
    return this.moduleAsyncLoaders[r];
  }
  getConfigAsyncLoader(t, n) {
    const r = this.getKey(t, n);
    return this.configAsyncLoaders[r];
  }
  getModule(t, n) {
    const r = this.getKey(t, n);
    return this.modules[r];
  }
  getConfig(t, n) {
    const r = this.getKey(t, n);
    return this.configs[r];
  }
  loadModule(t, n) {
    const r = this.getKey(t, n);
    if (this.modules[r])
      return !0;
    if (!this.moduleLoaders[r])
      return console.warn(`${this.type}-loadModule:${r} is not exist in moduleLoaders...`), !1;
    this.modules[r] = this.moduleLoaders[r];
    const a = this.configs[r];
    return a && a.name !== r && (this.modules[a.name] = this.modules[r]), !0;
  }
  loadConfig(t, n) {
    const r = this.getKey(t, n);
    if (this.configs[r])
      return !0;
    if (!this.configLoaders[r])
      return console.warn(`${this.type}-loadConfig:${r} is not exist in configLoaders...`), !1;
    const a = this.configLoaders[r], u = this.buildConfig(a, r), f = u.name;
    return this.usedName.has(f) || this.usedName.has(r) ? (console.error(`${this.type}-loadConfig:Duplicated name ${f}`), !1) : (this.configs[r] = u, f !== r && (this.nameToKeyAuto[f] = r, this.usedName.add(r)), this.usedName.add(f), !0);
  }
  async load(t, n) {
    const r = this.getKey(t, n);
    return !!(this.loadConfig(r, C.Key) && this.loadModule(r, C.Key));
  }
  async loadModuleAsync(t, n) {
    const r = this.getKey(t, n);
    if (this.modules[r])
      return !0;
    if (!this.moduleAsyncLoaders[r])
      return console.warn(`${this.type}-loadModuleAsync:${r} is not exist in moduleAsyncLoaders...`), !1;
    this.modules[r] = await this.moduleAsyncLoaders[r]();
    const a = this.configs[r];
    return a && a.name !== r && (this.modules[a.name] = this.modules[r]), !0;
  }
  async loadConfigAsync(t, n) {
    const r = this.getKey(t, n);
    if (this.configs[r])
      return !0;
    if (!this.configAsyncLoaders[r])
      return console.warn(`${this.type}-loadConfigAsync:${r} is not exist in configAsyncLoaders...`), !1;
    const a = await this.configAsyncLoaders[r](), u = this.buildConfig(a, r), f = u.name;
    return this.usedName.has(f) || this.usedName.has(r) ? (console.error(`${this.type}-loadConfigAsync:Duplicated name ${f}`), !1) : (this.configs[r] = u, f !== r && (this.nameToKeyAuto[f] = r, this.usedName.add(r)), this.usedName.add(f), !0);
  }
  async loadAsync(t, n) {
    const r = this.getKey(t, n);
    return !!(await this.loadConfigAsync(r, C.Key) && await this.loadModuleAsync(r, C.Key));
  }
}
class Dt extends ae {
  constructor(t, n, r, a, u) {
    super(t, n, r, a, u), this.type = "MODEL";
  }
  buildConfig(t, n) {
    return {
      ...t,
      name: t.name ?? n,
      service: t.service ?? n,
      extraservice: t.extraservice ?? []
    };
  }
}
class Ft extends ae {
  constructor(t, n, r, a, u) {
    super(t, n, r, a, u), this.type = "SERVICE";
  }
  buildConfig(t, n) {
    return {
      ...t,
      name: t.name ?? n
    };
  }
}
class Nt extends ae {
  constructor(n, r, a, u, f, v) {
    super(n, r, a, u, f);
    y(this, "defaultLayout", N);
    this.type = "PAGE", this.defaultLayout = v;
  }
  buildConfig(n, r) {
    return {
      ...n,
      name: n.name ?? r,
      path: n.path ?? r,
      ignore: n.ignore ?? !1,
      layout: n.layout ?? this.defaultLayout,
      model: n.model ?? r,
      extramodel: n.extramodel ?? [],
      action: n.action ?? r,
      extraaction: n.extraaction ?? []
    };
  }
}
class It extends ae {
  constructor(t, n, r, a, u) {
    t[N] || (t[N] = { default: void 0 }), r[N] || (r[N] = async () => ({ default: void 0 })), n[N] || (n[N] = { default: { ignore: !1 } }), a[N] || (a[N] = async () => ({ default: { ignore: !1 } })), super(t, n, r, a, u), this.type = "LAYOUT";
  }
  buildConfig(t, n) {
    return {
      ...t,
      name: t.name ?? n,
      path: t.path ?? n,
      ignore: t.ignore ?? !1
    };
  }
}
const Wt = (i = {}) => i;
class Yt {
  constructor(t, n) {
    y(this, "type");
    y(this, "modelClient");
    y(this, "serviceClient");
    y(this, "used", /* @__PURE__ */ new Set());
    y(this, "store");
    y(this, "asyncReducers", {});
    y(this, "actions", {});
    this.type = "STORE", this.modelClient = t, this.serviceClient = n, this.store = wt({
      reducer: this.createRootReducer(),
      middleware: (r) => r({
        serializableCheck: !1,
        thunk: {
          extraArgument: { actions: this.actions }
        }
      })
    }), this.store.asyncReducers = this.asyncReducers, this.store.injectReducer = this.injectReducer.bind(this);
  }
  async loadAsync(t, n) {
    if (this.used.has(t + n))
      return;
    if (this.used.add(t + n), !await this.modelClient.loadAsync(t, n)) {
      console.error(`${this.type}:load ${t} failed...`);
      return;
    }
    const r = this.modelClient.getModule(t, n), a = this.modelClient.getConfig(t, n), u = a.name, { state: f = {}, effects: v = {}, reducers: l = {} } = r, { service: _, extraservice: R } = a;
    await this.serviceClient.loadAsync(_, C.KeyOrName);
    const A = this.serviceClient.getModule(_, C.KeyOrName), O = {};
    for (const p of R) {
      await this.serviceClient.loadAsync(p, C.KeyOrName);
      const S = this.serviceClient.getModule(p, C.KeyOrName);
      O[p] = S;
    }
    const P = {
      service: A,
      extraservice: O
    }, I = {
      ...Object.keys(v).reduce((p, S) => {
        const w = `${S}Data`;
        return {
          ...p,
          [w]: {
            data: null,
            loading: !1
          }
        };
      }, {}),
      ...f
    }, K = {};
    Object.entries(v).forEach(([p, S]) => {
      const w = async (M, j) => {
        try {
          return await S(M, P, j);
        } catch ($) {
          const D = $;
          return j.rejectWithValue(D.message ?? "Unknown error");
        }
      };
      K[p] = Tt(
        `${u}/${p}`,
        w
      );
    });
    const k = St({
      name: u,
      initialState: I,
      reducers: l,
      extraReducers: (p) => {
        Object.entries(K).forEach(([S, w]) => {
          const M = `${S}Data`;
          p.addCase(w.pending, (j) => {
            const $ = j[M];
            $.loading = !0;
          }).addCase(w.fulfilled, (j, $) => {
            const D = j[M];
            D.data = $.payload, D.loading = !1;
          }).addCase(w.rejected, (j, $) => {
            const D = j[M];
            D.data = $.payload, D.loading = !1;
          });
        });
      }
    }), T = {
      ...k.actions,
      ...K
    };
    this.actions[u] = T, this.injectReducer(u, k.reducer);
  }
  // 获取 store
  getStore() {
    return this.store;
  }
  // 获取所有 actions
  getActions() {
    return this.actions;
  }
  createRootReducer() {
    return jt({
      base: Wt,
      ...this.asyncReducers
    });
  }
  // 动态注入 reducer
  injectReducer(t, n) {
    this.asyncReducers[t] || (this.asyncReducers[t] = n, this.store.replaceReducer(
      this.createRootReducer()
    ));
  }
}
var oe = { exports: {} }, G = {};
/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var We;
function Ut() {
  if (We) return G;
  We = 1;
  var i = Be, t = Symbol.for("react.element"), n = Symbol.for("react.fragment"), r = Object.prototype.hasOwnProperty, a = i.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner, u = { key: !0, ref: !0, __self: !0, __source: !0 };
  function f(v, l, _) {
    var R, A = {}, O = null, P = null;
    _ !== void 0 && (O = "" + _), l.key !== void 0 && (O = "" + l.key), l.ref !== void 0 && (P = l.ref);
    for (R in l) r.call(l, R) && !u.hasOwnProperty(R) && (A[R] = l[R]);
    if (v && v.defaultProps) for (R in l = v.defaultProps, l) A[R] === void 0 && (A[R] = l[R]);
    return { $$typeof: t, type: v, key: O, ref: P, props: A, _owner: a.current };
  }
  return G.Fragment = n, G.jsx = f, G.jsxs = f, G;
}
var H = {};
/**
 * @license React
 * react-jsx-runtime.development.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Ye;
function Vt() {
  return Ye || (Ye = 1, process.env.NODE_ENV !== "production" && (function() {
    var i = Be, t = Symbol.for("react.element"), n = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), a = Symbol.for("react.strict_mode"), u = Symbol.for("react.profiler"), f = Symbol.for("react.provider"), v = Symbol.for("react.context"), l = Symbol.for("react.forward_ref"), _ = Symbol.for("react.suspense"), R = Symbol.for("react.suspense_list"), A = Symbol.for("react.memo"), O = Symbol.for("react.lazy"), P = Symbol.for("react.offscreen"), I = Symbol.iterator, K = "@@iterator";
    function k(e) {
      if (e === null || typeof e != "object")
        return null;
      var o = I && e[I] || e[K];
      return typeof o == "function" ? o : null;
    }
    var T = i.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED;
    function p(e) {
      {
        for (var o = arguments.length, s = new Array(o > 1 ? o - 1 : 0), c = 1; c < o; c++)
          s[c - 1] = arguments[c];
        S("error", e, s);
      }
    }
    function S(e, o, s) {
      {
        var c = T.ReactDebugCurrentFrame, g = c.getStackAddendum();
        g !== "" && (o += "%s", s = s.concat([g]));
        var m = s.map(function(h) {
          return String(h);
        });
        m.unshift("Warning: " + o), Function.prototype.apply.call(console[e], console, m);
      }
    }
    var w = !1, M = !1, j = !1, $ = !1, D = !1, pe;
    pe = Symbol.for("react.module.reference");
    function Ze(e) {
      return !!(typeof e == "string" || typeof e == "function" || e === r || e === u || D || e === a || e === _ || e === R || $ || e === P || w || M || j || typeof e == "object" && e !== null && (e.$$typeof === O || e.$$typeof === A || e.$$typeof === f || e.$$typeof === v || e.$$typeof === l || // This needs to include all possible module reference object
      // types supported by any Flight configuration anywhere since
      // we don't know which Flight build this will end up being used
      // with.
      e.$$typeof === pe || e.getModuleId !== void 0));
    }
    function Qe(e, o, s) {
      var c = e.displayName;
      if (c)
        return c;
      var g = o.displayName || o.name || "";
      return g !== "" ? s + "(" + g + ")" : s;
    }
    function ge(e) {
      return e.displayName || "Context";
    }
    function Y(e) {
      if (e == null)
        return null;
      if (typeof e.tag == "number" && p("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."), typeof e == "function")
        return e.displayName || e.name || null;
      if (typeof e == "string")
        return e;
      switch (e) {
        case r:
          return "Fragment";
        case n:
          return "Portal";
        case u:
          return "Profiler";
        case a:
          return "StrictMode";
        case _:
          return "Suspense";
        case R:
          return "SuspenseList";
      }
      if (typeof e == "object")
        switch (e.$$typeof) {
          case v:
            var o = e;
            return ge(o) + ".Consumer";
          case f:
            var s = e;
            return ge(s._context) + ".Provider";
          case l:
            return Qe(e, e.render, "ForwardRef");
          case A:
            var c = e.displayName || null;
            return c !== null ? c : Y(e.type) || "Memo";
          case O: {
            var g = e, m = g._payload, h = g._init;
            try {
              return Y(h(m));
            } catch {
              return null;
            }
          }
        }
      return null;
    }
    var U = Object.assign, B = 0, ve, me, Ce, Ee, Re, be, _e;
    function Ae() {
    }
    Ae.__reactDisabledLog = !0;
    function et() {
      {
        if (B === 0) {
          ve = console.log, me = console.info, Ce = console.warn, Ee = console.error, Re = console.group, be = console.groupCollapsed, _e = console.groupEnd;
          var e = {
            configurable: !0,
            enumerable: !0,
            value: Ae,
            writable: !0
          };
          Object.defineProperties(console, {
            info: e,
            log: e,
            warn: e,
            error: e,
            group: e,
            groupCollapsed: e,
            groupEnd: e
          });
        }
        B++;
      }
    }
    function tt() {
      {
        if (B--, B === 0) {
          var e = {
            configurable: !0,
            enumerable: !0,
            writable: !0
          };
          Object.defineProperties(console, {
            log: U({}, e, {
              value: ve
            }),
            info: U({}, e, {
              value: me
            }),
            warn: U({}, e, {
              value: Ce
            }),
            error: U({}, e, {
              value: Ee
            }),
            group: U({}, e, {
              value: Re
            }),
            groupCollapsed: U({}, e, {
              value: be
            }),
            groupEnd: U({}, e, {
              value: _e
            })
          });
        }
        B < 0 && p("disabledDepth fell below zero. This is a bug in React. Please file an issue.");
      }
    }
    var ue = T.ReactCurrentDispatcher, ce;
    function Q(e, o, s) {
      {
        if (ce === void 0)
          try {
            throw Error();
          } catch (g) {
            var c = g.stack.trim().match(/\n( *(at )?)/);
            ce = c && c[1] || "";
          }
        return `
` + ce + e;
      }
    }
    var le = !1, ee;
    {
      var rt = typeof WeakMap == "function" ? WeakMap : Map;
      ee = new rt();
    }
    function Oe(e, o) {
      if (!e || le)
        return "";
      {
        var s = ee.get(e);
        if (s !== void 0)
          return s;
      }
      var c;
      le = !0;
      var g = Error.prepareStackTrace;
      Error.prepareStackTrace = void 0;
      var m;
      m = ue.current, ue.current = null, et();
      try {
        if (o) {
          var h = function() {
            throw Error();
          };
          if (Object.defineProperty(h.prototype, "props", {
            set: function() {
              throw Error();
            }
          }), typeof Reflect == "object" && Reflect.construct) {
            try {
              Reflect.construct(h, []);
            } catch (F) {
              c = F;
            }
            Reflect.construct(e, [], h);
          } else {
            try {
              h.call();
            } catch (F) {
              c = F;
            }
            e.call(h.prototype);
          }
        } else {
          try {
            throw Error();
          } catch (F) {
            c = F;
          }
          e();
        }
      } catch (F) {
        if (F && c && typeof F.stack == "string") {
          for (var d = F.stack.split(`
`), x = c.stack.split(`
`), E = d.length - 1, b = x.length - 1; E >= 1 && b >= 0 && d[E] !== x[b]; )
            b--;
          for (; E >= 1 && b >= 0; E--, b--)
            if (d[E] !== x[b]) {
              if (E !== 1 || b !== 1)
                do
                  if (E--, b--, b < 0 || d[E] !== x[b]) {
                    var L = `
` + d[E].replace(" at new ", " at ");
                    return e.displayName && L.includes("<anonymous>") && (L = L.replace("<anonymous>", e.displayName)), typeof e == "function" && ee.set(e, L), L;
                  }
                while (E >= 1 && b >= 0);
              break;
            }
        }
      } finally {
        le = !1, ue.current = m, tt(), Error.prepareStackTrace = g;
      }
      var z = e ? e.displayName || e.name : "", Ne = z ? Q(z) : "";
      return typeof e == "function" && ee.set(e, Ne), Ne;
    }
    function nt(e, o, s) {
      return Oe(e, !1);
    }
    function ot(e) {
      var o = e.prototype;
      return !!(o && o.isReactComponent);
    }
    function te(e, o, s) {
      if (e == null)
        return "";
      if (typeof e == "function")
        return Oe(e, ot(e));
      if (typeof e == "string")
        return Q(e);
      switch (e) {
        case _:
          return Q("Suspense");
        case R:
          return Q("SuspenseList");
      }
      if (typeof e == "object")
        switch (e.$$typeof) {
          case l:
            return nt(e.render);
          case A:
            return te(e.type, o, s);
          case O: {
            var c = e, g = c._payload, m = c._init;
            try {
              return te(m(g), o, s);
            } catch {
            }
          }
        }
      return "";
    }
    var re = Object.prototype.hasOwnProperty, xe = {}, we = T.ReactDebugCurrentFrame;
    function ne(e) {
      if (e) {
        var o = e._owner, s = te(e.type, e._source, o ? o.type : null);
        we.setExtraStackFrame(s);
      } else
        we.setExtraStackFrame(null);
    }
    function it(e, o, s, c, g) {
      {
        var m = Function.call.bind(re);
        for (var h in e)
          if (m(e, h)) {
            var d = void 0;
            try {
              if (typeof e[h] != "function") {
                var x = Error((c || "React class") + ": " + s + " type `" + h + "` is invalid; it must be a function, usually from the `prop-types` package, but received `" + typeof e[h] + "`.This often happens because of typos such as `PropTypes.function` instead of `PropTypes.func`.");
                throw x.name = "Invariant Violation", x;
              }
              d = e[h](o, h, c, s, null, "SECRET_DO_NOT_PASS_THIS_OR_YOU_WILL_BE_FIRED");
            } catch (E) {
              d = E;
            }
            d && !(d instanceof Error) && (ne(g), p("%s: type specification of %s `%s` is invalid; the type checker function must return `null` or an `Error` but returned a %s. You may have forgotten to pass an argument to the type checker creator (arrayOf, instanceOf, objectOf, oneOf, oneOfType, and shape all require an argument).", c || "React class", s, h, typeof d), ne(null)), d instanceof Error && !(d.message in xe) && (xe[d.message] = !0, ne(g), p("Failed %s type: %s", s, d.message), ne(null));
          }
      }
    }
    var st = Array.isArray;
    function fe(e) {
      return st(e);
    }
    function at(e) {
      {
        var o = typeof Symbol == "function" && Symbol.toStringTag, s = o && e[Symbol.toStringTag] || e.constructor.name || "Object";
        return s;
      }
    }
    function ut(e) {
      try {
        return Te(e), !1;
      } catch {
        return !0;
      }
    }
    function Te(e) {
      return "" + e;
    }
    function Se(e) {
      if (ut(e))
        return p("The provided key is an unsupported type %s. This value must be coerced to a string before before using it here.", at(e)), Te(e);
    }
    var je = T.ReactCurrentOwner, ct = {
      key: !0,
      ref: !0,
      __self: !0,
      __source: !0
    }, Le, Pe;
    function lt(e) {
      if (re.call(e, "ref")) {
        var o = Object.getOwnPropertyDescriptor(e, "ref").get;
        if (o && o.isReactWarning)
          return !1;
      }
      return e.ref !== void 0;
    }
    function ft(e) {
      if (re.call(e, "key")) {
        var o = Object.getOwnPropertyDescriptor(e, "key").get;
        if (o && o.isReactWarning)
          return !1;
      }
      return e.key !== void 0;
    }
    function dt(e, o) {
      typeof e.ref == "string" && je.current;
    }
    function ht(e, o) {
      {
        var s = function() {
          Le || (Le = !0, p("%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://reactjs.org/link/special-props)", o));
        };
        s.isReactWarning = !0, Object.defineProperty(e, "key", {
          get: s,
          configurable: !0
        });
      }
    }
    function yt(e, o) {
      {
        var s = function() {
          Pe || (Pe = !0, p("%s: `ref` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://reactjs.org/link/special-props)", o));
        };
        s.isReactWarning = !0, Object.defineProperty(e, "ref", {
          get: s,
          configurable: !0
        });
      }
    }
    var pt = function(e, o, s, c, g, m, h) {
      var d = {
        // This tag allows us to uniquely identify this as a React Element
        $$typeof: t,
        // Built-in properties that belong on the element
        type: e,
        key: o,
        ref: s,
        props: h,
        // Record the component responsible for creating this element.
        _owner: m
      };
      return d._store = {}, Object.defineProperty(d._store, "validated", {
        configurable: !1,
        enumerable: !1,
        writable: !0,
        value: !1
      }), Object.defineProperty(d, "_self", {
        configurable: !1,
        enumerable: !1,
        writable: !1,
        value: c
      }), Object.defineProperty(d, "_source", {
        configurable: !1,
        enumerable: !1,
        writable: !1,
        value: g
      }), Object.freeze && (Object.freeze(d.props), Object.freeze(d)), d;
    };
    function gt(e, o, s, c, g) {
      {
        var m, h = {}, d = null, x = null;
        s !== void 0 && (Se(s), d = "" + s), ft(o) && (Se(o.key), d = "" + o.key), lt(o) && (x = o.ref, dt(o, g));
        for (m in o)
          re.call(o, m) && !ct.hasOwnProperty(m) && (h[m] = o[m]);
        if (e && e.defaultProps) {
          var E = e.defaultProps;
          for (m in E)
            h[m] === void 0 && (h[m] = E[m]);
        }
        if (d || x) {
          var b = typeof e == "function" ? e.displayName || e.name || "Unknown" : e;
          d && ht(h, b), x && yt(h, b);
        }
        return pt(e, d, x, g, c, je.current, h);
      }
    }
    var de = T.ReactCurrentOwner, Ke = T.ReactDebugCurrentFrame;
    function V(e) {
      if (e) {
        var o = e._owner, s = te(e.type, e._source, o ? o.type : null);
        Ke.setExtraStackFrame(s);
      } else
        Ke.setExtraStackFrame(null);
    }
    var he;
    he = !1;
    function ye(e) {
      return typeof e == "object" && e !== null && e.$$typeof === t;
    }
    function ke() {
      {
        if (de.current) {
          var e = Y(de.current.type);
          if (e)
            return `

Check the render method of \`` + e + "`.";
        }
        return "";
      }
    }
    function vt(e) {
      return "";
    }
    var Me = {};
    function mt(e) {
      {
        var o = ke();
        if (!o) {
          var s = typeof e == "string" ? e : e.displayName || e.name;
          s && (o = `

Check the top-level render call using <` + s + ">.");
        }
        return o;
      }
    }
    function $e(e, o) {
      {
        if (!e._store || e._store.validated || e.key != null)
          return;
        e._store.validated = !0;
        var s = mt(o);
        if (Me[s])
          return;
        Me[s] = !0;
        var c = "";
        e && e._owner && e._owner !== de.current && (c = " It was passed a child from " + Y(e._owner.type) + "."), V(e), p('Each child in a list should have a unique "key" prop.%s%s See https://reactjs.org/link/warning-keys for more information.', s, c), V(null);
      }
    }
    function De(e, o) {
      {
        if (typeof e != "object")
          return;
        if (fe(e))
          for (var s = 0; s < e.length; s++) {
            var c = e[s];
            ye(c) && $e(c, o);
          }
        else if (ye(e))
          e._store && (e._store.validated = !0);
        else if (e) {
          var g = k(e);
          if (typeof g == "function" && g !== e.entries)
            for (var m = g.call(e), h; !(h = m.next()).done; )
              ye(h.value) && $e(h.value, o);
        }
      }
    }
    function Ct(e) {
      {
        var o = e.type;
        if (o == null || typeof o == "string")
          return;
        var s;
        if (typeof o == "function")
          s = o.propTypes;
        else if (typeof o == "object" && (o.$$typeof === l || // Note: Memo only checks outer props here.
        // Inner props are checked in the reconciler.
        o.$$typeof === A))
          s = o.propTypes;
        else
          return;
        if (s) {
          var c = Y(o);
          it(s, e.props, "prop", c, e);
        } else if (o.PropTypes !== void 0 && !he) {
          he = !0;
          var g = Y(o);
          p("Component %s declared `PropTypes` instead of `propTypes`. Did you misspell the property assignment?", g || "Unknown");
        }
        typeof o.getDefaultProps == "function" && !o.getDefaultProps.isReactClassApproved && p("getDefaultProps is only used on classic React.createClass definitions. Use a static property named `defaultProps` instead.");
      }
    }
    function Et(e) {
      {
        for (var o = Object.keys(e.props), s = 0; s < o.length; s++) {
          var c = o[s];
          if (c !== "children" && c !== "key") {
            V(e), p("Invalid prop `%s` supplied to `React.Fragment`. React.Fragment can only have `key` and `children` props.", c), V(null);
            break;
          }
        }
        e.ref !== null && (V(e), p("Invalid attribute `ref` supplied to `React.Fragment`."), V(null));
      }
    }
    function Fe(e, o, s, c, g, m) {
      {
        var h = Ze(e);
        if (!h) {
          var d = "";
          (e === void 0 || typeof e == "object" && e !== null && Object.keys(e).length === 0) && (d += " You likely forgot to export your component from the file it's defined in, or you might have mixed up default and named imports.");
          var x = vt();
          x ? d += x : d += ke();
          var E;
          e === null ? E = "null" : fe(e) ? E = "array" : e !== void 0 && e.$$typeof === t ? (E = "<" + (Y(e.type) || "Unknown") + " />", d = " Did you accidentally export a JSX literal instead of a component?") : E = typeof e, p("React.jsx: type is invalid -- expected a string (for built-in components) or a class/function (for composite components) but got: %s.%s", E, d);
        }
        var b = gt(e, o, s, g, m);
        if (b == null)
          return b;
        if (h) {
          var L = o.children;
          if (L !== void 0)
            if (c)
              if (fe(L)) {
                for (var z = 0; z < L.length; z++)
                  De(L[z], e);
                Object.freeze && Object.freeze(L);
              } else
                p("React.jsx: Static children should always be an array. You are likely explicitly calling React.jsxs or React.jsxDEV. Use the Babel transform instead.");
            else
              De(L, e);
        }
        return e === r ? Et(b) : Ct(b), b;
      }
    }
    function Rt(e, o, s) {
      return Fe(e, o, s, !0);
    }
    function bt(e, o, s) {
      return Fe(e, o, s, !1);
    }
    var _t = bt, At = Rt;
    H.Fragment = r, H.jsx = _t, H.jsxs = At;
  })()), H;
}
var Ue;
function zt() {
  return Ue || (Ue = 1, process.env.NODE_ENV === "production" ? oe.exports = Ut() : oe.exports = Vt()), oe.exports;
}
var W = zt();
const Xe = (i) => {
  const { component: t, config: n = {}, title: r } = i, {
    model: a = "",
    extramodel: u = [],
    action: f = "",
    extraaction: v = []
  } = n, l = {
    dispatch: Ht(),
    model: Xt(a),
    extramodel: Zt(u),
    action: Qt(f),
    extraaction: er(v)
  };
  return r && (window.document.title = r), /* @__PURE__ */ W.jsx(t, { ...l });
}, qt = (i) => () => /* @__PURE__ */ W.jsx(
  Xe,
  {
    ...i
  }
), Bt = (i) => () => /* @__PURE__ */ W.jsx(
  Xe,
  {
    ...i
  }
), Ve = /* @__PURE__ */ W.jsx("div", { children: "error" }), ze = /* @__PURE__ */ W.jsx(Kt, {});
class Jt {
  constructor(t, n, r) {
    y(this, "type");
    y(this, "layoutClient");
    y(this, "pageClient");
    y(this, "storeClient");
    y(this, "router");
    this.type = "ROUTER", this.type, this.layoutClient = t, this.pageClient = n, this.storeClient = r;
  }
  createRouter() {
    if (!He(this.router))
      return this.router;
    const t = {}, n = this.layoutClient.getModuleAsyncLoadersKeys();
    return n.forEach((a) => {
      if (!this.layoutClient.loadConfig(a, C.Key))
        return;
      const u = this.layoutClient.getConfig(a, C.Key);
      u.ignore || (t[a] = {
        path: u.path,
        title: u.title,
        indexRoute: u.indexRoute,
        component: this.layoutClient.getModuleAsyncLoader(a, C.Key),
        children: []
      });
    }), this.pageClient.getModuleAsyncLoadersKeys().forEach((a) => {
      if (!this.pageClient.loadConfig(a, C.Key))
        return;
      const u = this.pageClient.getConfig(a, C.Key);
      if (u.ignore)
        return;
      const f = u.layout ?? "";
      t[f].children.push({
        path: u.path,
        title: u.title,
        model: u.model,
        extramodel: u.extramodel,
        action: u.action,
        extraaction: u.extraaction,
        component: this.pageClient.getModuleAsyncLoader(a, C.Key)
      });
    }), this.router = [], n.forEach((a) => {
      this.router.push(this.createRouterHelper(t[a]));
    }), this.router;
  }
  createRouterHelper(t) {
    const { path: n, title: r, indexRoute: a, component: u, children: f } = t, v = [];
    return a && v.push({
      index: !0,
      element: /* @__PURE__ */ W.jsx(Pt, { to: a, replace: !0 })
    }), f.forEach((_) => {
      const {
        path: R,
        title: A,
        model: O,
        extramodel: P,
        action: I,
        extraaction: K,
        component: k
      } = _, T = async () => {
        if (!k)
          return { Component: () => Ve };
        await this.storeClient.loadAsync(O, C.KeyOrName);
        for (const w of P)
          await this.storeClient.loadAsync(w, C.KeyOrName);
        const p = await k();
        return p ? { Component: Bt({
          component: p,
          config: {
            model: O,
            extramodel: P,
            action: I,
            extraaction: K
          },
          title: A
        }) } : { Component: () => Ve };
      };
      v.push({
        path: R,
        lazy: T,
        hydrateFallbackElement: ze
      });
    }), {
      path: n,
      lazy: async () => {
        if (!u)
          return { Component: () => /* @__PURE__ */ W.jsx(Ie, {}) };
        const _ = await u();
        return _ ? { Component: qt({
          component: _,
          title: r
        }) } : { Component: () => /* @__PURE__ */ W.jsx(Ie, {}) };
      },
      children: v,
      hydrateFallbackElement: ze
    };
  }
}
let ie, X, Z, Gt;
const se = class se {
  constructor(t) {
    y(this, "serviceClient");
    y(this, "modelClient");
    y(this, "pageClient");
    y(this, "layoutClient");
    y(this, "storeClient");
    y(this, "routerClient");
    const {
      serviceModule: n = {},
      serviceConfig: r = {},
      serviceAsyncModule: a = {},
      serviceAsyncConfig: u = {},
      serviceNameToKey: f = {},
      modelModule: v = {},
      modelConfig: l = {},
      modelAsyncModule: _ = {},
      modelAsyncConfig: R = {},
      modelNameToKey: A = {},
      pageModule: O = {},
      pageConfig: P = {},
      pageAsyncModule: I = {},
      pageAsyncConfig: K = {},
      pageNameToKey: k = {},
      layoutModule: T = {},
      layoutConfig: p = {},
      layoutAsyncModule: S = {},
      layoutAsyncConfig: w = {},
      layoutNameToKey: M = {},
      defaultLayout: j = ""
    } = t;
    this.serviceClient = new Ft(n, r, a, u, f), this.modelClient = new Dt(v, l, _, R, A), this.pageClient = new Nt(O, P, I, K, k, j), this.layoutClient = new It(T, p, S, w, M), this.storeClient = new Yt(this.modelClient, this.serviceClient), this.routerClient = new Jt(this.layoutClient, this.pageClient, this.storeClient);
  }
  static init(t) {
    return this.instance || (this.instance = new se(t), ie = this.instance.storeClient.getStore(), X = this.instance.storeClient.getActions(), Z = this.instance.serviceClient, Gt = ie.dispatch), this.instance;
  }
  createRouter() {
    return this.routerClient.createRouter();
  }
  store() {
    return this.storeClient.getStore();
  }
};
y(se, "instance");
let qe = se;
const ar = (i, t = C.KeyOrName) => Z.getModule(i, t), ur = (i, t = C.KeyOrName) => i.reduce((n, r) => (n[r] = Z.getModule(r, t), n), {}), cr = (i, t = C.KeyOrName) => q(() => Z.getModule(i, t), [i]), lr = (i, t = C.KeyOrName) => q(() => i.reduce((r, a) => (r[a] = Z.getModule(a, t), r), {}), [i.join(",")]), fr = (i) => ie.getState()[i], dr = (i) => {
  const t = ie.getState();
  return i.reduce((n, r) => (n[r] = t[r], n), {});
}, hr = (i) => X[i], yr = (i) => i.reduce((t, n) => (t[n] = X[n], t), {}), Ht = () => Lt(), Xt = (i) => {
  const t = q(() => (n) => n[i], [i]);
  return Je(t, Ge);
}, Zt = (i) => {
  const t = q(() => (n) => {
    const r = {};
    return i.forEach((a) => {
      r[a] = n[a];
    }), r;
  }, [i.join(",")]);
  return Je(t, Ge);
}, Qt = (i) => q(() => X[i], [i]), er = (i) => q(() => i.reduce((n, r) => (n[r] = X[r], n), {}), [i.join(",")]);
export {
  qe as RTKFrameWork,
  hr as appAction,
  yr as appActions,
  Gt as appDispatch,
  ar as appService,
  ur as appServices,
  fr as appState,
  dr as appStates,
  Qt as useAppAction,
  er as useAppActions,
  Ht as useAppDispatch,
  cr as useAppService,
  lr as useAppServices,
  Xt as useAppState,
  Zt as useAppStates
};
