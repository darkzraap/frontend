import { useEffect, useState, useMemo } from "react";
import API_INSTANCE from "../services/auth";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  getFilteredRowModel,
} from "@tanstack/react-table";
import { motion, AnimatePresence } from "framer-motion";

const API_FOREMEN = "/foremen";
const API_CITIES = "/cities";

// --- Sub-Component: Editable Text Cell ---
function EditableCell({ value: initialValue, row, column, updateData }) {
  const [value, setValue] = useState(initialValue || "");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => { setValue(initialValue || ""); }, [initialValue]);

  const onBlur = async () => {
    if (value === initialValue) return;
    setIsSaving(true);
    await updateData(row.original.id, column.id, value);
    setTimeout(() => setIsSaving(false), 800);
  };

  return (
    <div className="relative flex items-center w-full min-w-[100px]">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={onBlur}
        className={`bg-transparent outline-none w-full border-b-2 transition-all duration-300 py-1 text-sm ${
          isSaving ? "border-green-400 text-green-600" : "border-transparent focus:border-[#8B3232] text-gray-700 font-medium"
        }`}
      />
    </div>
  );
}

// --- Sub-Component: Dropdown Select Cell for City ---
function SelectCityCell({ value, row, updateData, cities }) {
  const [isSaving, setIsSaving] = useState(false);

  const handleChange = async (e) => {
    const newCityId = e.target.value;
    setIsSaving(true);
    await updateData(row.original.id, "city_id", newCityId);
    setTimeout(() => setIsSaving(false), 800);
  };

  return (
    <div className="relative w-full">
      <select
        value={value || ""}
        onChange={handleChange}
        className={`bg-transparent outline-none w-full border-b-2 transition-all duration-300 py-1 text-sm cursor-pointer ${
          isSaving ? "border-green-400 text-green-600" : "border-transparent focus:border-[#8B3232] text-gray-700 font-medium"
        }`}
      >
        <option value="" disabled>Pilih Kota</option>
        {cities.map((city) => (
          <option key={city.id} value={city.id}>
            {city.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function ForemanTable() {
  const [data, setData] = useState([]);
  const [cities, setCities] = useState([]); // Master data kota
  const [globalFilter, setGlobalFilter] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  // Fetch data Foremen & Cities
  const fetchData = async () => {
    try {
      const [foremenRes, citiesRes] = await Promise.all([
        API_INSTANCE.get(API_FOREMEN),
        API_INSTANCE.get(API_CITIES)
      ]);
      setData(foremenRes.data?.data || foremenRes.data || []);
      setCities(citiesRes.data?.data || citiesRes.data || []);
    } catch (err) {
      handleNotify("Gagal sinkronisasi data");
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleNotify = (msg) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(null), 4000);
  };

  const updateData = async (id, columnId, newValue) => {
    const originalData = [...data];
    // Optimistic Update
    setData(old => old.map(row => (row.id === id ? { ...row, [columnId]: newValue } : row)));

    try {
      await API_INSTANCE.put(`${API_FOREMEN}/${id}`, { [columnId]: newValue });
    } catch (err) {
      if (err.response?.data?.errors) {
        handleNotify(Object.values(err.response.data.errors)[0][0]);
      } else {
        handleNotify("Gagal memperbarui data");
      }
      setData(originalData);
    }
  };

const createData = async () => {
  if (cities.length === 0) return handleNotify("Tambahkan data City terlebih dahulu!");
  
  try {
    // Gunakan nilai unik sementara agar tidak error 'Unique Constraint'
    const tempSuffix = Math.floor(Math.random() * 1000); 
    
    await API_INSTANCE.post(API_FOREMEN, { 
      name: "New Foreman",
      phone: `new-${tempSuffix}`, // Agar tidak duplikat dengan "-" sebelumnya
      city_id: null,              // Kirim null agar terbaca 'nullable' di Laravel
      address: "-",
      bank: "-",
      acc: `acc-${tempSuffix}`,   // Agar tidak duplikat
      bankname: "-"
    });
    fetchData(); 
  } catch (err) {
    // TIPS: Cek console log untuk melihat pesan error asli dari Laravel
    console.error(err.response?.data); 
    handleNotify(err.response?.data?.message || "Gagal menambah data baru");
  }
};

  const confirmDelete = async () => {
    try {
      await API_INSTANCE.delete(`${API_FOREMEN}/${deleteTarget}`);
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      handleNotify("Gagal menghapus data");
    }
  };

  const columns = useMemo(() => [
    {
      header: "Foreman Name",
      accessorKey: "name",
      cell: (info) => <EditableCell value={info.getValue()} row={info.row} column={info.column} updateData={updateData} />,
    },
    {
      header: "Address",
      accessorKey: "address",
      cell: (info) => <EditableCell value={info.getValue()} row={info.row} column={info.column} updateData={updateData} />,
    },
    {
      header: "Phone",
      accessorKey: "phone",
      cell: (info) => <EditableCell value={info.getValue()} row={info.row} column={info.column} updateData={updateData} />,
    },
    {
      header: "City",
      accessorKey: "city_id", // Harus city_id agar sesuai value select
      cell: (info) => (
        <SelectCityCell 
          value={info.getValue()} 
          row={info.row} 
          updateData={updateData} 
          cities={cities} 
        />
      ),
    },
    {
      header: "Bank",
      accessorKey: "bank",
      size: 80,
      cell: (info) => <EditableCell value={info.getValue()} row={info.row} column={info.column} updateData={updateData} />,
    },
    {
      header: "Account No",
      accessorKey: "acc",
      cell: (info) => <EditableCell value={info.getValue()} row={info.row} column={info.column} updateData={updateData} />,
    },
    {
      header: "On Behalf",
      accessorKey: "bankname",
      cell: (info) => <EditableCell value={info.getValue()} row={info.row} column={info.column} updateData={updateData} />,
    },
    {
      header: "Actions",
      id: "actions",
      size: 50,
      cell: ({ row }) => (
        <button onClick={() => setDeleteTarget(row.original.id)} className="p-2 text-gray-300 hover:text-red-600 transition-all">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      ),
    },
  ], [data, cities]); // Re-render jika cities berubah

  const table = useReactTable({
    data,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div className="relative min-h-screen bg-gray-50/30 p-4 md:p-8">
      {/* Toast Error */}
      <AnimatePresence>
        {errorMsg && (
          <motion.div initial={{ opacity: 0, y: -20, x: "-50%" }} animate={{ opacity: 1, y: 30, x: "-50%" }} exit={{ opacity: 0 }} className="fixed top-0 left-1/2 z-[999] bg-[#8B3232] text-white px-6 py-3 rounded-full shadow-2xl font-bold border border-white/20 backdrop-blur-md">
            {errorMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-[95%] mx-auto bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 p-6 md:p-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
          <div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tighter">Foreman Master</h2>
            <p className="text-gray-400 font-medium text-sm">Manage mandor data and tied them to valid cities.</p>
          </div>
          <button onClick={createData} className="bg-[#8B3232] text-white px-8 py-3 rounded-2xl hover:bg-black transition-all shadow-lg font-black active:scale-95 text-sm">+ ADD FOREMAN</button>
        </div>

        <div className="relative mb-8">
          <input value={globalFilter ?? ""} onChange={(e) => setGlobalFilter(e.target.value)} placeholder="Search name, phone, or bank..." className="w-full bg-gray-50 rounded-2xl px-6 py-4 outline-none focus:ring-4 focus:ring-red-50 transition-all font-semibold text-sm" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-separate border-spacing-y-2">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th key={header.id} className="px-4 py-2 text-gray-400 font-black uppercase text-[10px] tracking-widest">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              <AnimatePresence mode="popLayout">
                {table.getRowModel().rows.map((row) => (
                  <motion.tr layout key={row.original.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="group">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-2 bg-gray-50/50 group-hover:bg-white group-hover:shadow-lg transition-all first:rounded-l-2xl last:rounded-r-2xl border-y border-transparent group-hover:border-red-50">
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

      {/* Delete Modal */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDeleteTarget(null)} className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="relative bg-white p-8 rounded-[2rem] shadow-2xl max-w-xs w-full text-center">
              <h3 className="text-xl font-black mb-2 tracking-tighter">Delete Foreman?</h3>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setDeleteTarget(null)} className="flex-1 py-3 bg-gray-100 rounded-xl font-bold text-gray-400 text-sm">BACK</button>
                <button onClick={confirmDelete} className="flex-1 py-3 bg-[#8B3232] text-white rounded-xl font-bold text-sm">DELETE</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}