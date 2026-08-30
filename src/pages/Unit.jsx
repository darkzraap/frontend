import UnitTable from "../components/UnitTable";

export default function City() {
  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Unit Table</h1>

      <div className="bg-white p-4 rounded shadow">
        <UnitTable />
      </div>
    </div>
  );
}