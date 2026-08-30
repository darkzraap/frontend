import PreorderTable from "../components/PreorderTable";

export default function Preorder() {
  return (
    <div>
      <h1 className="text-xl font-semibold mb-4">Preorder Table</h1>

      <div className="bg-white p-4 rounded shadow">
        <PreorderTable />
      </div>
    </div>
  );
}