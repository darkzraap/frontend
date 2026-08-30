import ManagerTable from "../components/ManagerTable";

export default function Manager() {
  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Manager Table</h1>

      <div className="bg-white p-4 rounded shadow">
        <ManagerTable />
      </div>
    </div>
  );
}