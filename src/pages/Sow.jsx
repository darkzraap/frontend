import SowTable from "../components/SowTable";

export default function Sow() {
  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Sow Table</h1>

      <div className="bg-white p-4 rounded shadow">
        <SowTable />
      </div>
    </div>
  );
}