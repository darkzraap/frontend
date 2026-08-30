import ProjectTable from "../components/ProjectTable";

export default function Aow() {
  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Project Table</h1>

      <div className="bg-white p-4 rounded shadow">
        <ProjectTable />
      </div>
    </div>
  );
}