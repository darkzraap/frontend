import { useEffect, useState, useMemo, useCallback } from "react";
import API_INSTANCE from "../services/auth";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { motion, AnimatePresence } from "framer-motion";

// --- TIPTAP IMPORTS ---
import { useEditor, EditorContent } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { Placeholder } from "@tiptap/extension-placeholder";
import { Underline } from "@tiptap/extension-underline";
import { TextAlign } from "@tiptap/extension-text-align";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import { Highlight } from "@tiptap/extension-highlight";

import { Trash2, Plus, Search, Info, CheckCircle2 } from "lucide-react";

const API = "/sows";

// ================= WORK CELL COMPONENT =================
function EditableWorkCell({ value: initialValue, row, column, updateData }) {
  const [localValue, setLocalValue] = useState(initialValue || "");

  useEffect(() => {
    setLocalValue(initialValue || "");
  }, [initialValue]);

  const onBlur = () => {
    if (localValue !== initialValue) {
      updateData(row.original.id, column.id, localValue);
    }
  };

  return (
    <input
      className="bg-transparent border-b border-transparent hover:border-gray-200 focus:border-blue-500 focus:outline-none w-full font-bold text-gray-800 p-1 transition-all"
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
      onBlur={onBlur}
      placeholder="Nama Pekerjaan..."
    />
  );
}

// ================= EDITOR CELL COMPONENT =================
function EditableSowCell({ value: initialValue, row, column, updateData }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: "Detail Scope of Work..." }),
    ],
    content: initialValue || "",
    autofocus: 'end',
  });

  useEffect(() => {
    if (editor && initialValue !== editor.getHTML()) {
      editor.commands.setContent(initialValue || "");
    }
  }, [initialValue, editor]);

  const handleSave = async () => {
    if (!editor) return;
    const html = editor.getHTML();
    if (html !== initialValue) {
      setIsSaving(true);
      await updateData(row.original.id, column.id, html);
      setTimeout(() => setIsSaving(false), 1000);
    }
    setIsEditing(false);
  };

  if (!editor) return null;

  if (!isEditing) {
    return (
      <div 
        onClick={() => setIsEditing(true)} 
        className="cursor-text min-h-[45px] p-2 rounded-lg hover:bg-gray-50 border border-transparent hover:border-gray-200 transition-all group relative"
      >
        <div
          className="prose prose-sm max-w-none line-clamp-2 text-gray-600"
          dangerouslySetInnerHTML={{ 
            __html: initialValue || "<span class='text-gray-300 italic'>Klik untuk isi detail SOW...</span>" 
          }}
        />
        {isSaving && (
          <div className="absolute top-0 right-0 bg-blue-500 text-white text-[9px] px-2 py-0.5 rounded-bl-lg flex items-center gap-1 animate-pulse">
            <CheckCircle2 size={10} /> SAVED
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden border border-gray-200">
        <div className="flex flex-wrap items-center gap-1 p-3 bg-gray-50 border-b">
          <button type="button" onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleBold().run(); }} className={`p-2 rounded ${editor.isActive("bold") ? "bg-blue-600 text-white" : "hover:bg-gray-200 text-gray-600"}`}>B</button>
          <button type="button" onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleItalic().run(); }} className={`p-2 rounded ${editor.isActive("italic") ? "bg-blue-600 text-white" : "hover:bg-gray-200 text-gray-600"}`}>I</button>
          <button type="button" onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleUnderline().run(); }} className={`p-2 rounded ${editor.isActive("underline") ? "bg-blue-600 text-white" : "hover:bg-gray-200 text-gray-600"}`}>U</button>
          <div className="w-px h-6 bg-gray-300 mx-2" />
          <input type="color" onInput={(e) => editor.chain().focus().setColor(e.target.value).run()} className="w-6 h-6 cursor-pointer bg-transparent border-none" />
          <button onClick={handleSave} className="ml-auto bg-blue-600 hover:bg-black text-white px-6 py-2 rounded-xl text-xs font-black transition-all">SIMPAN SOW</button>
        </div>
        <div className="p-6 min-h-[300px] max-h-[60vh] overflow-y-auto bg-white">
          <EditorContent editor={editor} className="prose prose-sm max-w-none focus:outline-none" />
        </div>
      </motion.div>
    </div>
  );
}

