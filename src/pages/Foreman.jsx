import ForemanTable from "../components/ForemanTable";

export default function Foreman() {
  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Foreman Table</h1>

      <div className="bg-white p-4 rounded shadow">
        <ForemanTable />
      </div>
    </div>
  );
}