import React, { useEffect, useState } from "react";
export const EXTRA = {
  SCHEDULE: ["MILESTONE"],
  PRODUCTION: ["WORKORDER", "DEFECT"],
  STOCK: ["INVENTORY", "CERT"],
  HUB: ["COMMENT", "FILE", "ARTICLE"],
  ACTIVITY: [],
};

const days = (d) => Math.ceil((new Date(d) - Date.now()) / 864e5);
export default function Extra({ page, api, user, programs, items }) {
  const [list, setList] = useState([]),
    [pid, setPid] = useState("all"),
    [q, setQ] = useState(""),
    [f, setF] = useState({}),
    [msg, setMsg] = useState("");
  const load = () =>
    api("/entries", user.token)
      .then(setList)
      .catch(() => setMsg("Could not load. Check the backend."));
  useEffect(() => {
    load();
    const t = setInterval(load, 8000);
    return () => clearInterval(t);
  }, []);
  const admin = user.role === "ADMIN",
    kinds = EXTRA[page].filter((k) => admin || ["COMMENT", "FILE"].includes(k)),
    kind = f.kind || kinds[0];
  const name = (id) => programs.find((p) => p.id === id)?.name || "";
  const rows = list.filter((e) => pid === "all" || e.programId === +pid),
    of = (k) => rows.filter((e) => e.kind === k);
  const add = (ev) => {
    ev.preventDefault();
    const form = ev.target;
    api("/entries", user.token, "POST", {
      ...f,
      kind,
      programId: +(f.programId || programs[0].id),
      status: "Open",
    })
      .then(() => {
        setF({ kind });
        form.reset();
        setMsg("Saved");
        load();
      })
      .catch(() => setMsg("Not saved."));
  };
  const file = (ev) => {
    const x = ev.target.files[0];
    if (!x) return;
    if (x.size > 700000) {
      setMsg("Choose a file under 700 KB.");
      ev.target.value = "";
      return;
    }
    const r = new FileReader();
    r.onload = () => setF((o) => ({ ...o, title: x.name, detail: r.result }));
    r.readAsDataURL(x);
  };
  const input = (k, label, type = "text") => (
    <label>
      {label}
      <input
        required={k !== "detail"}
        type={type}
        value={f[k] || ""}
        onChange={(e) => setF({ ...f, [k]: e.target.value })}
      />
    </label>
  );
  const card = (title, children) => (
    <div className="panel">
      <h3>{title}</h3>
      {children}
    </div>
  );
  const line = (e, badge, tone, info) => (
    <p className="alert" key={e.id}>
      <span className={"badge " + tone}>{badge}</span>
      <b>{e.title}</b>
      <small>{info || name(e.programId)}</small>
    </p>
  );
  const ms = of("MILESTONE"),
    from = Math.min(...ms.map((m) => +new Date(m.start))),
    span = Math.max(...ms.map((m) => +new Date(m.due))) - from || 1;
  const late = (m) => m.status !== "Done" && days(m.due) < 0;
  const alerts = [
    ...of("MILESTONE")
      .filter(late)
      .map((e) => [e, "Delayed", "Red"]),
    ...of("INVENTORY")
      .filter((e) => e.qty < e.target)
      .map((e) => [e, "Low stock", "Yellow"]),
    ...of("CERT")
      .filter((e) => days(e.due) < 30)
      .map((e) => [e, "Expiring", "Yellow"]),
    ...items
      .filter(
        (i) =>
          i.priority === "High" &&
          i.status !== "Closed" &&
          (pid === "all" || i.programId === +pid),
      )
      .map((i) => [{ ...i, id: "i" + i.id }, "High priority", "Red"]),
  ];
  const pack = () => {
    const all = [
      ...rows,
      ...items.filter((i) => pid === "all" || i.programId === +pid),
    ];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([
        [
          "Program,Type,Title,Status",
          ...all.map((e) =>
            [name(e.programId), e.kind || e.type, e.title, e.status || ""]
              .map((v) => `"${String(v).replace(/"/g, '""')}"`)
              .join(","),
          ),
        ].join("\n"),
      ]),
    );
    a.download = "evidence-pack.csv";
    a.click();
  };
  const found = q
    ? [
        ...programs.map((p) => ({
          id: "p" + p.id,
          title: p.name,
          programId: p.id,
          t: "Program",
        })),
        ...items.map((i) => ({ ...i, id: "i" + i.id, t: i.type })),
        ...list.map((e) => ({ ...e, t: e.kind })),
      ].filter((x) => x.title.toLowerCase().includes(q.toLowerCase()))
    : [];
  const top = [...of("DEFECT")].sort((a, b) => b.qty - a.qty),
    max = top[0]?.qty || 1;
  const bar = (e, v, total, text) => (
    <div className="bar" key={e.id}>
      <span>
        {e.title}
        <small>{e.detail}</small>
      </span>
      <div>
        <i style={{ width: Math.min(100, (v / total) * 100) + "%" }} />
      </div>
      <small>{text}</small>
    </div>
  );
  return (
    <>
      <div className="tools">
        <select
          aria-label="Program"
          value={pid}
          onChange={(e) => setPid(e.target.value)}
        >
          <option value="all">All programs</option>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <button className="ghost" onClick={pack}>
          Download evidence pack
        </button>
        <button className="ghost" onClick={() => print()}>
          Print or save PDF
        </button>
      </div>
      {msg && <p role="status">{msg}</p>}
      {page === "SCHEDULE" &&
        card(
          "Milestone timeline",
          ms.map((m) => (
            <div className="bar" key={m.id}>
              <span>
                {m.title}
                <small>{name(m.programId)}</small>
              </span>
              <div>
                <i
                  style={{
                    marginLeft: ((new Date(m.start) - from) / span) * 100 + "%",
                    width:
                      ((new Date(m.due) - new Date(m.start)) / span) * 100 +
                      "%",
                    background: late(m) ? "#ee5a4f" : undefined,
                  }}
                />
              </div>
              <small>
                {late(m) ? "Late: " + (m.detail || "no reason") : m.status}
              </small>
            </div>
          )),
        )}
      {page === "PRODUCTION" && (
        <>
          {card(
            "Work orders: output vs plan",
            of("WORKORDER").map((e) =>
              bar(e, e.qty, e.target, e.qty + " / " + e.target),
            ),
          )}
          {card(
            "Defect Pareto",
            top.map((e) => bar(e, e.qty, max, e.qty + " defects")),
          )}
        </>
      )}
      {page === "STOCK" && (
        <>
          {card(
            "Inventory against minimum",
            of("INVENTORY").map((e) =>
              line(
                e,
                e.qty + " in stock",
                e.qty < e.target ? "Red" : "Green",
                "Min " + e.target + ", " + e.detail,
              ),
            ),
          )}
          {card(
            "Certification expiry",
            of("CERT").map((e) =>
              line(
                e,
                days(e.due) + " days left",
                days(e.due) < 30 ? "Yellow" : "Green",
              ),
            ),
          )}
        </>
      )}
      {page === "HUB" &&
        card(
          "Threads, files and knowledge",
          rows
            .filter((e) => kinds.concat("ARTICLE").includes(e.kind))
            .reverse()
            .map((e) =>
              e.kind === "FILE" ? (
                <p className="alert" key={e.id}>
                  <a href={e.detail} download={e.title}>
                    {e.title}
                  </a>
                  <small>
                    {e.author}, {name(e.programId)}
                  </small>
                </p>
              ) : (
                line(
                  e,
                  e.kind.toLowerCase(),
                  "Green",
                  (e.detail ? e.detail + " · " : "") + e.author,
                )
              ),
            ),
        )}
      {page === "ACTIVITY" && (
        <>
          {card(
            "Search everything",
            <>
              <input
                type="search"
                placeholder="Programs, issues, parts, documents"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              {found.map((x) => line(x, x.t, "Green"))}
            </>,
          )}
          {card(
            "Alerts",
            alerts.map(([e, b, t]) => line(e, b, t)),
          )}
          {card(
            "Change history",
            of("HISTORY")
              .reverse()
              .map((e) =>
                line(
                  e,
                  e.author,
                  "Green",
                  new Date(e.created).toLocaleString(),
                ),
              ),
          )}
        </>
      )}
      {kinds.length > 0 &&
        programs.length > 0 &&
        card(
          "Add new",
          <form onSubmit={add}>
            <label>
              Type
              <select
                value={kind}
                onChange={(e) => setF({ kind: e.target.value })}
              >
                {kinds.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <label>
              Program
              <select
                value={f.programId || programs[0].id}
                onChange={(e) => setF({ ...f, programId: e.target.value })}
              >
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            {kind === "FILE" ? (
              <label>
                File
                <input type="file" required onChange={file} />
              </label>
            ) : (
              <>
                {input("title", "Title")}
                {input("detail", "Details")}
              </>
            )}
            {kind === "MILESTONE" && input("start", "Start", "date")}
            {["MILESTONE", "CERT"].includes(kind) &&
              input("due", "Due date", "date")}
            {["WORKORDER", "DEFECT", "INVENTORY"].includes(kind) &&
              input("qty", "Quantity", "number")}
            {["WORKORDER", "INVENTORY"].includes(kind) &&
              input("target", "Target or minimum", "number")}
            <button>Save</button>
          </form>,
        )}
    </>
  );
}
