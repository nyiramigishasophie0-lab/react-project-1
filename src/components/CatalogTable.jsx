import { MovieRow } from "./MovieRow";
import { TableHead } from "./TableHead";

export function CatalogTable({ rows, onEdit, onOpen }) {
  void rows;
  void onEdit;
  void onOpen;
  void MovieRow;

  return (
    <div className="table-wrap">
      <table>
        <TableHead />
        <tbody>
          {rows.map((row) => (
            <MovieRow
              key={row.id}
              movie={row}
              onEdit={onEdit}
              onOpen={onOpen}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
