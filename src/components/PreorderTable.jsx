import { useEffect, useState, useMemo, useRef, useCallback } from "react";
import API_INSTANCE from "../services/auth";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { motion, AnimatePresence } from "framer-motion";

const API = "/preorders";

// ─── Editable Cell ──────────────────────────────────────────────────────────
function EditableCell({
  value: initialValue,
  row,
  column,
  updateData,
  type = "text",
}) {
  const [value, setValue] = useState(initialValue ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    setValue(initialValue ?? "");
  }, [initialValue]);

  const onBlur = async () => {
    setIsFocused(false);
    if (value === initialValue) return;
    setIsSaving(true);
    await updateData(row.original.id, column.id, value);
    setTimeout(() => setIsSaving(false), 900);
  };

  return (
    <div className="relative group/cell">
      <input
        type={type}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={onBlur}
        style={{
          background: "transparent",
          outline: "none",
          width: "100%",
          border: "none",
          borderBottom: isSaving
            ? "1.5px solid #4ade80"
            : isFocused
              ? "1.5px solid #C0392B"
              : "1.5px solid transparent",
          padding: "4px 0",
          fontSize: "13px",
          fontFamily: "'DM Mono', monospace",
          color: isSaving ? "#16a34a" : "#1a1a2e",
          fontWeight: 500,
          transition: "border-color 0.2s, color 0.2s",
          letterSpacing: type === "number" ? "0.05em" : "0.01em",
        }}
      />
      <AnimatePresence>
        {isSaving && (
          <motion.div
            initial={{ opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 6 }}
            style={{
              position: "absolute",
              right: 0,
              top: "50%",
              transform: "translateY(-50%)",
              background: "#dcfce7",
              color: "#15803d",
              fontSize: "9px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              padding: "2px 7px",
              borderRadius: "99px",
              border: "1px solid #bbf7d0",
            }}
          >
            ✓ SAVED
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────
export default function PreorderTable() {
  const [data, setData] = useState([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const timerRef = useRef(null);

  // ── Data fetching ──
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const res = await API_INSTANCE.get(API);
      setData(res.data?.data || res.data || []);
    } catch {
      showToast("Gagal sinkronisasi data preorder", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ── Grand total ──
  const grandTotal = useMemo(
    () => data.reduce((sum, item) => sum + (parseFloat(item.total) || 0), 0),
    [data],
  );

  // ── Toast helper (debounced) ──
  const showToast = (msg, type = "error") => {
    clearTimeout(timerRef.current);
    setToast({ msg, type });
    timerRef.current = setTimeout(() => setToast(null), 4000);
  };

  // ── CRUD ──
  const updateData = useCallback(
    async (id, columnId, newValue) => {
      const originalData = [...data];
      const valueToSubmit =
        columnId === "total" ? parseFloat(newValue) || 0 : newValue;
      setData((old) =>
        old.map((row) =>
          row.id === id ? { ...row, [columnId]: valueToSubmit } : row,
        ),
      );
      try {
        await API_INSTANCE.put(`${API}/${id}`, { [columnId]: valueToSubmit });
      } catch (err) {
        const firstError = err.response?.data?.errors
          ? Object.values(err.response.data.errors)[0][0]
          : "Gagal memperbarui data.";
        showToast(firstError, "error");
        setData(originalData);
      }
    },
    [data],
  );

  const createData = async () => {
    try {
      await API_INSTANCE.post(API, {
        name: "PO-" + Math.floor(Math.random() * 10000),
        total: 0,
      });
      fetchData();
    } catch {
      showToast("Gagal menambahkan preorder baru", "error");
    }
  };

  const confirmDelete = async () => {
    try {
      await API_INSTANCE.delete(`${API}/${deleteTarget}`);
      setDeleteTarget(null);
      fetchData();
    } catch {
      showToast("Gagal menghapus data", "error");
    }
  };

  // ── Columns ──
  const columns = useMemo(
    () => [
      {
        header: "PO Name",
        accessorKey: "name",
        cell: (info) => (
          <EditableCell
            value={info.getValue()}
            row={info.row}
            column={info.column}
            updateData={updateData}
          />
        ),
      },
      {
        header: "Total (IDR)",
        accessorKey: "total",
        cell: (info) => (
          <EditableCell
            type="number"
            value={info.getValue()}
            row={info.row}
            column={info.column}
            updateData={updateData}
          />
        ),
      },
      {
        header: "Created",
        accessorKey: "created_at",
        cell: (info) => {
          const raw = info.getValue();
          if (!raw)
            return <span style={{ color: "#aaa", fontSize: 12 }}>—</span>;
          const date = new Date(raw);
          const formatted = new Intl.DateTimeFormat("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }).format(date);
          return (
            <span
              style={{
                fontFamily: "'DM Mono', monospace",
                fontSize: 11,
                color: "#888",
                background: "#f5f5f7",
                padding: "2px 8px",
                borderRadius: 6,
                border: "1px solid #e8e8ec",
                display: "inline-block",
              }}
            >
              {formatted}
            </span>
          );
        },
      },
      {
        header: "",
        id: "actions",
        cell: ({ row }) => (
          <button
            onClick={() => setDeleteTarget(row.original.id)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "6px",
              borderRadius: 8,
              color: "#ccc",
              display: "flex",
              alignItems: "center",
              transition: "color 0.15s, background 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = "#C0392B";
              e.currentTarget.style.background = "#fff0f0";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = "#ccc";
              e.currentTarget.style.background = "none";
            }}
            aria-label="Delete row"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
            </svg>
          </button>
        ),
      },
    ],
    [updateData],
  );

  const table = useReactTable({
    data,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  // ─── Render ──────────────────────────────────────────────────────────────
  return (
    <>
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,700;0,900;1,400&family=DM+Sans:wght@400;500;600&family=DM+Mono:wght@400;500&display=swap');

        :root {
          --crimson: #C0392B;
          --crimson-dark: #922b21;
          --crimson-light: #fdf2f2;
          --ink: #1a1a2e;
          --ink-soft: #4a4a6a;
          --mist: #f7f7fb;
          --border: #e8e8f0;
          --white: #ffffff;
        }

        * { box-sizing: border-box; }

        .po-root {
          min-height: 100vh;
          background: var(--mist);
          font-family: 'DM Sans', sans-serif;
          padding: 32px 24px;
          position: relative;
        }

        /* Background watermark */
        .po-root::before {
          content: 'PO';
          position: fixed;
          bottom: -60px;
          right: -30px;
          font-family: 'Fraunces', serif;
          font-size: 340px;
          font-weight: 900;
          color: rgba(192,57,43,0.04);
          pointer-events: none;
          line-height: 1;
          z-index: 0;
          user-select: none;
        }

        .po-inner {
          max-width: 1100px;
          margin: 0 auto;
          display: flex;
          gap: 24px;
          align-items: flex-start;
          position: relative;
          z-index: 1;
        }

        /* ── Card ── */
        .po-card {
          flex: 1;
          background: var(--white);
          border-radius: 24px;
          border: 1px solid var(--border);
          overflow: hidden;
        }

        /* ── Card Top Bar ── */
        .po-topbar {
          padding: 28px 32px 24px;
          border-bottom: 1px solid var(--border);
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 16px;
        }

        .po-title {
          font-family: 'Fraunces', serif;
          font-size: 36px;
          font-weight: 900;
          color: var(--ink);
          line-height: 1;
          letter-spacing: -0.02em;
          margin: 0;
        }

        .po-subtitle {
          margin: 6px 0 0;
          font-size: 13px;
          color: #999;
          font-weight: 400;
        }

        .po-count-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: var(--crimson-light);
          border: 1px solid #f5c6c2;
          border-radius: 99px;
          padding: 3px 10px;
          font-size: 11px;
          font-weight: 600;
          color: var(--crimson);
          margin-top: 10px;
          font-family: 'DM Mono', monospace;
        }

        .po-new-btn {
          background: var(--ink);
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 14px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          transition: background 0.15s, transform 0.1s;
          white-space: nowrap;
        }

        .po-new-btn:hover { background: var(--crimson); }
        .po-new-btn:active { transform: scale(0.97); }

        .po-new-btn-icon {
          width: 20px;
          height: 20px;
          background: rgba(255,255,255,0.15);
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          line-height: 1;
        }

        /* ── Search ── */
        .po-search-wrap {
          padding: 16px 32px;
          border-bottom: 1px solid var(--border);
          position: relative;
        }

        .po-search-icon {
          position: absolute;
          left: 48px;
          top: 50%;
          transform: translateY(-50%);
          color: #bbb;
          pointer-events: none;
        }

        .po-search-input {
          width: 100%;
          background: var(--mist);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 10px 14px 10px 38px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          color: var(--ink);
          outline: none;
          transition: border-color 0.15s, background 0.15s;
        }

        .po-search-input:focus {
          border-color: var(--crimson);
          background: white;
        }

        .po-search-input::placeholder { color: #bbb; }

        /* ── Table ── */
        .po-table-wrap { padding: 0 32px 24px; overflow-x: auto; min-height: 280px; }

        .po-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0 4px;
        }

        .po-table thead th {
          padding: 16px 12px 8px;
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.14em;
          color: #bbb;
          text-align: left;
        }

        .po-table tbody tr td {
          padding: 14px 12px;
          background: var(--mist);
          transition: background 0.12s;
          border-top: 1px solid transparent;
          border-bottom: 1px solid transparent;
          vertical-align: middle;
        }

        .po-table tbody tr:hover td {
          background: #fff8f7;
          border-color: #f5c6c2;
        }

        .po-table tbody tr td:first-child { border-radius: 12px 0 0 12px; }
        .po-table tbody tr td:last-child  { border-radius: 0 12px 12px 0; }

        /* ── Empty State ── */
        .po-empty {
          text-align: center;
          padding: 60px 0;
          color: #ccc;
          font-size: 14px;
        }

        .po-empty-icon {
          font-size: 48px;
          margin-bottom: 12px;
          display: block;
          opacity: 0.4;
        }

        /* ── Loading Skeleton ── */
        .po-skeleton {
          height: 46px;
          background: linear-gradient(90deg, #f5f5f7 25%, #eeeef5 50%, #f5f5f7 75%);
          background-size: 200% 100%;
          border-radius: 12px;
          margin-bottom: 4px;
          animation: shimmer 1.4s infinite;
        }

        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        /* ── Side card ── */
        .po-side {
          width: 260px;
          flex-shrink: 0;
          position: sticky;
          top: 32px;
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .po-stat-card {
          background: var(--ink);
          border-radius: 24px;
          padding: 28px 24px;
          color: white;
          overflow: hidden;
          position: relative;
        }

        .po-stat-card::before {
          content: '';
          position: absolute;
          top: -40px;
          right: -40px;
          width: 120px;
          height: 120px;
          background: rgba(192,57,43,0.3);
          border-radius: 50%;
        }

        .po-stat-card::after {
          content: '';
          position: absolute;
          bottom: -20px;
          left: -20px;
          width: 80px;
          height: 80px;
          background: rgba(255,255,255,0.04);
          border-radius: 50%;
        }

        .po-stat-label {
          font-family: 'DM Mono', monospace;
          font-size: 9px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.45);
          margin-bottom: 4px;
        }

        .po-stat-currency {
          font-family: 'DM Sans', sans-serif;
          font-size: 11px;
          font-weight: 500;
          color: rgba(255,255,255,0.4);
          margin-bottom: 2px;
        }

        .po-stat-amount {
          font-family: 'Fraunces', serif;
          font-size: 32px;
          font-weight: 900;
          color: white;
          line-height: 1.05;
          letter-spacing: -0.03em;
          word-break: break-all;
        }

        .po-stat-divider {
          height: 1px;
          background: rgba(255,255,255,0.08);
          margin: 20px 0;
        }

        .po-stat-row {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          margin-bottom: 10px;
          align-items: center;
        }

        .po-stat-row-label { color: rgba(255,255,255,0.45); font-weight: 400; }
        .po-stat-row-val   { color: white; font-weight: 600; font-family: 'DM Mono', monospace; font-size: 11px; }

        .po-note-card {
          background: white;
          border-radius: 16px;
          border: 1px solid var(--border);
          padding: 16px 18px;
          font-size: 11px;
          color: #aaa;
          line-height: 1.6;
        }

        .po-note-card strong { color: var(--crimson); font-weight: 600; display: block; margin-bottom: 4px; font-size: 10px; letter-spacing: 0.05em; text-transform: uppercase; }

        /* ── Toast ── */
        .po-toast-wrap {
          position: fixed;
          top: 24px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 9999;
        }

        /* ── Delete Modal ── */
        .po-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(26, 26, 46, 0.55);
          backdrop-filter: blur(6px);
          z-index: 9998;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
        }

        .po-modal-box {
          background: white;
          border-radius: 28px;
          padding: 40px;
          max-width: 360px;
          width: 100%;
          text-align: center;
          border: 1px solid var(--border);
        }

        .po-modal-icon {
          width: 64px;
          height: 64px;
          background: var(--crimson-light);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
        }

        .po-modal-title {
          font-family: 'Fraunces', serif;
          font-size: 28px;
          font-weight: 900;
          color: var(--ink);
          margin: 0 0 8px;
          letter-spacing: -0.02em;
        }

        .po-modal-sub {
          font-size: 13px;
          color: #999;
          margin: 0 0 28px;
        }

        .po-modal-btns {
          display: flex;
          gap: 10px;
        }

        .po-modal-cancel {
          flex: 1;
          padding: 13px;
          background: var(--mist);
          border: 1px solid var(--border);
          border-radius: 14px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: #888;
          cursor: pointer;
          transition: background 0.12s;
        }

        .po-modal-cancel:hover { background: #eee; }

        .po-modal-delete {
          flex: 1;
          padding: 13px;
          background: var(--crimson);
          border: none;
          border-radius: 14px;
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          font-weight: 600;
          color: white;
          cursor: pointer;
          transition: background 0.12s;
        }

        .po-modal-delete:hover { background: var(--crimson-dark); }

        @media (max-width: 900px) {
          .po-inner { flex-direction: column; }
          .po-side { width: 100%; position: static; }
        }
      `}</style>

      <div className="po-root">
        {/* ── Toast ── */}
        <div className="po-toast-wrap">
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -16, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 380, damping: 28 }}
                style={{
                  background: toast.type === "error" ? "#1a1a2e" : "#052e16",
                  color: "white",
                  padding: "12px 20px",
                  borderRadius: 16,
                  fontSize: 13,
                  fontWeight: 500,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  boxShadow: "0 8px 40px rgba(0,0,0,0.18)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  maxWidth: 360,
                }}
              >
                <span
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    background: toast.type === "error" ? "#C0392B" : "#16a34a",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 10,
                    fontWeight: 900,
                    flexShrink: 0,
                  }}
                >
                  {toast.type === "error" ? "!" : "✓"}
                </span>
                {toast.msg}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="po-inner">
          {/* ── Main Card ── */}
          <motion.div
            className="po-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            {/* Top bar */}
            <div className="po-topbar">
              <div>
                <h2 className="po-title">Preorder List</h2>
                <p className="po-subtitle">Kelola kode dan total preorder.</p>
                <div className="po-count-badge">
                  <span>●</span>
                  {data.length} item{data.length !== 1 ? "s" : ""}
                </div>
              </div>
              <button className="po-new-btn" onClick={createData}>
                <span className="po-new-btn-icon">+</span>
                Tambah PO
              </button>
            </div>

            {/* Search */}
            <div className="po-search-wrap">
              <svg
                className="po-search-icon"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <input
                className="po-search-input"
                placeholder="Cari preorder..."
                value={globalFilter ?? ""}
                onChange={(e) => setGlobalFilter(e.target.value)}
              />
            </div>

            {/* Table */}
            <div className="po-table-wrap">
              {isLoading ? (
                <div style={{ paddingTop: 16 }}>
                  {[...Array(4)].map((_, i) => (
                    <div
                      key={i}
                      className="po-skeleton"
                      style={{ animationDelay: `${i * 0.1}s` }}
                    />
                  ))}
                </div>
              ) : (
                <table className="po-table">
                  <thead>
                    {table.getHeaderGroups().map((hg) => (
                      <tr key={hg.id}>
                        {hg.headers.map((h) => (
                          <th key={h.id}>
                            {flexRender(
                              h.column.columnDef.header,
                              h.getContext(),
                            )}
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  <tbody>
                    <AnimatePresence mode="popLayout">
                      {table.getRowModel().rows.length === 0 ? (
                        <tr>
                          <td colSpan={columns.length}>
                            <div className="po-empty">
                              <span className="po-empty-icon">📋</span>
                              {globalFilter
                                ? "Tidak ada hasil ditemukan"
                                : "Belum ada data preorder"}
                            </div>
                          </td>
                        </tr>
                      ) : (
                        table.getRowModel().rows.map((row) => (
                          <motion.tr
                            layout
                            key={row.original.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: -12 }}
                            transition={{ duration: 0.18 }}
                          >
                            {row.getVisibleCells().map((cell) => (
                              <td key={cell.id}>
                                {flexRender(
                                  cell.column.columnDef.cell,
                                  cell.getContext(),
                                )}
                              </td>
                            ))}
                          </motion.tr>
                        ))
                      )}
                    </AnimatePresence>
                  </tbody>
                </table>
              )}
            </div>
          </motion.div>

          {/* ── Side Panel ── */}
          <motion.div
            className="po-side"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, delay: 0.1, ease: "easeOut" }}
          >
            {/* Grand Total Card */}
            <div className="po-stat-card">
              <div className="po-stat-label">Grand Total</div>
              <div className="po-stat-currency">IDR</div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={grandTotal}
                  className="po-stat-amount"
                  initial={{ opacity: 0.6, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                >
                  {grandTotal.toLocaleString("id-ID")}
                </motion.div>
              </AnimatePresence>

              <div className="po-stat-divider" />

              <div className="po-stat-row">
                <span className="po-stat-row-label">Total Item</span>
                <span className="po-stat-row-val">{data.length}</span>
              </div>
              <div className="po-stat-row">
                <span className="po-stat-row-label">Rata-rata</span>
                <span className="po-stat-row-val">
                  {data.length > 0
                    ? (grandTotal / data.length).toLocaleString("id-ID", {
                        maximumFractionDigits: 0,
                      })
                    : "—"}
                </span>
              </div>
              <div className="po-stat-row">
                <span className="po-stat-row-label">Filter aktif</span>
                <span className="po-stat-row-val">
                  {table.getFilteredRowModel().rows.length}/{data.length}
                </span>
              </div>
            </div>

            {/* Note Card */}
            <div className="po-note-card">
              <strong>Info</strong>
              Klik sel untuk mengedit langsung. Perubahan tersimpan otomatis
              saat kamu klik di luar kolom.
            </div>
          </motion.div>
        </div>

        {/* ── Delete Modal ── */}
        <AnimatePresence>
          {deleteTarget && (
            <motion.div
              className="po-modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteTarget(null)}
            >
              <motion.div
                className="po-modal-box"
                initial={{ scale: 0.92, opacity: 0, y: 10 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.92, opacity: 0, y: 10 }}
                transition={{ type: "spring", stiffness: 380, damping: 28 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="po-modal-icon">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#C0392B"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                    <path d="M10 11v6M14 11v6" />
                    <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
                  </svg>
                </div>
                <h3 className="po-modal-title">Hapus data?</h3>
                <p className="po-modal-sub">
                  Tindakan ini tidak bisa dibatalkan.
                </p>
                <div className="po-modal-btns">
                  <button
                    className="po-modal-cancel"
                    onClick={() => setDeleteTarget(null)}
                  >
                    Batal
                  </button>
                  <button className="po-modal-delete" onClick={confirmDelete}>
                    Hapus
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