// ================= MAIN COMPONENT =================
export default function SowTable() {
  const [data, setData] = useState([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const res = await API_INSTANCE.get(API);
      const result = res.data?.data || [];
      setData(result);
    } catch (err) {
      setErrorMsg("Koneksi ke server SOW terputus.");
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const updateData = async (id, columnId, value) => {
    const oldData = [...data];
    setData(curr => curr.map(row => (row.id === id ? { ...row, [columnId]: value } : row)));

    try {
      await API_INSTANCE.put(`${API}/${id}`, { [columnId]: value });
    } catch (err) {
      setData(oldData);
      setErrorMsg("Update gagal disimpan ke server.");
    }
  };

  const createData = async () => {
    try {
      await API_INSTANCE.post(API, { work: "Pekerjaan Baru", sow: "" });
      fetchData();
    } catch (error) {
      setErrorMsg("Gagal menambah baris SOW.");
    }
  };

  const confirmDelete = async () => {
    try {
      await API_INSTANCE.delete(`${API}/${deleteTarget}`);
      setDeleteTarget(null);
      fetchData();
    } catch {
      setErrorMsg("Gagal menghapus data.");
    }
  };

  const columns = useMemo(() => [
    {
      header: "Nama Pekerjaan",
      accessorKey: "work",
      size: 250, // Default width
      cell: (info) => (
        <EditableWorkCell 
          value={info.getValue()} 
          row={info.row} 
          column={info.column} 
          updateData={updateData} 
        />
      ),
    },
    {
      header: "Detail Scope of Work",
      accessorKey: "sow",
      size: 500, // Default width
      cell: (info) => (
        <EditableSowCell 
          value={info.getValue()} 
          row={info.row} 
          column={info.column} 
          updateData={updateData} 
        />
      ),
    },
    {
      header: "Tanggal",
      accessorKey: "created_at",
      size: 150,
      cell: (info) => <div className="text-[10px] text-gray-400 font-mono">{info.getValue()}</div>
    },
    {
      header: "Aksi",
      id: "actions",
      size: 80,
      cell: ({ row }) => (
        <button 
          onClick={() => setDeleteTarget(row.original.id)} 
          className="p-2 text-gray-300 hover:text-red-600 transition-colors"
        >
          <Trash2 size={18} />
        </button>
      ),
    },
  ], [data]);

  const table = useReactTable({
    data,
    columns,
    state: { globalFilter },
    columnResizeMode: "onChange", // Menambahkan mode resize
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div className="p-6 md:p-12 max-w-7xl mx-auto min-h-screen bg-gray-50/20">
      
      <AnimatePresence>
        {errorMsg && (
          <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }} className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-4 z-[1000] border-b-4 border-blue-500">
            <Info className="text-blue-400" size={20} /> 
            <span className="font-bold text-sm">{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)} className="text-[10px] uppercase font-black opacity-50 hover:opacity-100">Close</button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-5xl font-black italic tracking-tighter text-gray-900 uppercase">Master SOW</h1>
          <p className="text-blue-600 font-black text-xs tracking-[0.3em] uppercase">Logistics & Service Database</p>
        </div>
        <button onClick={createData} className="bg-blue-600 hover:bg-black text-white px-8 py-4 rounded-2xl flex items-center gap-3 font-black transition-all shadow-xl shadow-blue-100 active:scale-95">
          <Plus size={20} strokeWidth={3} /> ADD NEW SOW
        </button>
      </div>

      <div className="relative mb-8">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300" size={20} />
        <input
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder="Cari pekerjaan..."
          className="w-full bg-white border-2 border-gray-100 rounded-3xl py-5 pl-16 pr-6 outline-none focus:border-blue-200 transition-all text-lg font-medium shadow-sm"
        />
      </div>

      <div className="bg-white border border-gray-100 rounded-[2.5rem] shadow-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table 
            className="w-full text-left border-collapse" 
            style={{ width: table.getCenterTotalSize() }} // Mengatur lebar table sesuai kalkulasi resize
          >
            <thead>
              {table.getHeaderGroups().map((h) => (
                <tr key={h.id} className="bg-gray-50/50 border-b border-gray-100">
                  {h.headers.map((col) => (
                    <th 
                      key={col.id} 
                      className="p-6 text-[10px] font-black uppercase text-gray-400 tracking-widest relative group"
                      style={{ width: col.getSize() }} // Memberikan lebar dinamis pada th
                    >
                      {flexRender(col.column.columnDef.header, col.getContext())}
                      
                      {/* RESIZER HANDLE */}
                      <div
                        onMouseDown={col.getResizeHandler()}
                        onTouchStart={col.getResizeHandler()}
                        className={`absolute right-0 top-0 h-full w-1 cursor-col-resize select-none touch-none hover:bg-blue-500/50 transition-colors ${
                          col.column.getIsResizing() ? "bg-blue-600 w-1" : "bg-transparent"
                        }`}
                      />
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="border-b border-gray-50 hover:bg-blue-50/20 transition-colors">
                  {row.getVisibleCells().map((cell) => (
                    <td 
                      key={cell.id} 
                      className="p-6"
                      style={{ width: cell.column.getSize() }} // Memberikan lebar dinamis pada td
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[2000] p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white p-10 rounded-[3rem] max-w-sm w-full text-center shadow-2xl">
              <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash2 size={30} />
              </div>
              <h3 className="text-xl font-black mb-2 uppercase">Hapus Data?</h3>
              <p className="text-gray-500 text-sm mb-8">Data SOW akan dihapus permanen dari sistem.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteTarget(null)} className="flex-1 py-4 bg-gray-100 rounded-2xl font-bold">Batal</button>
                <button onClick={confirmDelete} className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-bold shadow-lg shadow-red-200">Hapus</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}