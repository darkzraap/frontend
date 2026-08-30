import { useState, useEffect, useMemo } from "react"; // 1. Tambah useMemo di sini
import API_INSTANCE from "../services/auth";
import Select from "react-select";

export default function SpkForm({ initialData, onBack }) {
  const [loading, setLoading] = useState(false);
  const [options, setOptions] = useState({
    projects: [],
    cities: [],
    aows: [],
    tows: [],
    statuses: [],
    preorders: [],
    releaseds: [],
    companies: [],
    foremen: [],
    managers: [],
    notes: [],
    units: [],
    sows: [],
  });
  // Di dalam komponen SpkForm, dekat dengan state options
  const [existingNos, setExistingNos] = useState([]);
  const [noWarning, setNoWarning] = useState(false);

  // 2. PINDAHKAN STATE SOWS KE ATAS useMemo
  const [sows, setSows] = useState(
    initialData?.sow_items?.map((item) => ({
      sow_id: item.sow_id,
      qty: item.qty || 0,
      price: item.price || 0,
      unit_id: item.unit_id,
    })) || [],
  );

  // 3. Sekarang useMemo bisa membaca 'sows'
  const subtotal = useMemo(() => {
    return sows.reduce(
      (acc, curr) =>
        acc + parseFloat(curr.qty || 0) * parseFloat(curr.price || 0),
      0,
    );
  }, [sows]);

  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    id_reference: initialData?.id_reference || "",
    site_id: initialData?.site_id || "",
    no: initialData?.no || "",
    no_final: initialData?.no_final || "",
    location: initialData?.location || "",
    address: initialData?.address || "",
    month: initialData?.month || "",
    years: initialData?.years || "",
    name_final: initialData?.name_final || "",
    site_manager: initialData?.site_manager || "",
    date: initialData?.date || "",
    detail: initialData?.detail || "",
    project_id: initialData?.project?.id || initialData?.project_id || null,
    city_id: initialData?.city?.id || initialData?.city_id || null,
    aow_id: initialData?.aow?.id || initialData?.aow_id || null,
    tow_id: initialData?.tow?.id || initialData?.tow_id || null,
    status_id: initialData?.status?.id || initialData?.status_id || null,
    company_id: initialData?.company?.id || initialData?.company_id || null,
    foreman_id: initialData?.foreman?.id || initialData?.foreman_id || null,
    manager_id: initialData?.manager?.id || initialData?.manager_id || null,
    note_id: initialData?.note?.id || initialData?.note_id || null,
    released_id: initialData?.released?.id || initialData?.released_id || null,
    preorder_id: initialData?.preorder?.id || initialData?.preorder_id || null,
    approval_ev: initialData?.approval_ev || null,
    ba_ev: initialData?.ba_ev || null,
    boq: initialData?.boq || null,
  });

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const res = await API_INSTANCE.get(
          "http://127.0.0.1:8000/api/master-data-all",
        );
        setOptions(res.data);

        // Ambil daftar SPK (jika API menyediakan) untuk cek duplikasi nomor
        // Jika res.data punya key 'spks', kita ambil kolom 'no' nya
      } catch (err) {
        console.error("Gagal mengambil master data");
      }
    };
    fetchOptions();
  }, []);

  useEffect(() => {
    const fetchExistingNos = async () => {
      try {
        const res = await API_INSTANCE.get(
          "http://127.0.0.1:8000/api/spks?fields=no",
        );
        // Sesuaikan dengan struktur response API kamu
        // Jika response: { data: [{no: "001"}, ...] }
        const nos = (res.data?.data || res.data || []).map((s) => String(s.no));
        setExistingNos(nos);
      } catch (err) {
        console.error("Gagal fetch existing SPK numbers");
      }
    };
    fetchExistingNos();
  }, []);

  useEffect(() => {
    // 1. Jika input kosong, matikan warning
    if (!formData.no) {
      setNoWarning(false);
      return;
    }

    // 2. Jika sedang EDIT, jangan warning kalau nomornya masih nomor yang lama (milik sendiri)
    const isCurrentNo =
      initialData && String(formData.no) === String(initialData.no);

    if (isCurrentNo) {
      setNoWarning(false);
      return;
    }

    // 3. Cek apakah nomor ada di array existingNos
    const isDuplicate = existingNos.some(
      (existingNo) => String(existingNo) === String(formData.no),
    );

    setNoWarning(isDuplicate);
  }, [formData.no, existingNos, initialData]);

  // Logika Auto-Generate Name & No Final
  useEffect(() => {
    const city = options.cities.find(
      (c) => String(c.id) === String(formData.city_id),
    );
    const project = options.projects.find(
      (p) => String(p.id) === String(formData.project_id),
    );
    const foreman = options.foremen.find(
      (f) => String(f.id) === String(formData.foreman_id),
    );
    const company = options.companies.find(
      (c) => String(c.id) === String(formData.company_id),
    );

    const bankInfo =
      foreman && foreman.bank && foreman.acc
        ? `${foreman.bank} : ${foreman.acc} an : ${foreman.bankname || "-"}`
        : "NO_DATA_LINKED";

    const cityCode = city ? city.code : "";
    const cityName = city ? city.name : "";
    const projectCode = project ? project.code : "";
    const foremanName = foreman ? foreman.name : "";
    const companyName = company ? company.name : "";

    const year = formData.years || "";
    const noSpk = formData.no || "";
    const month = formData.month || "";
    const address = formData.address || "";

    const generatedName =
      `${year} SPK ${noSpk} ${cityCode} - ${projectCode} ${foremanName} ${address}`.trim();
    const generatedNoFinal =
      noSpk && companyName && cityName && month && year
        ? `${noSpk}/${companyName}/SPK/Proc/${cityCode}/${month}/${year}`
        : "";

    setFormData((prev) => ({
      ...prev,
      name_final: generatedName,
      no_final: generatedNoFinal,
      location: address,
    }));
  }, [
    formData.years,
    formData.no,
    formData.city_id,
    formData.project_id,
    formData.foreman_id,
    formData.company_id,
    formData.address,
    formData.month,
    options,
  ]);

  const calculateSubtotal = (sowList) => {
    const total = sowList.reduce(
      (acc, curr) =>
        acc + parseFloat(curr.qty || 0) * parseFloat(curr.price || 0),
      0,
    );
    setFormData((prev) => ({ ...prev, subtotal: total }));
  };

  // State untuk menyimpan lebar kolom (dalam pixel)
  const [colWidths, setColWidths] = useState({
    desc: 400, // Lebar awal Work Description
    qty: 100, // Lebar awal Quantity
    price: 200, // Lebar awal Unit Cost
    unit: 150, // Lebar awal Measurement
  });

  // Fungsi untuk menangani dragging resizer
  const startResizing = (e, column) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = colWidths[column];

    const onMouseMove = (moveEvent) => {
      const currentX = moveEvent.clientX;
      const newWidth = Math.max(80, startWidth + (currentX - startX)); // Min width 80px
      setColWidths((prev) => ({ ...prev, [column]: newWidth }));
    };

    const onMouseUp = () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  };

  const handleAddSow = () => {
    setSows((prev) => [...prev, { sow_id: "", qty: 0, price: 0, unit_id: "" }]);
  };

  const updateSow = (index, field, value) => {
    setSows((prevSows) => {
      const updated = [...prevSows];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const removeSow = (index) => {
    setSows((prev) => prev.filter((_, i) => i !== index));
  };

  /** * ACTION: SUBMIT (Create/Update)
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (noWarning) {
      if (!window.confirm("Nomor SPK sudah ada. Tetap lanjutkan?")) return;
    }
    setLoading(true);
    const data = new FormData();

    // 1. Masukkan data basic
    Object.keys(formData).forEach((key) => {
      if (["approval_ev", "ba_ev", "boq"].includes(key)) {
        if (formData[key] instanceof File) data.append(key, formData[key]);
      } else {
        data.append(key, formData[key] ?? "");
      }
    });

    // 2. Masukkan data SOW & Subtotal
    data.append("subtotal", subtotal);
    sows.forEach((sow, i) => {
      data.append(`sows[${i}][sow_id]`, sow.sow_id || "");
      data.append(`sows[${i}][qty]`, sow.qty || 0);
      data.append(`sows[${i}][price]`, sow.price || 0);
      data.append(`sows[${i}][unit_id]`, sow.unit_id || "");
    });

    try {
      const isEdit = !!initialData;
      const url = isEdit
        ? `http://127.0.0.1:8000/api/spks/${initialData.id}`
        : "http://127.0.0.1:8000/api/spks";
      if (isEdit) data.append("_method", "PUT");
      await API_INSTANCE.post(url, data);
      onBack();
    } catch (err) {
      alert(
        "Error: " + (err.response?.data?.message || "Something went wrong"),
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicate = async () => {
    if (!window.confirm("Duplicate this record?")) return;
    setLoading(true);

    const data = new FormData();

    // 1. Masukkan data basic, tapi modifikasi field address/location
    Object.keys(formData).forEach((key) => {
      // Kita lewati file upload untuk duplikasi agar tidak berat/error jika file lama tidak ada di state
      if (["approval_ev", "ba_ev", "boq"].includes(key)) return;

      let value = formData[key] ?? "";

      // Tambahkan suffix _duplicated sesuai permintaanmu
      if (key === "name_final") {
        value = `${value} _duplicated`;
      }

      data.append(key, value);
    });

    // 2. Masukkan data SOW & Subtotal
    data.append("subtotal", subtotal);
    sows.forEach((sow, i) => {
      data.append(`sows[${i}][sow_id]`, sow.sow_id || "");
      data.append(`sows[${i}][qty]`, sow.qty || 0);
      data.append(`sows[${i}][price]`, sow.price || 0);
      data.append(`sows[${i}][unit_id]`, sow.unit_id || "");
    });

    try {
      // Selalu gunakan POST ke endpoint index untuk membuat data baru
      const url = "/spks";
      await API_INSTANCE.post(url, data);

      alert("Record duplicated successfully!");
      onBack(); // Kembali ke tabel untuk melihat data baru
    } catch (err) {
      alert(
        "Duplication Failed: " +
          (err.response?.data?.message || "System error"),
      );
    } finally {
      setLoading(false);
    }
  };

  /** * ACTION: DELETE
   */
  const handleDelete = async () => {
    if (!window.confirm("CRITICAL WARNING: Are you sure?")) return;
    setLoading(true);
    try {
      await API_INSTANCE.delete(
        `http://127.0.0.1:8000/api/spks/${initialData.id}`,
      );
      onBack();
    } catch (err) {
      alert(
        "Delete Error: " + (err.response?.data?.message || "System failure"),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] p-0 font-sans text-slate-900">
      <div className="max-w-full mx-auto bg-white min-h-screen shadow-sm border-x border-slate-200">
        {/* TOP ERP BAR */}
        <div className="px-8 py-6 border-b border-slate-200 flex justify-between items-center bg-white sticky top-0 z-40">
          <div className="flex items-center gap-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-800">
                {initialData ? "DETAILS SPK" : "CREATE SPK"}
              </h2>
              <p className="text-[10px] font-mono text-slate-400 mt-1 uppercase tracking-widest"></p>
            </div>
            <div className="h-10 w-[1px] bg-slate-200"></div>
            <div className="hidden md:block">
              <p className="text-[9px] font-bold text-slate-400 uppercase">
                Current Status
              </p>
              <p className="text-xs font-bold text-green-600 uppercase tracking-tighter italic">
                Live Connection established
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* DELETE BUTTON - Only show in Edit mode */}

            {initialData && (
              <button
                type="button"
                onClick={handleDuplicate}
                disabled={loading}
                className="px-4 py-2 rounded-lg text-amber-600 font-bold text-xs uppercase tracking-wider hover:bg-amber-50 transition-all border border-amber-100"
              >
                Clone Record
              </button>
            )}

            {initialData && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={loading}
                className="px-4 py-2 rounded-lg text-red-600 font-bold text-xs uppercase tracking-wider hover:bg-red-50 transition-all border border-red-100"
              >
                Terminate Record
              </button>
            )}

            <button
              onClick={onBack}
              className="px-6 py-2 rounded-lg text-slate-500 font-bold text-xs uppercase tracking-wider hover:bg-slate-50 transition-all border border-slate-200"
            >
              Back to Registry
            </button>
            <button
              form="spk-main-form"
              type="submit"
              disabled={loading}
              className="px-8 py-2 bg-[#8B3232] text-white rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-red-900/10 active:scale-95 disabled:opacity-50"
            >
              {loading ? "Syncing..." : "Process Transaction"}
            </button>
          </div>
        </div>

        <form
          id="spk-main-form"
          onSubmit={handleSubmit}
          className="p-8 space-y-12"
        >
          {/* READ-ONLY MASTER HEADER */}
          <section className="bg-slate-50 rounded-2xl border border-slate-200 p-8">
            <div className="flex items-center gap-3 mb-6 border-b border-slate-200 pb-4">
              <div className="w-2 h-6 bg-slate-400 rounded-full"></div>
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-500">
                System Read-Only Context
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Input
                label="Project Header"
                value={formData.name}
                disabled={true}
              />
              <Input
                label="Generated Final Name"
                value={formData.name_final}
                disabled={true}
              />
              <Input
                label="System SPK Number"
                value={formData.no_final}
                disabled={true}
              />
              <Input
                label="Linked Site Location"
                value={formData.location}
                disabled={true}
              />
              <Input
                label="Number Bank"
                value={
                  options.foremen.find(
                    (f) => String(f.id) === String(formData.foreman_id),
                  )
                    ? `${options.foremen.find((f) => String(f.id) === String(formData.foreman_id)).bank} : ${options.foremen.find((f) => String(f.id) === String(formData.foreman_id)).acc} an : ${options.foremen.find((f) => String(f.id) === String(formData.foreman_id)).bankname}`
                    : "-"
                }
                disabled={true}
              />
            </div>
          </section>

          <div className="grid grid-cols-1 xl:grid-cols-4 gap-12">
            {/* MAIN INPUT COLUMN */}
            <div className="xl:col-span-3 space-y-12">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                <section className="space-y-6">
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#8B3232] border-l-4 border-[#8B3232] pl-3">
                    Operational Identity
                  </h3>
                  <Input
                    label="Site Manager Name"
                    value={formData.site_manager}
                    onChange={(v) =>
                      setFormData({ ...formData, site_manager: v })
                    }
                  />
                  <Input
                    label="Internal Reference ID"
                    value={formData.id_reference}
                    onChange={(v) =>
                      setFormData({ ...formData, id_reference: v })
                    }
                  />
                  <Input
                    label="Specific Site Identifier"
                    value={formData.site_id}
                    onChange={(v) => setFormData({ ...formData, site_id: v })}
                  />
                  <div className="relative">
                    <Input
                      label="Base SPK Number"
                      value={formData.no}
                      onChange={(v) => setFormData({ ...formData, no: v })}
                    />
                    {noWarning && (
                      <p className="text-[10px] text-red-500 font-black mt-1 animate-pulse uppercase tracking-tighter">
                        Nomor SPK Sudah dipakai!
                      </p>
                    )}
                  </div>

                  <DropdownSearchable
                    label="Contractual Notes"
                    options={options.notes}
                    value={formData.note_id}
                    labelKey="note"
                    isHtml
                    onChange={(v) => setFormData({ ...formData, note_id: v })}
                  />
                </section>

                <section className="space-y-6">
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#8B3232] border-l-4 border-[#8B3232] pl-3">
                    Temporal & Spatial Data
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Contract Date"
                      type="date"
                      value={formData.date}
                      onChange={(v) => setFormData({ ...formData, date: v })}
                    />
                    <Input
                      label="Roman Month"
                      value={formData.month}
                      placeholder="IX"
                      onChange={(v) => setFormData({ ...formData, month: v })}
                    />
                  </div>
                  <Input
                    label="Fiscal Year"
                    value={formData.years}
                    placeholder="2026"
                    onChange={(v) => setFormData({ ...formData, years: v })}
                  />
                  <Input
                    label="Project Address Line"
                    value={formData.address}
                    onChange={(v) => setFormData({ ...formData, address: v })}
                  />
                  <Input
                    label="Details"
                    value={formData.detail}
                    onChange={(v) => setFormData({ ...formData, detail: v })}
                  />
                </section>
              </div>

              {/* SOW Table */}
              <section className="bg-slate-900 rounded-3xl p-8 text-white overflow-x-auto">
                <div className="flex justify-between items-center mb-8 min-w-max">
                  <h3 className="text-xl font-bold">Scope of Work Table</h3>
                  <button
                    type="button"
                    onClick={handleAddSow}
                    className="bg-white text-black px-6 py-2 rounded-lg text-[10px] font-black hover:bg-[#8B3232] hover:text-white transition-all"
                  >
                    + APPEND ROW
                  </button>
                </div>
                <div className="space-y-3 min-w-max">
                  <div className="flex gap-4 px-4 text-[9px] font-black uppercase text-slate-500 tracking-wider">
                    <div style={{ width: colWidths.desc }} className="relative">
                      Work Description{" "}
                      <div
                        onMouseDown={(e) => startResizing(e, "desc")}
                        className="absolute -right-2 top-0 h-full w-1 cursor-col-resize"
                      />
                    </div>
                    <div
                      style={{ width: colWidths.qty }}
                      className="relative text-center"
                    >
                      Qty{" "}
                      <div
                        onMouseDown={(e) => startResizing(e, "qty")}
                        className="absolute -right-2 top-0 h-full w-1 cursor-col-resize"
                      />
                    </div>
                    <div
                      style={{ width: colWidths.price }}
                      className="relative text-center"
                    >
                      Unit Cost{" "}
                      <div
                        onMouseDown={(e) => startResizing(e, "price")}
                        className="absolute -right-2 top-0 h-full w-1 cursor-col-resize"
                      />
                    </div>
                    <div
                      style={{ width: colWidths.unit }}
                      className="relative text-center"
                    >
                      Unit{" "}
                      <div
                        onMouseDown={(e) => startResizing(e, "unit")}
                        className="absolute -right-2 top-0 h-full w-1 cursor-col-resize"
                      />
                    </div>
                  </div>
                  {/* Memakai state 'sows' bukan 'formData.sows' */}
                  {sows.map((sow, index) => (
                    <div
                      key={index}
                      className="flex gap-4 bg-white/5 p-4 rounded-xl items-center border border-white/10"
                    >
                      <div style={{ width: colWidths.desc }}>
                        <DropdownSearchable
                          label=""
                          options={options.sows}
                          value={sow.sow_id}
                          labelKey="work"
                          dark
                          onChange={(v) => updateSow(index, "sow_id", v)}
                        />
                      </div>
                      <div style={{ width: colWidths.qty }}>
                        <Input
                          label=""
                          type="number"
                          value={sow.qty}
                          dark
                          onChange={(v) => updateSow(index, "qty", v)}
                        />
                      </div>
                      <div style={{ width: colWidths.price }}>
                        <Input
                          label=""
                          type="number"
                          value={sow.price}
                          dark
                          onChange={(v) => updateSow(index, "price", v)}
                        />
                      </div>
                      <div style={{ width: colWidths.unit }}>
                        <DropdownSearchable
                          label=""
                          options={options.units}
                          value={sow.unit_id}
                          labelKey="unit"
                          dark
                          onChange={(v) => updateSow(index, "unit_id", v)}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeSow(index)}
                        className="text-white/20 hover:text-red-500 p-2"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
                <div className="mt-8 pt-8 border-t border-white/10 flex justify-end">
                  <div className="text-right">
                    <p className="text-[10px] uppercase font-bold text-slate-400">
                      Total Valuation
                    </p>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-slate-500">
                        IDR
                      </span>
                      <span className="text-4xl font-black tabular-nums">
                        {(subtotal || 0).toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* SIDEBAR METADATA */}
            <div className="space-y-8">
              <section className="bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-6">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Classifications
                </h3>
                <DropdownSearchable
                  label="Assigned Company"
                  options={options.companies}
                  value={formData.company_id}
                  onChange={(v) => setFormData({ ...formData, company_id: v })}
                />
                <DropdownSearchable
                  label="Parent Project"
                  options={options.projects}
                  value={formData.project_id}
                  onChange={(v) => {
                    const selectedProject = options.projects.find(
                      (p) => String(p.id) === String(v),
                    );
                    setFormData({
                      ...formData,
                      project_id: v,
                      name: selectedProject ? selectedProject.code : "",
                    });
                  }}
                />
                <DropdownSearchable
                  label="Target City"
                  options={options.cities}
                  value={formData.city_id}
                  onChange={(v) => setFormData({ ...formData, city_id: v })}
                />
                <DropdownSearchable
                  label="Area Of Working"
                  options={options.aows}
                  value={formData.aow_id}
                  labelKey="work"
                  onChange={(v) => setFormData({ ...formData, aow_id: v })}
                />
                <DropdownSearchable
                  label="Type Of Working"
                  options={options.tows}
                  value={formData.tow_id}
                  labelKey="work"
                  onChange={(v) => setFormData({ ...formData, tow_id: v })}
                />
                <DropdownSearchable
                  label="Supervisor/Foreman"
                  options={options.foremen}
                  value={formData.foreman_id}
                  onChange={(v) => setFormData({ ...formData, foreman_id: v })}
                />
                <DropdownSearchable
                  label="Approving Manager"
                  options={options.managers}
                  value={formData.manager_id}
                  onChange={(v) => setFormData({ ...formData, manager_id: v })}
                />
                <DropdownSearchable
                  label="Preorder"
                  options={options.preorders}
                  value={formData.preorder_id}
                  labelKey="name"
                  onChange={(v) => setFormData({ ...formData, preorder_id: v })}
                />
                <DropdownSearchable
                  label="Work Status"
                  options={options.statuses}
                  value={formData.status_id}
                  onChange={(v) => setFormData({ ...formData, status_id: v })}
                />
                <DropdownSearchable
                  label="Released By"
                  options={options.releaseds}
                  value={formData.released_id}
                  labelKey="name"
                  onChange={(v) => setFormData({ ...formData, released_id: v })}
                />
              </section>

              <section className="bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-4">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Document Vault
                </h3>
                <FileInput
                  label="BA Digital Copy"
                  existingUrl={formData.ba_ev}
                  onChange={(file) => setFormData({ ...formData, ba_ev: file })}
                />
                <FileInput
                  label="BOQ Spreadsheet"
                  existingUrl={formData.boq}
                  onChange={(file) => setFormData({ ...formData, boq: file })}
                />
                <FileInput
                  label="Official Approval"
                  existingUrl={formData.approval_ev}
                  onChange={(file) =>
                    setFormData({ ...formData, approval_ev: file })
                  }
                />
              </section>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// --- SUB COMPONENTS (STYLIZED) ---

function Input({
  label,
  value,
  onChange,
  type = "text",
  disabled = false,
  placeholder = "",
  dark = false,
}) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide ml-1">
          {label}
        </label>
      )}
      <input
        type={type}
        value={value || ""}
        placeholder={placeholder}
        onChange={(e) => !disabled && onChange(e.target.value)}
        disabled={disabled}
        className={`px-4 py-2.5 rounded-lg border text-sm transition-all outline-none font-medium
          ${
            dark
              ? "bg-transparent border-white/10 text-white focus:border-[#8B3232]"
              : disabled
                ? "bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed italic font-normal"
                : "bg-white border-slate-200 text-slate-800 focus:border-[#8B3232] focus:ring-1 focus:ring-[#8B3232]/10"
          }`}
      />
    </div>
  );
}

function DropdownSearchable({
  label,
  options = [],
  value,
  onChange,
  labelKey = "name",
  dark = false,
  isHtml = false,
}) {
  const formattedOptions = (options || []).map((opt) => ({
    value: opt.id,
    label: opt[labelKey] || opt.name || "N/A",
  }));
  const currentValue =
    formattedOptions.find((o) => String(o.value) === String(value)) || null;
  const formatOptionLabel = ({ label }) => {
    if (isHtml)
      return (
        <div className="prose-sm" dangerouslySetInnerHTML={{ __html: label }} />
      );
    return <span>{label}</span>;
  };

  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && (
        <label
          className={`text-[10px] font-bold uppercase tracking-wide ml-1 ${dark ? "text-slate-500" : "text-slate-400"}`}
        >
          {label}
        </label>
      )}
      <Select
        options={formattedOptions}
        value={currentValue}
        formatOptionLabel={formatOptionLabel}
        onChange={(val) => onChange(val ? val.value : null)}
        isClearable
        placeholder="Select..."
        menuPortalTarget={document.body}
        styles={{
          control: (base) => ({
            ...base,
            borderRadius: "0.5rem",
            minHeight: "42px",
            backgroundColor: dark ? "transparent" : "#FFFFFF",
            border: `1px solid ${dark ? "rgba(255,255,255,0.1)" : "#e2e8f0"}`,
            boxShadow: "none",
            "&:hover": { border: "#8B3232" },
          }),
          singleValue: (base) => ({
            ...base,
            color: dark ? "#FFF" : "#1e293b",
            fontWeight: "600",
            fontSize: "13px",
          }),
          menuPortal: (base) => ({ ...base, zIndex: 9999 }),
        }}
      />
    </div>
  );
}

function FileInput({ label, onChange, existingUrl = null }) {
  const isUrl = typeof existingUrl === "string" && existingUrl.length > 5;

  return (
    <div className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-all">
      <div className="flex justify-between items-center mb-2">
        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
          {label}
        </p>
        {isUrl && (
          <a
            href={
              existingUrl.startsWith("http")
                ? existingUrl
                : `http://127.0.0.1:8000/storage/${existingUrl}`
            }
            target="_blank"
            rel="noreferrer"
            className="text-[8px] text-[#8B3232] font-bold hover:underline bg-red-50 px-2 py-0.5 rounded shadow-sm"
          >
            VIEW_EXISTING
          </a>
        )}
      </div>
      <input
        type="file"
        className="text-[10px] w-full text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-[9px] file:font-bold file:bg-slate-100 file:text-slate-600 hover:file:bg-slate-200 cursor-pointer"
        onChange={(e) => {
          const file = e.target.files[0];
          if (file) onChange(file);
        }}
      />
    </div>
  );
}
