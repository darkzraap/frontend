import NoteTable from "../components/NoteTable";

export default function Note() {
  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Note Table</h1>

      <div className="bg-white p-4 rounded shadow">
        <NoteTable />
      </div>
    </div>
  );
}