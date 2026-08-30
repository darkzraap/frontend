import { useEffect, useState, useMemo } from "react";
import API_INSTANCE from "../services/auth";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { motion, AnimatePresence } from "framer-motion";

// --- IMPORT TIPTAP (Rombak cara import agar lebih stabil di Vite) ---
// --- IMPORT TIPTAP (Gunakan Named Export untuk semua agar konsisten) ---
import { useEditor, EditorContent } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit"; // Tambahkan kurung kurawal
import { Placeholder } from "@tiptap/extension-placeholder"; // Tambahkan kurung kurawal
import { Underline } from "@tiptap/extension-underline"; // Tambahkan kurung kurawal
import { TextAlign } from "@tiptap/extension-text-align"; // Tambahkan kurung kurawal
import { TextStyle } from "@tiptap/extension-text-style"; // Tambahkan kurung kurawal
import { Color } from "@tiptap/extension-color"; 
import { Highlight } from "@tiptap/extension-highlight"; // Tambahkan kurung kurawal

import { Trash2, Plus, Search, Info, CheckCircle2, ChevronLeft } from "lucide-react";

const API = "/notes";

// ================= EDITOR CELL COMPONENT =================
function EditableNoteCell({ value: initialValue, row, column, updateData }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextStyle, // WAJIB ada agar Color & Highlight jalan
      Color,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: "Ketik catatan logistik di sini..." }),
    ],
    content: initialValue || "",
    // Pastikan editor fokus saat dibuka
    autofocus: 'end',
  });

  // Sinkronisasi isi editor jika data dari database berubah eksternal
  useEffect(() => {
    if (editor && initialValue !== editor.getHTML()) {
      editor.commands.setContent(initialValue || "");
    }
  }, [initialValue, editor]);

  const handleSave = async () => {
    if (!editor) return;
    const html = editor.getHTML();
    
    // Hanya simpan jika ada perubahan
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
        className="cursor-text min-h-[45px] group relative p-2 rounded-lg hover:bg-gray-50 transition-all border border-transparent hover:border-gray-200"
      >
        <div
          className="prose prose-sm max-w-none line-clamp-2 text-gray-700"
          dangerouslySetInnerHTML={{
            __html: initialValue || "<span class='text-gray-300 italic'>Klik untuk mengisi catatan...</span>",
          }}
        />
        {isSaving && (
          <div className="absolute top-0 right-0 bg-green-500 text-white text-[9px] px-2 py-0.5 rounded-bl-lg flex items-center gap-1 animate-pulse">
            <CheckCircle2 size={10} /> SAVED
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/20 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-gray-200 overflow-hidden"
      >
        {/* TOOLBAR */}
        <div className="flex flex-wrap items-center gap-1 p-3 bg-gray-50 border-b border-gray-100">
          <button 
            type="button"
            onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleBold().run(); }}
            className={`p-2 rounded-md ${editor.isActive("bold") ? "bg-red-600 text-white shadow-md" : "hover:bg-gray-200 text-gray-600"}`}
          >
            <span className="font-bold">B</span>
          </button>
          <button 
            type="button"
            onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleItalic().run(); }}
            className={`p-2 rounded-md ${editor.isActive("italic") ? "bg-red-600 text-white shadow-md" : "hover:bg-gray-200 text-gray-600"}`}
          >
            <span className="italic font-serif">I</span>
          </button>
          <button 
            type="button"
            onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleUnderline().run(); }}
            className={`p-2 rounded-md ${editor.isActive("underline") ? "bg-red-600 text-white shadow-md" : "hover:bg-gray-200 text-gray-600"}`}
          >
            <span className="underline">U</span>
          </button>

          <div className="w-px h-6 bg-gray-300 mx-2" />

          {/* COLOR PICKER */}
          <div className="relative flex items-center gap-2 bg-white border px-2 py-1 rounded-md">
            <span className="text-[10px] font-bold text-gray-400">TEXT</span>
            <input
              type="color"
              onInput={(e) => editor.chain().focus().setColor(e.target.value).run()}
              className="w-5 h-5 p-0 border-none bg-transparent cursor-pointer"
            />
          </div>

          <button 
            type="button"
            onMouseDown={(e) => { e.preventDefault(); editor.chain().focus().toggleHighlight().run(); }}
            className={`p-2 rounded-md ${editor.isActive("highlight") ? "bg-yellow-400 text-black" : "hover:bg-gray-200 text-gray-600"}`}
          >
            <span className="bg-yellow-200 px-1 rounded">H</span>
          </button>

          <button
            onClick={handleSave}
            className="ml-auto bg-red-600 hover:bg-black text-white px-6 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2"
          >
            SIMPAN CATATAN
          </button>
        </div>

        {/* EDITOR AREA */}
        <div className="p-6 min-h-[250px] max-h-[60vh] overflow-y-auto bg-white">
          <EditorContent editor={editor} className="prose prose-sm max-w-none focus:outline-none" />
        </div>
        
        <div className="p-3 bg-gray-50 border-t text-[10px] text-gray-400 text-center uppercase tracking-widest font-bold">
          Press "SIMPAN CATATAN" to update database
        </div>
      </motion.div>
    </div>
  );
}

