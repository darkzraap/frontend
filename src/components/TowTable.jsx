import { useEffect, useState, useMemo } from "react";
import API_INSTANCE from "../services/auth";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { motion, AnimatePresence } from "framer-motion";

const API = "/tows";

function EditableCell({ value: initialValue, row, updateData }) {
  const [value, setValue] = useState(initialValue || "");
  const [isSaving, setIsSaving] = useState(false);

  // Sync state if initialValue changes (important for search/filter)
  useEffect(() => {
    setValue(initialValue || "");
  }, [initialValue]);

  const onBlur = async () => {
    if (value === initialValue) return;
    
    setIsSaving(true);
    // PASS THE VALUE UP to update the local 'data' state immediately
    await updateData(row.original.id, value);
    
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
            : "border-transparent focus:border-red-400 text-gray-700"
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

export default function AowTable() {
  const [data, setData] = useState([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchData = async () => {
    try {
      const res = await API_INSTANCE.get(API);
      setData(res.data?.data || res.data || []);
    } catch (err) {
      console.error("API ERROR:", err);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // 🔥 CRITICAL FIX: Update the local 'data' state immediately so search doesn't overwrite it
  const updateData = async (id, newValue) => {
    // 1. Optimistic Update (Change the data in memory first)
    setData(old =>
      old.map(row => (row.id === id ? { ...row, work: newValue } : row))
    );

    try {
      // 2. Send to Server
      await API_INSTANCE.put(`${API}/${id}`, { work: newValue });
    } catch (err) {
      console.error("UPDATE ERROR:", err);
      fetchData(); // If server fails, revert to database values
    }
  };

  const confirmDelete = async () => {
    try {
      await API_INSTANCE.delete(`${API}/${deleteTarget}`);
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      console.error("DELETE ERROR:", err);
    }
  };

  const createData = async () => {
    try {
      await API_INSTANCE.post(API, { work: "New Work Entry" });
      fetchData(); 
    } catch (err) {
      console.error("CREATE ERROR:", err);
    }
  };

  const columns = useMemo(() => [

    {
      header: "Area of Working",
      accessorKey: "work",
      size: 300,
      cell: (info) => (
        <EditableCell 
          value={info.getValue()} 
          row={info.row} 
          updateData={updateData} 
        />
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
  ], []);

  const table = useReactTable({
    data,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    columnResizeMode: "onChange",
  });

  return (
    <div className="relative">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-[2.5rem] shadow-2xl shadow-gray-200/50 border border-gray-100 p-10"
      >
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
          <div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Setup TOW (Type Of Work)</h2>
            <p className="text-sm text-gray-400 mt-1">Configure operational working areas.</p>
          </div>
          <button
            onClick={createData}
            className="bg-[#8B3232] text-white px-8 py-3 rounded-2xl hover:bg-black transition-all shadow-xl shadow-red-900/10 flex items-center gap-2 font-bold active:scale-95"
          >
            <span className="text-xl">+</span> Add New
          </button>
        </div>

        <div className="relative mb-10">
          <div className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 text-xl">🔍</div>
          <input
            value={globalFilter ?? ""}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Search AOW..."
            className="w-full bg-gray-50/50 border-2 border-gray-50 rounded-[1.5rem] px-14 py-4 outline-none focus:bg-white focus:border-red-100 focus:ring-4 focus:ring-red-50/50 transition-all text-gray-700 font-medium"
          />
        </div>

       {/* ... existing code ... */}

<div className="overflow-x-auto">
  {/* Changed border-spacing-y-3 to border-spacing-y-1 */}
  <table className="w-full text-left border-separate border-spacing-y-1">
    <thead>
      {table.getHeaderGroups().map((headerGroup) => (
        <tr key={headerGroup.id}>
          {headerGroup.headers.map((header) => (
            <th key={header.id} className="px-6 py-2 text-gray-400 font-black uppercase text-[10px] tracking-[0.2em]">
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
              <td 
                key={cell.id} 
                /* Changed py-5 to py-2 for tighter rows */
                className="px-6 py-2 bg-gray-50/50 group-hover:bg-white group-hover:shadow-md transition-all first:rounded-l-[1.2rem] last:rounded-r-[1.2rem] border-y border-transparent group-hover:border-red-50"
              >
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </td>
            ))}
          </motion.tr>
        ))}
      </AnimatePresence>
    </tbody>
  </table>
</div>

{/* ... rest of the code ... */}
      </motion.div>

      {/* Delete Confirmation */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDeleteTarget(null)} className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative bg-white p-10 rounded-[3rem] shadow-2xl max-w-sm w-full text-center">
              <h3 className="text-2xl font-black text-gray-900 mb-3">Delete?</h3>
              <p className="text-gray-500 mb-10 leading-relaxed">This action is permanent.</p>
              <div className="flex gap-4">
                <button onClick={() => setDeleteTarget(null)} className="flex-1 px-6 py-4 bg-gray-100 rounded-[1.25rem] font-bold">Cancel</button>
                <button onClick={confirmDelete} className="flex-1 px-6 py-4 bg-red-600 text-white rounded-[1.25rem] font-bold">Delete</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}