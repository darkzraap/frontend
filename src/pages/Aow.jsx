import AowTable from "../components/AowTable";

export default function Aow() {
  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">AOW Table</h1>

      <div className="bg-white p-4 rounded shadow">
        <AowTable />
      </div>
    </div>
  );
}