// ================= MAIN COMPONENT =================
export default function NoteTable() {
  const [data, setData] = useState([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const fetchData = async () => {
    try {
      const res = await API_INSTANCE.get(API);
      const result = res.data?.data || res.data || [];
      setData(Array.isArray(result) ? result : []);
    } catch (err) {
      setErrorMsg("Koneksi ke server terputus.");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateData = async (id, columnId, value) => {
    const oldData = [...data];
    setData((current) => current.map((row) => (row.id === id ? { ...row, [columnId]: value } : row)));

    try {
      await API_INSTANCE.put(`${API}/${id}`, { [columnId]: value });
    } catch {
      setData(oldData);
      setErrorMsg("Update gagal, mencoba mengembalikan data...");
    }
  };

const createData = async () => {
  try {
    // Kirim objek kosong atau string kosong yang valid
    const response = await API_INSTANCE.post(API, { note: "" });
    
    if (response.status === 201 || response.status === 200) {
      await fetchData();
      // Opsional: tampilkan pesan sukses singkat
    }
  } catch (error) {
    console.error("Detail Error:", error.response?.data); // Intip error aslinya di console
    setErrorMsg(error.response?.data?.message || "Gagal membuat baris baru.");
  }
};

  const confirmDelete = async () => {
    try {
      await API_INSTANCE.delete(`${API}/${deleteTarget}`);
      setDeleteTarget(null);
      fetchData();
    } catch {
      setErrorMsg("Penghapusan gagal.");
    }
  };

  const columns = useMemo(() => [
    {
      header: "Logistics Notes (Rich Text)",
      accessorKey: "note",
      cell: (info) => (
        <EditableNoteCell
          value={info.getValue()}
          row={info.row}
          column={info.column}
          updateData={updateData}
        />
      ),
    },
    {
      header: "Qty SPK",
      accessorKey: "spks_count",
      cell: (info) => <div className="text-center font-mono font-bold text-gray-600">{info.getValue() || 0}</div>
    },
    {
      header: "Tanggal Buat",
      accessorKey: "created_at",
      cell: (info) => <div className="text-xs text-gray-400 italic font-medium">{new Date(info.getValue()).toLocaleString('id-ID')}</div>
    },
    {
      header: "Aksi",
      id: "actions",
      cell: ({ row }) => (
        <div className="text-center">
          <button 
            onClick={() => setDeleteTarget(row.original.id)}
            className="p-2 text-gray-300 hover:text-red-600 hover:bg-red-50 rounded-full transition-all"
          >
            <Trash2 size={18} />
          </button>
        </div>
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
    <div className="p-6 md:p-12 max-w-7xl mx-auto min-h-screen bg-gray-50/30">
      
      {/* Toast Error */}
      <AnimatePresence>
        {errorMsg && (
          <motion.div 
            initial={{ y: 50, opacity: 0 }} 
            animate={{ y: 0, opacity: 1 }} 
            exit={{ y: 50, opacity: 0 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-black text-white px-8 py-4 rounded-2xl shadow-2xl flex items-center gap-4 z-[1000] border-t-4 border-red-600"
          >
            <Info className="text-red-500" size={24} /> 
            <span className="font-bold text-sm tracking-tight">{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)} className="ml-4 text-xs bg-white/10 px-2 py-1 rounded">Tutup</button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black italic tracking-tighter text-gray-900 leading-none mb-2">Note SPK Template</h1>
          <p className="text-gray-400 font-bold text-xs uppercase tracking-[0.2em]">Template</p>
        </div>
        <button
          onClick={createData}
          className="bg-[#8B3232] hover:bg-black text-white px-8 py-4 rounded-2xl flex items-center gap-3 font-black transition-all shadow-xl shadow-red-200 active:scale-95"
        >
          <Plus size={20} strokeWidth={3} /> NEW ENTRY
        </button>
      </div>

      <div className="relative mb-8 group">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-red-500 transition-colors" size={20} />
        <input
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder="Cari isi catatan atau data lainnya..."
          className="w-full bg-white border-2 border-gray-100 rounded-3xl py-5 pl-16 pr-6 outline-none focus:border-red-200 transition-all shadow-sm text-lg font-medium"
        />
      </div>

      <div className="bg-white border border-gray-100 rounded-[2.5rem] shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              {table.getHeaderGroups().map((h) => (
                <tr key={h.id} className="bg-gray-50/50 border-b border-gray-100">
                  {h.headers.map((col) => (
                    <th key={col.id} className="p-6 text-[11px] font-black uppercase text-gray-400 tracking-[0.15em]">
                      {flexRender(col.column.columnDef.header, col.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="border-b border-gray-50 hover:bg-red-50/30 transition-colors group">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="p-6">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="p-20 text-center">
                    <div className="text-gray-300 font-bold uppercase tracking-widest">Tidak ada data ditemukan</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL DELETE */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-[2000] p-4">
            <motion.div 
              initial={{ scale: 0.9, y: 20, opacity: 0 }} 
              animate={{ scale: 1, y: 0, opacity: 1 }} 
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className="bg-white p-10 rounded-[3rem] max-w-md w-full text-center shadow-2xl border-t-8 border-red-600"
            >
              <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Trash2 size={40} strokeWidth={2.5} />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-3">HAPUS DATA?</h3>
              <p className="text-gray-500 font-medium mb-8">Data yang dihapus dari sistem logistik tidak dapat dikembalikan lagi.</p>
              <div className="flex gap-4">
                <button onClick={() => setDeleteTarget(null)} className="flex-1 py-4 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-2xl font-black transition-all">BATAL</button>
                <button onClick={confirmDelete} className="flex-1 py-4 bg-red-600 hover:bg-black text-white rounded-2xl font-black shadow-lg shadow-red-200 transition-all">HAPUS SEKARANG</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}