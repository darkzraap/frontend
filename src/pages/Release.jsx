import ReleaseTable from "../components/ReleaseTable";

export default function Release() {
  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Release Table</h1>

      <div className="bg-white p-4 rounded shadow">
        <ReleaseTable />
      </div>
    </div>
  );
}