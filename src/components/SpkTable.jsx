import { useEffect, useState, useMemo, useRef } from "react";
import API_INSTANCE from "../services/auth";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import SpkForm from "./SpkForm";

const BASE_URL = "http://127.0.0.1:8000";

export default function SpkTable() {
  const [data, setData] = useState([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [view, setView] = useState("table");
  const [editData, setEditData] = useState(null);
  const [columnSizing, setColumnSizing] = useState({}); // State untuk menampung ukuran kolom

  // Fungsi Helper untuk menghitung lebar teks agar auto-fit
  const calculateColumnWidths = (data) => {
    const defaultSizing = {};
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    context.font = "bold 12px Inter, sans-serif"; // Sesuaikan dengan font di UI

    columns.forEach((col) => {
      if (col.id === "actions") {
        defaultSizing[col.id] = 150;
        return;
      }

      // Ambil header sebagai panjang minimum
      let maxWidth = context.measureText(col.header).width + 50;

      // Scan 20 baris pertama untuk performa (atau seluruh data)
      data.slice(0, 50).forEach((row) => {
        const value = col.accessorKey
          ? col.accessorKey.split(".").reduce((o, i) => o?.[i], row)
          : "";

        const textWidth = context.measureText(String(value || "")).width + 40;
        if (textWidth > maxWidth) maxWidth = textWidth;
      });

      // Beri batas min/max agar tidak terlalu aneh
      defaultSizing[col.accessorKey || col.id] = Math.min(
        Math.max(maxWidth, col.size || 80),
        400,
      );
    });

    setColumnSizing(defaultSizing);
  };
  const handleExport = async () => {
    try {
      const response = await API_INSTANCE.get("/spks-export-list", {
        params: { type: "releasesemua" }, // Bisa disesuaikan dengan filter yang aktif jika ada
        responseType: "blob",
      });

      // Buat link download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;

      // Nama file default
      const date = new Date().toISOString().split("T")[0];
      link.setAttribute("download", `SPK_Export_${date}.xlsx`);

      document.body.appendChild(link);
      link.click();

      // Cleanup
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Gagal export Excel:", err);
      alert("Gagal mengunduh file Excel");
    }
  };
  // Cari bagian ini:
  const fetchData = async () => {
    try {
      // Pakai API_INSTANCE yang punya interceptor token
      const res = await API_INSTANCE.get("/spks");
      const fetchedData = res.data?.data || [];
      setData(fetchedData);

      if (fetchedData.length > 0) calculateColumnWidths(fetchedData);
    } catch (err) {
      console.error("Gagal sinkronisasi data:", err);
      // Jika 401, interceptor di auth.js akan otomatis mengurus logout
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = useMemo(
    () => [
      { header: "Date", accessorKey: "date", size: 70 },
      { header: "ID REF", accessorKey: "id_reference", size: 70 },

      { header: "Site ID", accessorKey: "site_id", size: 90 },
      {
        header: "No SPK",
        accessorKey: "no_final",
        size: 180,
        cell: (info) => (
          <span className="font-bold text-gray-900 tracking-tight">
            {info.getValue() || "-"}
          </span>
        ),
      },
      { header: "Name Final", accessorKey: "name_final", size: 200 },
      { header: "Project", accessorKey: "project.code", size: 90 },
      { header: "Foreman", accessorKey: "foreman.name", size: 130 },
      { header: "TOW", accessorKey: "tow.work", size: 100 },
      { header: "AOW", accessorKey: "aow.work", size: 100 },
      {
        header: "Status",
        accessorKey: "status.name",
        size: 130,
        cell: (info) => {
          const status = info.getValue();

          const statusConfig = {
            "Released Ok": "bg-emerald-50 text-emerald-700 border-emerald-200",
            Pending: "bg-amber-50 text-amber-700 border-amber-200",
            Revised: "bg-amber-50 text-amber-700 border-amber-200",
            "Need Approvement": "bg-blue-50 text-blue-700 border-blue-200",
            Rejected: "bg-red-50 text-red-700 border-red-200",
          };
          const colors =
            statusConfig[status] || "bg-gray-50 text-gray-600 border-gray-200";
          return (
            <div
              className={`px-2 py-0.5 rounded border text-[10px] font-black uppercase text-center ${colors}`}
            >
              {status}
            </div>
          );
        },
      },
      {
        header: "Subtotal",
        accessorKey: "subtotal",
        size: 130,
        cell: (info) => (
          <span className="font-mono font-bold text-gray-800 flex justify-end w-full">
            {parseFloat(info.getValue() || 0).toLocaleString("id-ID")}
          </span>
        ),
      },
      {
        header: "Actions",
        id: "actions",
        size: 3000,
        cell: ({ row }) => (
          <div className="flex gap-1.5 justify-center w-full">
            <button
              onClick={() => {
                setEditData(row.original);
                setView("form");
              }}
              className="px-3 py-1 bg-gray-900 text-white text-[10px] font-bold rounded hover:bg-blue-700 transition-all uppercase"
            >
              Edit
            </button>
            <button
              onClick={() =>
                window.open(
                  `${BASE_URL}/api/spks/export/${row.original.id}`,
                  "_blank",
                )
              }
              className="px-3 py-1 bg-white text-emerald-700 border border-emerald-300 text-[10px] font-bold rounded hover:bg-emerald-50 transition-all uppercase"
            >
              Excel
            </button>

            {/* Tombol PDF (K3) */}
            <button
              onClick={() =>
                window.open(
                  `${BASE_URL}/api/spks/k3/${row.original.id}`,
                  "_blank",
                )
              }
              className="px-3 py-1 bg-white text-red-700 border border-red-300 text-[10px] font-bold rounded hover:bg-red-50 transition-all uppercase"
            >
              PDF K3
            </button>
          </div>
        ),
      },
      { header: "PO Number", accessorKey: "preorder.name", size: 90 },
      { header: "Release By", accessorKey: "released.name", size: 90 },
      { header: "Details", accessorKey: "detail", size: 90 },
    ],
    [],
  );

  const table = useReactTable({
    data,
    columns,
    columnResizeMode: "onChange",
    state: { globalFilter, columnSizing },
    onColumnSizingChange: setColumnSizing, // Sync resize manual ke state
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const tableContainerRef = useRef(null);
  const { rows } = table.getRowModel();

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => tableContainerRef.current,
    estimateSize: () => 48,
    overscan: 10,
  });

  if (view === "form") {
    return (
      <SpkForm
        initialData={editData}
        onBack={() => {
          setView("table");
          setEditData(null);
          fetchData();
        }}
      />
    );
  }

  return (
    <div className="h-screen bg-gray-50 p-4 md:p-8 flex flex-col font-sans antialiased text-gray-900 overflow-hidden">
      {/* Header Section */}
      <div className="flex-none w-full max-w-[1500px] mx-auto mb-6 flex justify-between items-end px-2">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tighter">
            ALL <span className="text-red-600">SPK</span>
          </h1>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.3em]"></p>
        </div>
        <div className="flex gap-3">
          <input
            value={globalFilter ?? ""}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search records..."
            className="bg-white border-2 border-gray-100 px-4 py-2 rounded-xl text-[11px] font-bold w-64 outline-none focus:border-emerald-500/20 transition-all shadow-sm"
          />

          <button
            onClick={handleExport}
            className="bg-white text-emerald-700 border-2 border-emerald-100 px-6 py-2 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-emerald-50 transition-all shadow-md flex items-center gap-2"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            Export Excel
          </button>

          <button
            onClick={() => {
              setEditData(null);
              setView("form");
            }}
            className="bg-[#8B3232] text-white px-6 py-2 rounded-xl font-black text-xs uppercase tracking-widest hover:brightness-110 transition-all shadow-lg"
          >
            + New Order
          </button>
        </div>
      </div>

      <div className="flex-grow w-full max-w-[1500px] mx-auto bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col">
        {/* Single shared scroll container for header + body */}
        <div
          ref={tableContainerRef}
          className="flex-grow overflow-auto relative scrollbar-thin scrollbar-thumb-gray-300"
        >
          {/* Sticky Header — lives inside the scroll container */}
          <div className="sticky top-0 z-10 bg-gray-50 border-b border-gray-200">
            {table.getHeaderGroups().map((headerGroup) => (
              <div key={headerGroup.id} className="flex w-fit min-w-full">
                {headerGroup.headers.map((header) => (
                  <div
                    key={header.id}
                    className="relative px-4 py-4 text-[10px] font-black text-gray-500 uppercase tracking-widest flex items-center border-r border-gray-100 last:border-r-0 group bg-gray-50 shrink-0"
                    style={{ width: header.getSize() }}
                  >
                    {flexRender(
                      header.column.columnDef.header,
                      header.getContext(),
                    )}
                    <div
                      onMouseDown={header.getResizeHandler()}
                      onTouchStart={header.getResizeHandler()}
                      className={`absolute right-0 top-0 h-full w-1 bg-emerald-500 cursor-col-resize select-none touch-none opacity-0 group-hover:opacity-100 transition-opacity z-10 ${
                        header.column.getIsResizing()
                          ? "bg-emerald-600 opacity-100 w-2"
                          : ""
                      }`}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Virtual Body */}
          <div
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: "fit-content",
              minWidth: "100%",
              position: "relative",
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const row = rows[virtualRow.index];
              return (
                <div
                  key={row.id}
                  className="absolute top-0 left-0 w-full flex items-center border-b border-gray-50 hover:bg-emerald-50/20 transition-colors group"
                  style={{
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  {row.getVisibleCells().map((cell) => (
                    <div
                      key={cell.id}
                      className="px-4 text-[12px] text-gray-600 truncate border-r border-transparent group-hover:border-gray-50 last:border-0 h-full flex items-center shrink-0"
                      style={{ width: cell.column.getSize() }}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="flex-none bg-gray-50 border-t border-gray-200 px-6 py-3 flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">
          <span>Active SPK: {data.length}</span>
          <div className="flex gap-4">
            <span className="flex items-center gap-1.5">
              <i className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Released
              OK
            </span>
            <span className="flex items-center gap-1.5">
              <i className="w-1.5 h-1.5 bg-amber-500 rounded-full" /> Pending
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
