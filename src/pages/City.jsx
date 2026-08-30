import CityTable from "../components/CityTable";

export default function City() {
  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">City Table</h1>

      <div className="bg-white p-4 rounded shadow">
        <CityTable />
      </div>
    </div>
  );
}