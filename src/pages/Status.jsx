import StatusTable from "../components/StatusTable";

export default function Status() {
  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Status Table</h1>

      <div className="bg-white p-4 rounded shadow">
        <StatusTable />
      </div>
    </div>
  );
}