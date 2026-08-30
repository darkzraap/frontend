import { useEffect, useState, useMemo } from "react";
import API_INSTANCE from "../services/auth";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { motion, AnimatePresence } from "framer-motion";

const API = "/projects";

// --- Sub-Component: Editable Cell ---
function EditableCell({ value: initialValue, row, column, updateData }) {
  const [value, setValue] = useState(initialValue || "");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setValue(initialValue || "");
  }, [initialValue]);

  const onBlur = async () => {
    if (value === initialValue) return;
    setIsSaving(true);
    await updateData(row.original.id, column.id, value);
    setTimeout(() => setIsSaving(false), 800);
  };

  return (
    <div className="relative flex items-center w-full">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={onBlur}
        className={`bg-transparent outline-none w-full border-b-2 transition-all duration-300 py-1 ${
          isSaving 
            ? "border-green-400 text-green-600" 
            : "border-transparent focus:border-[#8B3232] text-gray-700 font-medium"
        }`}
      />
      <AnimatePresence>
        {isSaving && (
          <motion.span 
            initial={{ opacity: 0, scale: 0.8 }} 
            animate={{ opacity: 1, scale: 1 }} 
            exit={{ opacity: 0 }}
            className="absolute right-0 text-[9px] font-black text-green-500 uppercase bg-green-50 px-1.5 py-0.5 rounded"
          >
            ✓ Saved
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- Main Component: ProjectTable ---
export default function ProjectTable() {
  const [data, setData] = useState([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  // Load Data
  const fetchData = async () => {
    try {
      const res = await API_INSTANCE.get(API);
      setData(res.data?.data || res.data || []);
    } catch (err) {
      handleNotify("Gagal sinkronisasi dengan server", "error");
    }
  };

  useEffect(() => { fetchData(); }, []);

  // Handler Notifikasi
  const handleNotify = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(null), 4000);
  };

  // Update Logic (Laravel Request Validation Support)
const updateData = async (id, columnId, newValue) => {
  const originalData = [...data];
  
  // Ambil data baris yang sedang diedit berdasarkan ID
  const currentRow = data.find(row => row.id === id);
  if (!currentRow) return;

  // Konversi nilai baru
  const valueToSubmit = columnId === "total" ? parseFloat(newValue) || 0 : newValue;

  // Buat objek payload yang berisi data LENGKAP baris tersebut
  // Ini memastikan 'name' tetap terkirim saat kita update 'total'
  const updatedPayload = {
    ...currentRow,
    [columnId]: valueToSubmit
  };

  // Optimistic Update di UI
  setData(old =>
    old.map(row => (row.id === id ? updatedPayload : row))
  );

  try {
    // Kirim seluruh objek updatedPayload atau minimal name + total
await API_INSTANCE.put(`${API}/${id}`, {
  [columnId]: valueToSubmit 
});
  } catch (err) {
    if (err.response && err.response.data.errors) {
      handleNotify(Object.values(err.response.data.errors)[0][0]);
    } else {
      handleNotify("Gagal memperbarui data.");
    }
    setData(originalData); // Rollback jika error
  }
};
  const createData = async () => {
    try {
      await API_INSTANCE.post(API, { 
        name: "New Project Name", 
        code: "PRJ-" + Math.floor(100 + Math.random() * 900) 
      });
      fetchData(); 
    } catch (err) {
      handleNotify("Gagal menambahkan project baru");
    }
  };

  const confirmDelete = async () => {
    try {
      await API_INSTANCE.delete(`${API}/${deleteTarget}`);
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      handleNotify("Gagal menghapus data");
    }
  };

  // Definisi Kolom
  const columns = useMemo(() => [
    {
      header: "Code",
      accessorKey: "code",
      size: 100,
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
      header: "Project Name",
      accessorKey: "name",
      size: 300,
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
      header: "Created At",
      accessorKey: "created_at",
      size: 120,
      cell: (info) => (
        <span className="text-gray-400 font-mono text-xs">{info.getValue()}</span>
      ),
    },
    {
      header: "Actions",
      id: "actions",
      size: 80,
      cell: ({ row }) => (
        <button
          onClick={() => setDeleteTarget(row.original.id)}
          className="p-2 text-gray-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      ),
    },
  ], [data]);

  const table = useReactTable({
    data,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div className="relative min-h-screen bg-gray-50/30 p-8">
      
      {/* 🔔 Floating Error Toast */}
      <AnimatePresence>
        {errorMsg && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: "-50%" }}
            animate={{ opacity: 1, y: 30, x: "-50%" }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-0 left-1/2 z-[999] bg-[#8B3232] text-white px-8 py-4 rounded-[2rem] shadow-2xl flex items-center gap-4 min-w-[300px] justify-center border border-white/20 backdrop-blur-md"
          >
            <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center text-xs font-black">!</div>
            <span className="font-bold tracking-tight">{errorMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto bg-white rounded-[3rem] shadow-2xl shadow-gray-200/60 border border-gray-100 p-12"
      >
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-8">
          <div>
            <h2 className="text-4xl font-black text-gray-900 tracking-tighter">Setup Projects</h2>
            <p className="text-gray-400 font-medium mt-2">Manage your procurement project resources efficiently.</p>
          </div>
          <button
            onClick={createData}
            className="bg-[#8B3232] text-white px-10 py-4 rounded-[1.5rem] hover:bg-black transition-all shadow-2xl shadow-red-900/20 flex items-center gap-3 font-black active:scale-95"
          >
            <span className="text-2xl">+</span> NEW PROJECT
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative mb-12">
          <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 text-xl">🔍</div>
          <input
            value={globalFilter ?? ""}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search by code or project name..."
            className="w-full bg-gray-50/50 border-2 border-gray-50 rounded-[2rem] px-16 py-5 outline-none focus:bg-white focus:border-red-100 focus:ring-8 focus:ring-red-50/30 transition-all text-gray-700 font-semibold"
          />
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto min-h-[400px]">
          <table className="w-full text-left border-separate border-spacing-y-2">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th key={header.id} className="px-8 py-4 text-gray-400 font-black uppercase text-[11px] tracking-[0.25em]">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {table.getRowModel().rows.map((row) => (
                  <motion.tr 
                    layout
                    key={row.original.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="group"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-8 py-3 bg-gray-50/40 group-hover:bg-white group-hover:shadow-xl group-hover:shadow-gray-100/50 transition-all first:rounded-l-[1.5rem] last:rounded-r-[1.5rem] border-y border-transparent group-hover:border-red-50">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDeleteTarget(null)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-md" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative bg-white p-12 rounded-[3.5rem] shadow-2xl max-w-sm w-full text-center border border-gray-100">
              <div className="w-20 h-20 bg-red-50 text-[#8B3232] rounded-full flex items-center justify-center text-3xl mx-auto mb-6 font-black">!</div>
              <h3 className="text-3xl font-black text-gray-900 mb-4 tracking-tighter">Delete Project?</h3>
              <p className="text-gray-500 mb-10 leading-relaxed font-medium">This action will permanently remove the project from the database.</p>
              <div className="flex gap-4">
                <button onClick={() => setDeleteTarget(null)} className="flex-1 px-8 py-5 bg-gray-100 rounded-[1.5rem] font-black text-gray-400 hover:bg-gray-200 transition-colors">CANCEL</button>
                <button onClick={confirmDelete} className="flex-1 px-8 py-5 bg-[#8B3232] text-white rounded-[1.5rem] font-black shadow-lg shadow-red-900/20 hover:bg-black transition-all">DELETE</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}