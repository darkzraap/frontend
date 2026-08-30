import SpkReleaseYofc from "../components/SpkReleaseYofc";

export default function SpkReleaseyofc() {
  return (
    /* Gunakan bg-gray-50 agar kontras dengan card putih di dalamnya.
       Hapus padding yang terlalu ketat agar desain "Floating" tetap terasa.
    */
    <div className="min-h-screen bg-gray-50/50">
      {/* Header Section (Opsional jika ingin di luar tabel) */}
      <div className="max-w-7xl mx-auto px-8 pt-10">
        <nav className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">
          <span>SPK Release</span>
          <span>/</span>
          <span className="text-[#8B3232]">Procurement Control</span>
        </nav>
      </div>

      {/* Panggil SpkTable langsung. 
         Logika Form (Edit/Create) sudah otomatis muncul menggantikan tabel 
         saat tombol diklik karena state 'view' di dalam SpkTable.
      */}
      <SpkReleaseYofc />
    </div>
  );
}
