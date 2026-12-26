import React, { useCallback, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import "./login.css";
import "./profile.css";
import Extra, { EXTRA } from "./Extra.jsx";

const PAGES = {
  Dashboard: "M3 3h8v8H3zM13 3h8v5h-8zM13 11h8v10h-8zM3 14h8v7H3z",
  Programs: "M3 6h18M3 12h12M3 18h7",
  QUALITY: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4",
  SUPPLY: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19h.01M17 19h.01",
  SERVICE: "M14 6a4 4 0 005 5l-9 9-4-4 9-9z",
  DOCUMENT: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7",
  SCHEDULE: "M4 5h16v16H4zM4 10h16M8 3v4M16 3v4",
  PRODUCTION: "M3 21V10l6 4v-4l6 4V4h6v17z",
  STOCK: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10",
  HUB: "M4 4h16v12H9l-5 4z",
  ACTIVITY: "M6 17V10a6 6 0 0112 0v7l2 2H4zM10 22h4",
};
const NAMES = {
  QUALITY: "Quality",
  SUPPLY: "Supply chain",
  SERVICE: "After-sales",
  DOCUMENT: "Documents",
  SCHEDULE: "Schedule",
  PRODUCTION: "Production",
  STOCK: "Stock & certs",
  HUB: "Collaboration",
  ACTIVITY: "Alerts",
};
const STAGES = ["R&D", "NPI", "Production"],
  STATUS = ["Open", "In progress", "Closed"];
const Icon = ({ k }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={PAGES[k]} />
  </svg>
);
const Badge = ({ v }) => (
  <span className={"badge " + v.replace(" ", "-")}>{v}</span>
);

const API_BASE_URL = import.meta.env.VITE_API_URL;

const api = async (url, token, method = "GET", body) => {
  const r = await fetch(`${API_BASE_URL}/api${url}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: "Bearer " + token }),
    },
    body: body && JSON.stringify(body),
  });

  if (!r.ok) throw r.status;

  return r.json();
};

export default api;


function Login({ onLogin }) {
  const blank = {
    username: "",
    password: "",
    customer: "Acme Aerospace",
    recovery: "",
    fullName: "",
    email: "",
    phone: "",
    designation: "",
  };
  const [mode, setMode] = useState("login"),
    [f, set] = useState(blank),
    [err, setErr] = useState(""),
    [ok, setOk] = useState(""),
    [busy, setBusy] = useState(false),
    [show, setShow] = useState(false);
  const change = (m) => {
    setMode(m);
    set({ ...blank, username: f.username });
    setErr("");
    setOk("");
  };
  const submit = (e) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    setOk("");
    api("/" + mode, null, "POST", f)
      .then((r) => {
        setBusy(false);
        if (mode === "login") return onLogin(r);
        change("login");
        setOk(
          mode === "register"
            ? "Account created. Sign in to continue."
            : "Password changed. Sign in with your new password.",
        );
      })
      .catch((s) => {
        setBusy(false);
        setErr(
          {
            401: "Wrong username or password. New here? Register first.",
            409: "That username is taken.",
            403: "Username or recovery word does not match.",
            400: "Check your details: valid email, contact number of at least 10 digits, password of at least 6 characters.",
          }[s] || "Cannot reach the server. Check that the backend is running.",
        );
      });
  };
  const field = (k, label, type = "text") => (
    <label>
      {label}
      <input
        required
        type={type}
        minLength={k === "password" && mode !== "login" ? 6 : undefined}
        value={f[k]}
        onChange={(e) => set({ ...f, [k]: e.target.value })}
      />
    </label>
  );
  const title = {
    login: "Welcome back",
    register: "Create your account",
    reset: "Reset your password",
  }[mode];
  const action = {
    login: "Sign in",
    register: "Register",
    reset: "Change password",
  }[mode];
  return (
    <div className="login">
      <section>
        {/*<img className="logo" src="/nexgile-logo.png" alt="My Company logo" />*/}
        <img className="art" src="/factory.svg" alt="" />
        <h1>Every program, line and repair, in one live view.</h1>
        <p>
          FactoryIQ is a client portal provided by [Company name]. Follow your
          programs from R&amp;D through production, quality, supply chain and
          after-sales.
        </p>
        <small>
          Provided by [Company's name] for its clients and internal teams
        </small>
      </section>
      <form onSubmit={submit}>
        <h2>{title}</h2>
        <p className="by">[Company name] FactoryIQ client portal</p>
        {ok && (
          <p className="ok" role="status">
            {ok}
          </p>
        )}
        {mode === "register" && (
          <>
            {field("fullName", "Full name")}
            {field("email", "Email ID", "email")}
            {field("phone", "Contact number", "tel")}
            {field("designation", "Designation")}
          </>
        )}
        {field("username", "Username")}
        {field(
          "password",
          mode === "reset" ? "New password" : "Password",
          show ? "text" : "password",
        )}
        <label className="check">
          <input
            type="checkbox"
            checked={show}
            onChange={() => setShow(!show)}
          />
          Show password
        </label>
        {mode === "register" && (
          <label>
            Company you work for
            <select
              value={f.customer}
              onChange={(e) => set({ ...f, customer: e.target.value })}
            >
              {["Acme Aerospace", "Volt Motors", "MediCore"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        )}
        {mode !== "login" &&
          field("recovery", "Recovery word (used if you forget your password)")}
        {mode === "login" && (
          <button
            type="button"
            className="link"
            onClick={() => change("reset")}
          >
            Forgot password?
          </button>
        )}
        {err && <p role="alert">{err}</p>}
        <button disabled={busy}>{busy ? "Please wait…" : action}</button>
        <button
          type="button"
          className="ghost"
          onClick={() => change(mode === "login" ? "register" : "login")}
        >
          {mode === "login" ? "Register" : "Back to sign in"}
        </button>
      </form>
    </div>
  );
}

function Drawer({ title, onClose, children }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onClose();
    addEventListener("keydown", k);
    return () => removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="veil" onClick={onClose}>
      <aside
        role="dialog"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <h2>{title}</h2>
          <p className="by">[Company's name] FactoryIQ client portal</p>
          <button className="ghost" onClick={onClose}>
            Close
          </button>
        </header>
        {children}
      </aside>
    </div>
  );
}

function Table({ cols, rows, onRow }) {
  const [sort, setSort] = useState([0, 1]);
  const list = [...rows].sort(
    (a, b) =>
      String(a.keys[sort[0]]).localeCompare(
        String(b.keys[sort[0]]),
        undefined,
        { numeric: true },
      ) * sort[1],
  );
  if (!list.length)
    return (
      <div className="panel empty">
        Nothing matches. Clear the search or filter.
      </div>
    );
  return (
    <div className="panel table">
      <table>
        <thead>
          <tr>
            {cols.map((c, n) => (
              <th key={c}>
                <button
                  onClick={() => setSort([n, sort[0] === n ? -sort[1] : 1])}
                >
                  {c}
                  {sort[0] === n ? (sort[1] > 0 ? " ↑" : " ↓") : ""}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.map((r) => (
            <tr
              key={r.id}
              className={onRow ? "click" : ""}
              tabIndex={onRow ? 0 : undefined}
              onClick={() => onRow?.(r.id)}
              onKeyDown={(e) => e.key === "Enter" && onRow?.(r.id)}
            >
              {r.cells.map((c, n) => (
                <td key={n} data-label={cols[n]}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Dashboard({ programs, items, go, open }) {
  const pending = items.filter((i) => i.status !== "Closed");
  const plan = programs.reduce((s, p) => s + p.planned, 0),
    out = programs.reduce((s, p) => s + p.actual, 0);
  const n = (h) => programs.filter((p) => p.health === h).length,
    t = programs.length || 1;
  return (
    <>
      <div className="kpis">
        {[
          ["Active programs", programs.length, "Programs"],
          ["At risk", n("Yellow") + n("Red"), "Programs"],
          [
            "Output vs plan",
            (plan ? Math.round((out / plan) * 100) : 0) + "%",
            "Programs",
          ],
          [
            "Open quality issues",
            pending.filter((i) => i.module === "QUALITY").length,
            "QUALITY",
          ],
        ].map(([k, v, to]) => (
          <button key={k} onClick={() => go(to)}>
            <span>{k}</span>
            <strong>{v}</strong>
          </button>
        ))}
      </div>
      <div className="cols">
        <div className="panel">
          <h3>Output against plan</h3>
          {programs.map((p) => (
            <button className="bar" key={p.id} onClick={() => open(p.id)}>
              <span>{p.name}</span>
              <div>
                <i
                  style={{
                    width: Math.min(100, (p.actual / p.planned) * 100) + "%",
                  }}
                />
              </div>
              <small>
                {p.actual} / {p.planned}
              </small>
            </button>
          ))}
        </div>
        <div className="panel">
          <h3>Portfolio health</h3>
          <div className="graph">
            {["Green", "Yellow", "Red"].map((h, i) => (
              <button
                key={h}
                onClick={() => go("Programs")}
                aria-label={n(h) + " " + h}
              >
                <b>{n(h)}</b>
                <i className={h} style={{ height: (n(h) / t) * 150 + "px" }} />
                <span>{["On track", "Watch", "At risk"][i]}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="panel">
        <h3>Needs attention</h3>
        {pending
          .filter((i) => i.priority === "High")
          .map((i) => (
            <button className="alert" key={i.id} onClick={() => go(i.module)}>
              <Badge v={i.status} />
              <b>{i.title}</b>
              <small>{NAMES[i.module]}</small>
            </button>
          ))}
      </div>
    </>
  );
}

function Profile({ token }) {
  const [d, setD] = useState(null),
    [err, setErr] = useState(false);
  useEffect(() => {
    api("/profile", token)
      .then(setD)
      .catch(() => setErr(true));
  }, [token]);
  if (err)
    return <p role="alert">Could not load your profile. Sign in again.</p>;
  if (!d) return <p>Loading…</p>;
  return (
    <dl>
      {Object.entries(d).map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v || "Not provided"}</dd>
        </div>
      ))}
    </dl>
  );
}

function App() {
  const [user, setUser] = useState(() =>
    JSON.parse(sessionStorage.getItem("fiq") || "null"),
  );
  const [data, setData] = useState(null),
    [page, setPage] = useState("Dashboard"),
    [q, setQ] = useState(""),
    [filter, setFilter] = useState("All");
  const [me, setMe] = useState(false);
  const [sel, setSel] = useState(null),
    [form, setForm] = useState(null),
    [toast, setToast] = useState(""),
    [dark, setDark] = useState(() => localStorage.getItem("dark") === "1");
  const signOut = useCallback(() => {
    sessionStorage.removeItem("fiq");
    setUser(null);
    setData(null);
    setPage("Dashboard");
    setSel(null);
    setForm(null);
    setMe(false);
  }, []);
  const load = useCallback(
    () =>
      user &&
      api("/data", user.token)
        .then(setData)
        .catch((s) =>
          s === 401 ? signOut() : setToast("Connection lost. Retrying…"),
        ),
    [user, signOut],
  );
  useEffect(() => {
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, [load]);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("dark", dark ? "1" : "0");
  }, [dark]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);
  if (!user)
    return (
      <Login
        onLogin={(u) => {
          sessionStorage.setItem("fiq", JSON.stringify(u));
          setUser(u);
        }}
      />
    );
  const go = (p) => {
    setPage(p);
    setQ("");
    setFilter("All");
    scrollTo(0, 0);
  };
  const { programs = [], items = [] } = data || {},
    admin = user.role === "ADMIN",
    name = (id) => programs.find((p) => p.id === +id)?.name || "";
  const hit = (s) => s.toLowerCase().includes(q.toLowerCase());
  const chips =
    page === "Programs"
      ? ["All", "Green", "Yellow", "Red"]
      : ["All", ...STATUS];
  const mine = items.filter((i) => i.module === page),
    rows = mine.filter(
      (i) =>
        (filter === "All" || i.status === filter) &&
        hit([i.title, i.type, name(i.programId)].join(" ")),
    );
  const save = (url, method, body, msg) =>
    api(url, user.token, method, body)
      .then(() => {
        setToast(msg);
        setForm(null);
        load();
      })
      .catch(() => setToast("Not saved. Please try again."));
  const csv = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([
        [
          ["Type", "Title", "Program", "Priority", "Status"],
          ...rows.map((i) => [
            i.type,
            i.title,
            name(i.programId),
            i.priority,
            i.status,
          ]),
        ]
          .map((r) =>
            r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","),
          )
          .join("\n"),
      ]),
    );
    a.download = page + ".csv";
    a.click();
  };
  const p = programs.find((x) => x.id === sel);
  const input = (k, label, opts) => (
    <label>
      {label}
      {opts ? (
        <select
          value={form[k]}
          onChange={(e) => setForm({ ...form, [k]: e.target.value })}
        >
          {opts.map(([v, t]) => (
            <option key={v} value={v}>
              {t}
            </option>
          ))}
        </select>
      ) : (
        <input
          required
          value={form[k]}
          onChange={(e) => setForm({ ...form, [k]: e.target.value })}
        />
      )}
    </label>
  );
  return (
    <div className="shell">
      <nav>
        <b>FactoryIQ</b>
        {Object.keys(PAGES).map((k) => (
          <button
            key={k}
            aria-current={page === k ? "page" : undefined}
            onClick={() => go(k)}
          >
            <Icon k={k} />
            <span>{NAMES[k] || k}</span>
          </button>
        ))}
      </nav>
      <main>
        <header>
          <div>
            <h1>{NAMES[page] || page}</h1>
            <small>
              <i className="live" />
              Live, refreshes every 8 seconds
            </small>
          </div>
          <button
            className="profile"
            onClick={() => setMe(true)}
            aria-label="Open my profile"
          >
            <i>{user.name[0].toUpperCase()}</i>
            <span>
              {user.name}
              <small>{user.customer}</small>
            </span>
          </button>
          <button className="ghost" onClick={() => setDark(!dark)}>
            {dark ? "Light" : "Dark"} mode
          </button>
          <button className="ghost" onClick={signOut}>
            Sign out
          </button>
        </header>
        {!data ? (
          <div className="kpis">
            {[1, 2, 3, 4].map((i) => (
              <div className="skeleton" key={i} />
            ))}
          </div>
        ) : EXTRA[page] ? (
          <Extra
            key={page}
            page={page}
            api={api}
            user={user}
            programs={programs}
            items={items}
          />
        ) : page === "Dashboard" ? (
          <Dashboard programs={programs} items={items} go={go} open={setSel} />
        ) : (
          <>
            <div className="tools">
              <input
                type="search"
                placeholder="Search"
                aria-label="Search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <div className="chips">
                {chips.map((c) => (
                  <button
                    key={c}
                    aria-pressed={filter === c}
                    onClick={() => setFilter(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
              {page !== "Programs" && (
                <button className="ghost" onClick={csv}>
                  Export CSV
                </button>
              )}
              {page !== "Programs" &&
                (admin || ["QUALITY", "SERVICE"].includes(page)) &&
                programs.length > 0 && (
                  <button
                    onClick={() =>
                      setForm({
                        module: page,
                        programId: programs[0].id,
                        type: {
                          QUALITY: "NCR",
                          SUPPLY: "PO",
                          SERVICE: "RMA",
                          DOCUMENT: "ECO",
                        }[page],
                        title: "",
                        priority: "Medium",
                      })
                    }
                  >
                    Add record
                  </button>
                )}
            </div>
            {page === "Programs" ? (
              <Table
                cols={["Program", "Site", "Stage", "Progress", "Health"]}
                onRow={setSel}
                rows={programs
                  .filter(
                    (x) =>
                      (filter === "All" || x.health === filter) &&
                      hit([x.name, x.customer, x.site, x.owner].join(" ")),
                  )
                  .map((x) => ({
                    id: x.id,
                    keys: [
                      x.name,
                      x.site,
                      STAGES.indexOf(x.stage),
                      x.progress,
                      x.health,
                    ],
                    cells: [
                      <>
                        <b>{x.name}</b>
                        <small>{x.customer}</small>
                      </>,
                      x.site,
                      x.stage,
                      <>
                        <progress max="100" value={x.progress} /> {x.progress}%
                      </>,
                      <Badge v={x.health} />,
                    ],
                  }))}
              />
            ) : (
              <Table
                key={page}
                cols={["Title", "Type", "Program", "Priority", "Status"]}
                rows={rows.map((i) => ({
                  id: i.id,
                  keys: [
                    i.title,
                    i.type,
                    name(i.programId),
                    ["Low", "Medium", "High"].indexOf(i.priority),
                    i.status,
                  ],
                  cells: [
                    <b>{i.title}</b>,
                    i.type,
                    name(i.programId),
                    <Badge v={i.priority} />,
                    admin ? (
                      <select
                        aria-label="Status"
                        className={"badge " + i.status.replace(" ", "-")}
                        value={i.status}
                        onChange={(e) =>
                          save(
                            "/items/" + i.id,
                            "PUT",
                            { status: e.target.value },
                            "Status updated",
                          )
                        }
                      >
                        {STATUS.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    ) : (
                      <Badge v={i.status} />
                    ),
                  ],
                }))}
              />
            )}
          </>
        )}
      </main>
      {p && (
        <Drawer title={p.name} onClose={() => setSel(null)}>
          <Badge v={p.health} />
          <div className="stages">
            {STAGES.map((s, n) => (
              <i key={s} className={n <= STAGES.indexOf(p.stage) ? "on" : ""}>
                {s}
              </i>
            ))}
          </div>
          <dl>
            {[
              ["Customer", p.customer],
              ["Site", p.site],
              ["Owner", p.owner],
              ["Progress", p.progress + "%"],
              ["Output", p.actual + " of " + p.planned],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <h3>Records</h3>
          {items
            .filter((i) => i.programId === p.id)
            .map((i) => (
              <p key={i.id} className="alert">
                <Badge v={i.status} />
                <b>{i.title}</b>
              </p>
            ))}
        </Drawer>
      )}
      {form && (
        <Drawer title="Add record" onClose={() => setForm(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save("/items", "POST", form, "Record added");
            }}
          >
            {input(
              "programId",
              "Program",
              programs.map((x) => [x.id, x.name]),
            )}
            {input("type", "Type")}
            {input("title", "Title")}
            {input(
              "priority",
              "Priority",
              ["Low", "Medium", "High"].map((x) => [x, x]),
            )}
            <button>Save record</button>
          </form>
        </Drawer>
      )}
      {me && (
        <Drawer title="My profile" onClose={() => setMe(false)}>
          <Profile token={user.token} />
        </Drawer>
      )}
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
