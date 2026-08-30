import CompanyTable from "../components/CompanyTable";

export default function Company() {
  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Company Table</h1>

      <div className="bg-white p-4 rounded shadow">
        <CompanyTable />
      </div>
    </div>
  );
}